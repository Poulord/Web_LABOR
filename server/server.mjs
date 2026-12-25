// Servidor de ALBOR: sirve la web pública (web/) y el panel de administración (/admin/).
//   npm start                       → http://localhost:8790  (puerto con ALBOR_PORT)
// Sin dependencias externas: solo módulos de Node.
//
// Flujo del panel: los cambios se guardan en un borrador (data/draft.json); «Vista previa» genera la web
// del borrador en data/preview/; «Publicar» guarda una copia de la versión anterior en data/history/,
// pasa el borrador a content/site.json y regenera web/.
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, stat, readdir, rm, copyFile } from 'node:fs/promises';
import { existsSync, readFileSync, createReadStream } from 'node:fs';
import { join, normalize, extname, sep } from 'node:path';
import { spawn } from 'node:child_process';
import * as auth from './db.mjs';
import { P as ICONS, SOCIAL } from '../tools/icons.mjs';

const { ROOT, DATA } = auth;
const WEB = join(ROOT, 'web');
const ADMIN = join(ROOT, 'admin');
// Contenido publicado. En un servidor con Docker conviene que viva en la carpeta de datos (ALBOR_SITE)
// para que no se pierda al actualizar la imagen; la primera vez se copia el de content/site.json.
const SITE = process.env.ALBOR_SITE || join(ROOT, 'content', 'site.json');
const DRAFT = join(DATA, 'draft.json');
const PREVIEW = join(DATA, 'preview');
const HISTORY = join(DATA, 'history');
const UPLOADS = join(WEB, 'assets', 'img', 'subidas');
const VIDEOS = join(WEB, 'assets', 'video');
const MAX_VIDEO = 40 * 1024 * 1024;
const PORT = +(process.env.ALBOR_PORT || 8790);
const HTTPS = process.env.ALBOR_HTTPS === '1';
await mkdir(HISTORY, { recursive: true });
await mkdir(join(UPLOADS, 'thumbs'), { recursive: true });
await mkdir(join(VIDEOS, 'subidos'), { recursive: true });
if (!existsSync(SITE)) await copyFile(join(ROOT, 'content', 'site.json'), SITE);

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.ico': 'image/x-icon', '.mp4': 'video/mp4',
  '.webmanifest': 'application/manifest+json', '.txt': 'text/plain; charset=utf-8', '.woff2': 'font/woff2' };
const ADMIN_CSP = "default-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; frame-src 'self'; frame-ancestors 'self'; base-uri 'none'; form-action 'self'; object-src 'none'";

/* ---------- Utilidades HTTP ---------- */
const send = (res, code, body, headers = {}) => { res.writeHead(code, headers); res.end(body); };
const json = (res, code, data, headers = {}) => send(res, code, JSON.stringify(data), { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
class HttpError extends Error { constructor(code, msg) { super(msg); this.code = code; } }
const fail = (code, msg) => { throw new HttpError(code, msg); };

function cookies(req) {
  const out = {};
  for (const part of (req.headers.cookie || '').split(';')) { const i = part.indexOf('='); if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim()); }
  return out;
}
const isHttps = (req) => HTTPS || req.headers['x-forwarded-proto'] === 'https';
const sessionCookie = (req, value, maxAge) => `albor_sid=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${isHttps(req) ? '; Secure' : ''}`;

async function body(req, limit) {
  const chunks = []; let size = 0;
  for await (const c of req) { size += c.length; if (size > limit) fail(413, 'El envío es demasiado grande.'); chunks.push(c); }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); } catch { fail(400, 'Datos no válidos.'); }
}

// Sirve un archivo de una carpeta sin dejar salir de ella.
async function serveFile(res, base, rel, extra = {}, range = '') {
  const file = normalize(join(base, rel));
  if (!file.startsWith(base + sep) && file !== base) return false;
  if (rel.split('/').some(p => p.startsWith('.'))) return false;
  let st; try { st = await stat(file); } catch { return false; }
  if (st.isDirectory()) return serveFile(res, base, rel.replace(/\/?$/, '/index.html'), extra, range);
  const type = MIME[extname(file).toLowerCase()] || 'application/octet-stream';
  const cache = type.startsWith('text/html') ? 'no-cache' : (/\?v=|\/assets\//.test(rel) ? 'public, max-age=604800' : 'public, max-age=3600');
  // Los vídeos se sirven por tramos: Safari lo exige para reproducirlos.
  const m = type.startsWith('video/') && /^bytes=(\d*)-(\d*)$/.exec(range || '');
  if (m && (m[1] || m[2])) {
    const start = m[1] ? +m[1] : Math.max(0, st.size - +m[2]); const end = m[1] && m[2] ? Math.min(+m[2], st.size - 1) : st.size - 1;
    if (start > end) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); res.end(); return true; }
    res.writeHead(206, { 'Content-Type': type, 'Content-Length': end - start + 1, 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Accept-Ranges': 'bytes', 'Cache-Control': cache, 'X-Content-Type-Options': 'nosniff', ...extra });
    createReadStream(file, { start, end }).on('error', () => res.destroy()).pipe(res);
    return true;
  }
  res.writeHead(200, { 'Content-Type': type, ...(type.startsWith('video/') ? { 'Accept-Ranges': 'bytes' } : {}), 'Content-Length': st.size, 'Cache-Control': cache, 'X-Content-Type-Options': 'nosniff', ...extra });
  res.end(await readFile(file));
  return true;
}

/* ---------- Contenido ---------- */
const readJson = async (f) => JSON.parse(await readFile(f, 'utf8'));
const media = JSON.parse(readFileSync(join(ROOT, 'tools', 'media.json'), 'utf8'));
const BASE = JSON.parse(readFileSync(join(ROOT, 'content', 'site.json'), 'utf8'));
// Completa con los valores del repositorio los campos que falten en un contenido de una versión anterior.
function fillMissing(c, base = BASE) {
  for (const [k, v] of Object.entries(base)) {
    if (c[k] === undefined) c[k] = structuredClone(v);
    else if (v && typeof v === 'object' && !Array.isArray(v) && c[k] && typeof c[k] === 'object' && k !== 'images') fillMissing(c[k], v);
  }
  if (base === BASE) for (const s of c.services) { const b = BASE.services.find(x => x.slug === s.slug); if (b) for (const k of ['processTitle', 'galleryTitle', 'galleryText', 'seo', 'hidden', 'videos', 'photos']) if (s[k] === undefined) s[k] = structuredClone(b[k]); }
  return c;
}
async function draftOrSite() { return existsSync(DRAFT) ? readJson(DRAFT) : readJson(SITE); }

// Vídeos disponibles: los de web/assets/video/ (los subidos desde el panel van a «subidos»).
async function videoList() {
  const out = [];
  for (const d of await readdir(VIDEOS, { withFileTypes: true })) if (d.isDirectory()) for (const f of await readdir(join(VIDEOS, d.name))) if (f.endsWith('.mp4')) out.push({ path: `${d.name}/${f}`, cat: d.name, uploaded: d.name === 'subidos' });
  return out;
}

// Fotos disponibles: las del inventario (sin las excluidas ni los carteles) más las subidas desde el panel.
function imageList(content) {
  const out = [];
  for (const [cat, list] of Object.entries(media.img)) {
    if (cat === 'carteles-promocionales') continue;
    for (const m of list) {
      const name = m.file.replace('.webp', '');
      if (content.images.exclude.includes(name)) continue;
      out.push({ name, cat, w: m.w, h: m.h, thumb: `assets/img/${cat}/thumbs/${name}-640.webp`, alt: content.images.alt[name] || '' });
    }
  }
  for (const m of content.images.uploads || []) out.push({ name: m.name, cat: 'subidas', w: m.w, h: m.h, thumb: `assets/img/subidas/thumbs/${m.name}-640.webp`, alt: content.images.alt[m.name] || '', uploaded: true });
  return out;
}

// Limpia el HTML que llega del panel: solo enlaces, negrita, cursiva y saltos de línea.
const SAFE_HREF = /^(https?:\/\/|mailto:|tel:|#|[a-z0-9-]+\.html(#[\w-]*)?$)/i;
function cleanText(s) {
  s = String(s).replace(/<!--[\s\S]*?-->/g, '').slice(0, 5000);
  return s.split(/(<\/?[a-zA-Z][^>]*>)/g).map((part, i) => {
    if (i % 2 === 0) return part.replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const m = /^<(\/?)([a-zA-Z0-9]+)([^>]*)>$/.exec(part); if (!m) return '';
    const [, close, tag0, attrs] = m; const tag = tag0.toLowerCase();
    if (!['a', 'strong', 'em', 'b', 'i', 'br'].includes(tag)) return '';
    if (close) return tag === 'br' ? '' : `</${tag}>`;
    if (tag === 'a') { const h = /href\s*=\s*["']([^"']*)["']/i.exec(attrs); const href = h && SAFE_HREF.test(h[1].trim()) ? h[1].trim() : ''; return href ? `<a href="${href}">` : '<a>'; }
    return `<${tag}>`;
  }).join('');
}
const plainAlt = (t) => String(t ?? '').replace(/<[^>]*>/g, '').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;').slice(0, 300);
// Recorre el contenido y limpia los textos. Los campos de esta lista se usan como datos, no como HTML.
const PLAIN = new Set(['msg', 'message', 'video', 'slug', 'icon', 'mail', 'tel', 'wa', 'align', 'aboutSide', 'fx', 'in', 'out', 'name', 'cat']);
function clean(v, key) {
  if (typeof v === 'string') return PLAIN.has(key) ? v.replace(/[<>"]/g, '').slice(0, 2000) : cleanText(v);
  if (Array.isArray(v)) return v.map(x => clean(x, key));
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, clean(x, k)]));
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'boolean' || v === null) return v;
  return undefined;
}
// Comprueba que el contenido tiene la forma esperada antes de guardarlo.
async function validate(content, current) {
  const c = clean(content);
  for (const k of ['company', 'header', 'home', 'steps', 'coverage', 'cta', 'services', 'serviceTexts', 'contactPage', 'footer', 'images']) if (!c[k] || typeof c[k] !== 'object') fail(400, `Falta el apartado «${k}».`);
  const slugs = (x) => x.services.map(s => s.slug).sort().join();
  if (slugs(c) !== slugs(current)) fail(400, 'Los servicios no coinciden con los de la web actual: desde el panel se pueden ordenar y ocultar, pero no añadir ni quitar.');
  if (c.services.every(s => s.hidden)) fail(400, 'Tiene que quedar al menos un servicio visible.');
  if (!auth.validEmail(c.company.mail) || !auth.validEmail(c.company.mailT)) fail(400, 'Revisa los correos de la empresa.');
  if (!/^\+?\d{6,15}$/.test(c.company.tel) || !/^\d{6,15}$/.test(c.company.wa)) fail(400, 'El teléfono y el WhatsApp solo pueden llevar números (el teléfono puede empezar por +).');
  // Las descripciones de las fotos van dentro de un atributo: sin etiquetas.
  for (const k of Object.keys(c.images.alt)) c.images.alt[k] = plainAlt(c.images.alt[k]);
  const names = new Set(imageList(c).map(i => i.name));
  const imgs = [c.home.star.image, ...c.home.ring, ...c.home.gallery.photos, ...c.home.intro.tiles];
  for (const s of c.services) {
    imgs.push(s.hero, s.card, s.aboutImg, ...s.photos, ...(s.fxData?.seq?.shots || []));
    const d = s.design || (s.design = {});
    if (!['left', 'center', 'right'].includes(d.align)) d.align = 'left';
    if (!['left', 'right'].includes(d.aboutSide)) d.aboutSide = 'right';
    if (!['seq', 'depth', 'route', 'sort', 'hud', 'clean', 'none'].includes(d.fx)) d.fx = 'none';
    for (const [k, min, max, def] of [['focusX', 0, 100, 50], ['focusY', 0, 100, 50], ['shade', 30, 130, 100]]) d[k] = Number.isFinite(d[k]) ? Math.min(max, Math.max(min, Math.round(d[k]))) : def;
    for (const m of s.fxData?.sort?.materials || []) if (!/^#[0-9a-f]{6}$/i.test(m[1])) fail(400, `El color de «${m[0]}» no es válido.`);
  }
  // Enlaces del pie y redes sociales
  for (const [t, u] of c.footer.links) if (!SAFE_HREF.test(String(u))) fail(400, `El enlace «${t}» del pie no es válido. Usa una página de la web (contacto.html) o una dirección que empiece por https://`);
  for (const [n, u] of c.footer.social) {
    if (!Object.hasOwn(SOCIAL, n)) fail(400, 'Red social no válida.');
    if (u && !/^https:\/\/[^\s"<>]+\.[^\s"<>]+$/.test(String(u))) fail(400, `Escribe la dirección completa del perfil de ${SOCIAL[n]}, empezando por https://`);
  }
  // Vídeos
  const vids = new Set((await videoList()).map(v => v.path));
  for (const v of [c.home.star.video, ...c.services.flatMap(s => s.videos.map(x => x[0]))]) if (v && !vids.has(v)) fail(400, `No existe el vídeo «${v}».`);
  if (c.services.some(s => s.videos.some(x => !x[0]))) fail(400, 'Hay un vídeo sin elegir.');
  const missing = imgs.filter(n => !names.has(n));
  if (missing.length) fail(400, `Hay fotos que no existen: ${[...new Set(missing)].join(', ')}`);
  if (c.home.ring.length !== 8) fail(400, 'El anillo de la portada necesita exactamente 8 fotos.');
  if (c.home.intro.tiles.length !== 15) fail(400, 'El mosaico de la animación inicial necesita exactamente 15 fotos.');
  return c;
}

/* ---------- Generación de la web ---------- */
let queue = Promise.resolve();
function build(contentFile, outDir) {
  const run = () => new Promise((resolve, reject) => {
    const p = spawn(process.execPath, [join(ROOT, 'tools', 'build.mjs')], { env: { ...process.env, ALBOR_CONTENT: contentFile, ALBOR_OUT: outDir, ALBOR_PREVIEW: outDir === PREVIEW ? '1' : '' } });
    let log = ''; p.stdout.on('data', d => log += d); p.stderr.on('data', d => log += d);
    p.on('close', code => code === 0 ? resolve(log) : reject(new HttpError(500, 'No se pudo generar la web: ' + (log.split('\n').find(l => /Error/.test(l)) || log))));
  });
  return (queue = queue.then(run, run));
}

/* ---------- Límite de intentos de acceso por IP ---------- */
const attempts = new Map();
function rateLimit(ip) {
  const now = Date.now(); const a = attempts.get(ip);
  if (!a || a.reset < now) { attempts.set(ip, { n: 1, reset: now + 15 * 60 * 1000 }); return; }
  if (++a.n > 20) fail(429, 'Demasiados intentos. Espera unos minutos.');
}

/* ---------- API ---------- */
async function api(req, res, path) {
  const sid = cookies(req)['albor_sid'];
  const session = auth.getSession(sid);
  const method = req.method;

  // Peticiones que cambian algo: misma web de origen y token CSRF.
  if (method !== 'GET') {
    const origin = req.headers.origin;
    if (origin && origin !== `${isHttps(req) ? 'https' : 'http'}://${req.headers.host}`) fail(403, 'Origen no permitido.');
  }

  if (path === '/api/login' && method === 'POST') {
    rateLimit(req.socket.remoteAddress);
    const { email, password } = await body(req, 10_000);
    const r = auth.login(String(email || ''), String(password || ''));
    if (!r.ok) fail(401, r.locked ? 'Cuenta bloqueada temporalmente por varios intentos fallidos. Prueba en 15 minutos.' : 'Correo o contraseña incorrectos.');
    const s = auth.createSession(r.admin.id);
    return json(res, 200, { admin: r.admin, csrf: s.csrf }, { 'Set-Cookie': sessionCookie(req, s.token, s.maxAge) });
  }
  if (path === '/api/status' && method === 'GET') return json(res, 200, { hasAdmins: auth.countAdmins() > 0 });
  if (!session) fail(401, 'Tu sesión ha caducado. Vuelve a entrar.');
  if (method !== 'GET' && req.headers['x-csrf-token'] !== session.csrf) fail(403, 'La sesión no es válida. Recarga la página.');

  if (path === '/api/me' && method === 'GET') return json(res, 200, { admin: session.admin, csrf: session.csrf });
  if (path === '/api/logout' && method === 'POST') { auth.destroySession(sid); return json(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie(req, '', 0) }); }

  if (path === '/api/meta' && method === 'GET') {
    const content = await draftOrSite();
    return json(res, 200, { icons: ICONS, images: imageList(content), videos: await videoList(), social: SOCIAL });
  }
  if (path === '/api/content' && method === 'GET') {
    const draft = existsSync(DRAFT);
    return json(res, 200, { content: await draftOrSite(), draft, published: await readJson(SITE) });
  }
  if (path === '/api/content' && method === 'PUT') {
    const { content } = await body(req, 3_000_000);
    const c = await validate(content, await readJson(SITE));
    await writeFile(DRAFT, JSON.stringify(c, null, 1) + '\n');
    return json(res, 200, { ok: true, content: c });
  }
  if (path === '/api/draft' && method === 'DELETE') { await rm(DRAFT, { force: true }); return json(res, 200, { ok: true }); }
  if (path === '/api/preview' && method === 'POST') {
    await mkdir(PREVIEW, { recursive: true });
    await build(existsSync(DRAFT) ? DRAFT : SITE, PREVIEW);
    return json(res, 200, { ok: true });
  }
  if (path === '/api/publish' && method === 'POST') {
    if (!existsSync(DRAFT)) fail(400, 'No hay cambios pendientes de publicar.');
    await validate(await readJson(DRAFT), await readJson(SITE));
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    await copyFile(SITE, join(HISTORY, `${stamp}.json`));
    await writeFile(join(HISTORY, `${stamp}.meta.json`), JSON.stringify({ by: session.admin.name, at: Date.now() }));
    await copyFile(DRAFT, SITE);
    try { await build(SITE, WEB); } catch (e) { await copyFile(join(HISTORY, `${stamp}.json`), SITE); await build(SITE, WEB).catch(() => {}); throw e; }
    await rm(DRAFT, { force: true });
    // Se guardan las 50 últimas versiones.
    const old = (await readdir(HISTORY)).filter(f => /^\d.*\d\.json$/.test(f) && !f.includes('.meta')).sort().slice(0, -50);
    for (const f of old) { await rm(join(HISTORY, f), { force: true }); await rm(join(HISTORY, f.replace('.json', '.meta.json')), { force: true }); }
    return json(res, 200, { ok: true });
  }
  if (path === '/api/history' && method === 'GET') {
    const files = (await readdir(HISTORY)).filter(f => f.endsWith('.json') && !f.includes('.meta')).sort().reverse();
    const list = await Promise.all(files.map(async f => {
      const meta = await readJson(join(HISTORY, f.replace('.json', '.meta.json'))).catch(() => ({}));
      return { id: f.replace('.json', ''), at: meta.at || (await stat(join(HISTORY, f))).mtimeMs, by: meta.by || '' };
    }));
    return json(res, 200, { list });
  }
  if (path === '/api/history/restore' && method === 'POST') {
    const { id } = await body(req, 1000);
    if (!/^[\w-]+$/.test(String(id))) fail(400, 'Versión no válida.');
    const f = join(HISTORY, `${id}.json`); if (!existsSync(f)) fail(404, 'No existe esa versión.');
    const c = await validate(fillMissing(await readJson(f)), await readJson(SITE));
    await writeFile(DRAFT, JSON.stringify(c, null, 1) + '\n');
    return json(res, 200, { ok: true });
  }

  // Subida de fotos: el navegador ya las envía redimensionadas en WebP (1600, 1024 y 640 px de ancho).
  if (path === '/api/images' && method === 'POST') {
    const b = await body(req, 25_000_000);
    const slug = String(b.name || 'foto').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'foto';
    const content = await draftOrSite();
    const taken = new Set(imageList(content).map(i => i.name));
    let name = slug, n = 2; while (taken.has(name)) name = `${slug}-${n++}`;
    const dec = (d) => { const buf = Buffer.from(String(d || '').replace(/^data:image\/webp;base64,/, ''), 'base64'); if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') fail(400, 'La foto no se ha podido procesar. Prueba con un JPG o PNG.'); return buf; };
    const num = (x, max = 4000) => { const v = Math.round(+x); if (!(v > 0 && v <= max)) fail(400, 'Medidas de la foto no válidas.'); return v; };
    const meta = { name, w: num(b.w), h: num(b.h), tw: num(b.tw), th: num(b.th) };
    const files = [[join(UPLOADS, `${name}.webp`), dec(b.full)], [join(UPLOADS, 'thumbs', `${name}-640.webp`), dec(b.thumb)]];
    if (b.mid) { Object.assign(meta, { mw: num(b.mw), mh: num(b.mh) }); files.push([join(UPLOADS, 'thumbs', `${name}-1024.webp`), dec(b.mid)]); }
    for (const [f, buf] of files) await writeFile(f, buf);
    content.images.uploads = [...(content.images.uploads || []), meta];
    content.images.alt[name] = plainAlt(b.alt);
    await writeFile(DRAFT, JSON.stringify(content, null, 1) + '\n');
    return json(res, 200, { ok: true, image: imageList(content).find(i => i.name === name), content });
  }

  // Subida de vídeos: llega el archivo MP4 tal cual (sin convertir).
  if (path === '/api/videos' && method === 'POST') {
    const slug = String(new URL(req.url, 'http://x').searchParams.get('name') || 'video').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'video';
    if (+req.headers['content-length'] > MAX_VIDEO) fail(413, 'El vídeo pesa demasiado (máximo 40 MB).');
    const chunks = []; let size = 0;
    for await (const c of req) { size += c.length; if (size > MAX_VIDEO) fail(413, 'El vídeo pesa demasiado (máximo 40 MB).'); chunks.push(c); }
    const buf = Buffer.concat(chunks);
    if (buf.length < 12 || buf.toString('latin1', 4, 8) !== 'ftyp') fail(400, 'El archivo no es un vídeo MP4.');
    let name = slug, n = 2; while (existsSync(join(VIDEOS, 'subidos', `${name}.mp4`))) name = `${slug}-${n++}`;
    await writeFile(join(VIDEOS, 'subidos', `${name}.mp4`), buf);
    return json(res, 200, { ok: true, video: { path: `subidos/${name}.mp4`, cat: 'subidos', uploaded: true } });
  }

  // Cuentas de administración
  if (path === '/api/admins' && method === 'GET') return json(res, 200, { list: auth.listAdmins(), me: session.admin.id });
  if (path === '/api/admins' && method === 'POST') {
    const b = await body(req, 10_000);
    if (!auth.verifyPassword(session.admin.id, b.myPassword)) fail(403, 'Tu contraseña actual no es correcta.');
    try { return json(res, 200, { admin: auth.createAdmin(b) }); } catch (e) { fail(400, e.message); }
  }
  const del = /^\/api\/admins\/(\d+)$/.exec(path);
  if (del && method === 'DELETE') {
    const b = await body(req, 10_000);
    if (!auth.verifyPassword(session.admin.id, b.myPassword)) fail(403, 'Tu contraseña actual no es correcta.');
    try { auth.deleteAdmin(+del[1]); } catch (e) { fail(400, e.message); }
    return json(res, 200, { ok: true });
  }
  if (path === '/api/password' && method === 'POST') {
    const b = await body(req, 10_000);
    if (!auth.verifyPassword(session.admin.id, b.current)) fail(403, 'Tu contraseña actual no es correcta.');
    try { auth.setPassword(session.admin.id, b.password); } catch (e) { fail(400, e.message); }
    return json(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie(req, '', 0) });
  }
  fail(404, 'No encontrado.');
}

/* ---------- Rutas ---------- */
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    const path = decodeURIComponent(url.pathname);
    if (path.startsWith('/api/')) return await api(req, res, path);

    if (path === '/admin') return send(res, 301, '', { Location: '/admin/' });
    if (path.startsWith('/admin/preview/')) {
      if (!auth.getSession(cookies(req)['albor_sid'])) return send(res, 302, '', { Location: '/admin/' });
      const rel = path.slice('/admin/preview/'.length) || 'index.html';
      const h = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', 'X-Frame-Options': 'SAMEORIGIN' };
      if (rel.endsWith('.html') && await serveFile(res, PREVIEW, rel, h)) return;
      if (await serveFile(res, WEB, rel, h, req.headers.range)) return;
      return send(res, 404, 'No encontrado');
    }
    if (path.startsWith('/admin/')) {
      const h = { 'Content-Security-Policy': ADMIN_CSP, 'X-Frame-Options': 'SAMEORIGIN', 'Referrer-Policy': 'same-origin', 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'no-cache' };
      if (await serveFile(res, ADMIN, path.slice('/admin/'.length) || 'index.html', h)) return;
      return send(res, 404, 'No encontrado');
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, '');
    if (await serveFile(res, WEB, path.slice(1) || 'index.html', {}, req.headers.range)) return;
    const nf = await readFile(join(WEB, '404.html')).catch(() => 'No encontrado');
    return send(res, 404, nf, { 'Content-Type': 'text/html; charset=utf-8' });
  } catch (e) {
    if (e instanceof HttpError) return json(res, e.code, { error: e.message });
    console.error(e);
    return json(res, 500, { error: 'Error interno del servidor.' });
  }
});
// Si el contenido o el borrador son de una versión anterior, se completan los campos nuevos.
for (const f of [SITE, DRAFT]) if (existsSync(f)) {
  const c = await readJson(f); const before = JSON.stringify(c); fillMissing(c);
  if (JSON.stringify(c) !== before) await writeFile(f, JSON.stringify(c, null, 1) + '\n');
}
// Al arrancar, la web pública se regenera con el contenido publicado.
await build(SITE, WEB).catch(e => console.error(e.message));
server.listen(PORT, () => {
  console.log(`ALBOR · web en http://localhost:${PORT}/  ·  panel en http://localhost:${PORT}/admin/`);
  if (!auth.countAdmins()) console.log('Aún no hay cuentas de administración. Crea la primera con:  npm run admin:crear');
});
