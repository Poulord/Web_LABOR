// Generador estático de la web ALBOR.
// Uso:  node tools/build.mjs   → escribe los .html en web/
// La carpeta web/ resultante es autónoma: se publica tal cual (sin compilar).
// Los textos, fotos y opciones de diseño se leen de content/site.json (lo edita el panel Admin).
// Variables opcionales: ALBOR_CONTENT (otro archivo de contenido) y ALBOR_OUT (otra carpeta de salida, p. ej. la vista previa).
import { writeFileSync, readFileSync, statSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { P, SOCIAL } from './icons.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const WEB = join(ROOT, '..', 'web');
const OUT = process.env.ALBOR_OUT || WEB;
const media = JSON.parse(readFileSync(join(ROOT, 'media.json'), 'utf8'));
const site = JSON.parse(readFileSync(process.env.ALBOR_CONTENT || join(ROOT, '..', 'content', 'site.json'), 'utf8'));
const ver = f => createHash('md5').update(readFileSync(join(WEB, f))).digest('hex').slice(0, 8); // huella para invalidar caché
const PREVIEW = process.env.ALBOR_PREVIEW === '1'; // vista previa del panel: marca cada bloque con su apartado
const DEMO = true; // demo: noindex en todas las páginas

/* ------------------------------------------------------------------ */
/* Datos de empresa (docs/01_Requisitos_Web_ALBOR.md)                  */
/* ------------------------------------------------------------------ */
const CO = site.company;
const wa = (t) => `https://wa.me/${CO.wa}?text=${encodeURIComponent(t)}`;
const ed = (key) => PREVIEW ? ` data-ed="${key}"` : ''; // «página/apartado» del panel que edita ese bloque
const plain = (t) => String(t).replace(/<[^>]+>/g, ''); // texto sin etiquetas, para atributos y buscadores
const mailto = (m, s) => `mailto:${m}?subject=${encodeURIComponent(s)}`;

/* ------------------------------------------------------------------ */
/* Iconos (SVG propios, trazo)                                         */
/* ------------------------------------------------------------------ */
const icon = (n, cls = '') => `<svg ${cls ? `class="${cls}" ` : ''}viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;
const waIcon = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.4-.2z"/></svg>`;

/* ------------------------------------------------------------------ */
/* Imágenes                                                            */
/* ------------------------------------------------------------------ */
// Textos alternativos y fotos que no se publican (content/site.json → images)
const ALT = site.images.alt;
const EXCLUDE = new Set(site.images.exclude);

const IMG = {};
for (const [cat, list] of Object.entries(media.img)) for (const m of list) {
  const name = m.file.replace('.webp', '');
  IMG[name] = { ...m, cat, name, full: `assets/img/${cat}/${m.file}`, thumb: `assets/img/${cat}/thumbs/${name}-640.webp`,
    mid: m.mw ? `assets/img/${cat}/thumbs/${name}-1024.webp` : null, alt: ALT[name] || name.replace(/-/g, ' ') };
}
// Fotos subidas desde el panel Admin (web/assets/img/subidas/)
for (const m of site.images.uploads || []) {
  IMG[m.name] = { ...m, cat: 'subidas', full: `assets/img/subidas/${m.name}.webp`, thumb: `assets/img/subidas/thumbs/${m.name}-640.webp`,
    mid: m.mw ? `assets/img/subidas/thumbs/${m.name}-1024.webp` : null, alt: ALT[m.name] || m.alt || '' };
}
// srcset con 3 tamaños (640 / 1024 / original). `srcset: false` sirve solo la miniatura (p. ej. marquesina).
// En móvil, `sizes` está ajustado para que nunca se descargue la versión de 1600 px.
const img = (name, { cls = '', eager = false, alt, sizes, srcset = true } = {}) => {
  const m = IMG[name]; if (!m) throw new Error('Imagen no encontrada: ' + name);
  const set = [`${m.thumb} ${m.tw}w`, m.mid && `${m.mid} ${m.mw}w`, `${m.full} ${m.w}w`].filter(Boolean).join(', ');
  return `<img ${cls ? `class="${cls}" ` : ''}src="${m.thumb}"${srcset ? ` srcset="${set}" sizes="${sizes || '(max-width: 760px) 92vw, 50vw'}"` : ''} width="${m.tw}" height="${m.th}" alt="${alt ?? m.alt}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
};
// Los vídeos se guardan como «carpeta/archivo.mp4».
const video = (file, label) => `<div class="reel"><video data-src="assets/video/${file}#t=0.1" muted loop playsinline controls preload="none" aria-label="${plain(label)}"></video><span class="reel__label">${label}</span></div>`;

/* ------------------------------------------------------------------ */
/* Servicios                                                           */
/* ------------------------------------------------------------------ */
const SERVICES = site.services;
// Reglas del contenido: sin cifras, años ni certificaciones inventadas (CONTRIBUTING.md, apartado 6).

/* ------------------------------------------------------------------ */
/* Plantilla común                                                     */
/* ------------------------------------------------------------------ */
// Un servicio oculto no sale en menús ni tarjetas, pero su página sigue existiendo.
const VISIBLE = SERVICES.filter(s => !s.hidden);
const T = site.serviceTexts;
const NAV = [...VISIBLE.map(s => [s.slug + '.html', s.nav, s.star])];

function layout({ file, title, desc, body, intro = '', bodyClass = '' }) {
  const current = (href) => href === file ? ' aria-current="page"' : '';
  return `<!DOCTYPE html>
<html lang="es" class="no-js">
<head>
<meta charset="utf-8">
<script>document.documentElement.className = 'js';try{if(localStorage.getItem('albor-theme')==='dark')document.documentElement.dataset.theme='dark'}catch(e){}</script>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${plain(title)}</title>
<meta name="description" content="${plain(desc)}">
${DEMO ? '<meta name="robots" content="noindex, nofollow">\n' : ''}<meta name="theme-color" content="#002050">
<meta property="og:type" content="website">
<meta property="og:title" content="${plain(title)}">
<meta property="og:description" content="${plain(desc)}">
<meta property="og:image" content="assets/graficos/og-albor.jpg">
<meta property="og:locale" content="es_ES">
<link rel="icon" href="assets/logo/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="assets/logo/favicon-32.png">
<link rel="apple-touch-icon" href="assets/logo/favicon-180.png">
<link rel="manifest" href="site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Barlow:wght@400;600&display=swap">
<link rel="stylesheet" href="css/styles.css?v=${ver('css/styles.css')}">
<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Organization', name: 'ALBOR 2026', legalName: CO.legal, taxID: CO.nif,
    telephone: CO.tel, email: CO.mail, image: 'assets/graficos/og-albor.jpg', logo: 'assets/logo/logo-albor.webp',
    areaServed: 'ES', makesOffer: VISIBLE.map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.title } })),
  })}</script>
<script defer src="js/main.js?v=${ver('js/main.js')}"></script>
</head>
<body class="${bodyClass}">
<a class="skip-link" href="#main">Saltar al contenido</a>
${intro}
<div class="topbar"${ed('header/topbar')}>
  <div class="container">
    <span>${site.header.topbar}</span>
    <div class="topbar__links">
      <a href="tel:${CO.tel}">${icon('phone')} ${CO.phone}</a>
      <a href="mailto:${CO.mail}">${icon('mail')} ${CO.mail}</a>
    </div>
  </div>
</div>
<header class="header"${ed('header/menu')}>
  <div class="container">
    <a class="brand" href="index.html" aria-label="ALBOR 2026, inicio"><img id="brand-logo" src="assets/logo/logo-albor-transparente.webp" data-dark="assets/logo/logo-albor-blanco.webp" width="577" height="463" alt="ALBOR 2026 · Transportes, servicios, soluciones"><script>if(document.documentElement.dataset.theme==='dark'){var l=document.getElementById('brand-logo');l.dataset.light=l.getAttribute('src');l.src=l.dataset.dark}</script></a>
    <nav class="nav" id="nav" aria-label="Principal">
      ${NAV.map(([h, l, star]) => `<a href="${h}"${current(h)}${star ? ' class="nav__star"' : ''}>${l}</a>`).join('\n      ')}
      <a class="btn btn--primary" href="contacto.html"${current('contacto.html')}>${site.header.button}</a>
    </nav>
    <button class="theme-toggle" type="button" data-theme-toggle aria-pressed="false" aria-label="Modo oscuro">${icon('moon', 'i-moon')}${icon('sun', 'i-sun')}</button>
    <button class="menu-toggle" aria-expanded="false" aria-controls="nav" aria-label="Abrir menú">${icon('menu')}</button>
  </div>
</header>
<main id="main">
${body}
</main>
${footer()}
<a class="wa-float" href="${wa(site.header.message)}" target="_blank" rel="noopener" aria-label="Escríbenos por WhatsApp">${waIcon}</a>
<div class="mobile-bar"><div class="container">
  <a href="tel:${CO.tel}">${icon('phone')}Llamar</a>
  <a class="wa" href="${wa(site.header.message)}" target="_blank" rel="noopener">${waIcon}WhatsApp</a>
  <a href="mailto:${CO.mail}">${icon('mail')}Email</a>
</div></div>
${cookieBanner()}
</body>
</html>
`;
}

function footer() {
  const f = site.footer, social = f.social.filter(x => x[1]); // una red sin dirección todavía no se muestra
  const ext = (u) => /^https?:/.test(u) ? ' target="_blank" rel="noopener"' : '';
  return `<footer class="footer">
  <div class="container">
    <div class="footer__grid">
      <div${ed('footer/marca')}>
        <img class="footer__logo" src="assets/logo/logo-albor-blanco.webp" width="577" height="463" alt="ALBOR 2026" loading="lazy">
        <p>${f.text}</p>
        <p class="footer__motto">${f.motto}</p>${social.length ? `
        <p class="footer__social-title">${f.socialTitle}</p>
        <div class="footer__social">${social.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener" aria-label="${SOCIAL[n]}">${icon(n)}</a>`).join('')}</div>` : ''}
      </div>
      <div${ed('footer/servicios')}>
        <h2 class="footer__title">${f.servicesTitle}</h2>
        <ul>${VISIBLE.map(s => `<li><a href="${s.slug}.html">${s.title}</a></li>`).join('')}</ul>
      </div>
      <div${ed('footer/enlaces')}>
        <h2 class="footer__title">${f.linksTitle}</h2>
        <ul>${f.links.map(([t, u]) => `<li><a href="${u}"${ext(u)}>${t}</a></li>`).join('')}</ul>
      </div>
      <div${ed('footer/contacto')}>
        <h2 class="footer__title">${f.contactTitle}</h2>
        <ul>
          <li><a href="tel:${CO.tel}">${CO.phone}</a></li>
          <li><a href="mailto:${CO.mail}">${CO.mail}</a></li>
          <li><a href="mailto:${CO.mailT}">${CO.mailT}</a></li>${f.zone ? `
          <li>${f.zone}</li>` : ''}
        </ul>
      </div>
    </div>
    <div class="footer__legal"${ed('company/legal')}>
      <span>© <span id="year">2026</span> ${CO.legal} · NIF ${CO.nif}</span>
      <nav aria-label="Legal">
        <a href="aviso-legal.html">Aviso legal</a>
        <a href="privacidad.html">Privacidad</a>
        <a href="cookies.html">Cookies</a>
        <button class="linkbtn" type="button" data-open-cookies>Configurar cookies</button>
      </nav>
    </div>
  </div>
</footer>`;
}

function cookieBanner() {
  return `<div class="cookie" id="cookie" role="dialog" aria-labelledby="cookie-title" hidden>
  <h2 id="cookie-title">Tu privacidad</h2>
  <p>Ahora mismo esta web solo usa almacenamiento técnico para recordar tu elección. Si en el futuro activamos analítica o publicidad, solo se cargarán con tu permiso. <a href="cookies.html">Más información</a>.</p>
  <div class="cookie__prefs" hidden>
    <label class="toggle">Técnicas (siempre activas)<input type="checkbox" checked disabled></label>
    <label class="toggle">Analítica<input type="checkbox" id="c-analytics"></label>
    <label class="toggle">Publicidad (Google Ads)<input type="checkbox" id="c-marketing"></label>
  </div>
  <div class="cookie__actions">
    <button class="btn btn--primary" type="button" data-consent="reject">Rechazar</button>
    <button class="btn btn--primary" type="button" data-consent="accept">Aceptar</button>
    <button class="btn btn--ghost" type="button" data-consent="config">Configurar</button>
  </div>
</div>`;
}

/* Bloques reutilizables */
const ctaBlock = (msg = site.header.message, mail = CO.mail) => `<section class="section"${ed('cta/texto')}>
  <div class="container">
    <div class="cta reveal">
      <div>
        <h2>${site.cta.title}</h2>
        <p>${site.cta.text}</p>
      </div>
      <div class="btn-row">
        <a class="btn btn--wa" href="${wa(msg)}" target="_blank" rel="noopener">${waIcon} WhatsApp</a>
        <a class="btn btn--light" href="tel:${CO.tel}">${icon('phone')} Llamar</a>
        <a class="btn btn--outline-light" href="${mailto(mail, 'Solicitud de presupuesto')}">${icon('mail')} Email</a>
      </div>
    </div>
  </div>
</section>`;

const STEPS = site.steps.items;
const stepsBlock = (dark = false) => `<section class="section ${dark ? 'section--dark' : 'section--grey'}"${ed('home/steps')}>
  <div class="container">
    <div class="section-head reveal">
      <span class="eyebrow">${site.steps.eyebrow}</span>
      <h2>${site.steps.title}</h2>
    </div>
    <div class="steps">
      ${STEPS.map(([ic, t, d], i) => `<div class="step reveal" style="--d:${i * 0.1}s"><div class="step__icon">${icon(ic)}</div><h3>${t}</h3><p>${d}</p></div>`).join('\n      ')}
    </div>
  </div>
</section>`;

const COVER_TEXT = site.coverage.text;
const radar = () => `<div class="radar" aria-hidden="true" data-pause-offscreen>
  <span class="radar__pulse"></span><span class="radar__pulse"></span><span class="radar__pulse"></span>
  <svg viewBox="0 0 500 500">
    <defs><radialGradient id="rg" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#7e9a34" stop-opacity=".35"/><stop offset="1" stop-color="#7e9a34" stop-opacity="0"/></radialGradient></defs>
    <circle cx="250" cy="250" r="240" fill="url(#rg)"/>
    ${[80, 150, 220].map(r => `<circle cx="250" cy="250" r="${r}" fill="none" stroke="currentColor" stroke-opacity=".18" stroke-dasharray="4 6"/>`).join('')}
    <g font-family="Barlow Condensed, Arial Narrow, sans-serif" font-size="17" font-weight="600" letter-spacing="1.5" fill="currentColor" fill-opacity=".75" text-anchor="middle">
      <text x="250" y="160">MADRID</text><text x="120" y="275">TALAVERA</text><text x="345" y="372">CASTILLA-LA MANCHA</text><text x="250" y="45">RESTO DE ESPAÑA, SEGÚN OBRA</text>
    </g>
    <circle cx="250" cy="250" r="14" fill="#7e9a34"/><circle cx="250" cy="250" r="6" fill="#fff"/>
    <text x="250" y="292" text-anchor="middle" font-family="Barlow Condensed, Arial Narrow, sans-serif" font-size="24" font-weight="700" letter-spacing="2" fill="currentColor">TOLEDO</text>
  </svg>
</div>`;

const coverageBlock = () => `<section class="section section--dark"${ed('home/coverage')}>
  <div class="container coverage">
    <div class="reveal">
      <span class="eyebrow">${site.coverage.eyebrow}</span>
      <h2>${site.coverage.title}</h2>
      <p class="lead">${COVER_TEXT}</p>
      <div class="chips">${site.coverage.zones.map(z => `<span class="chip">${z}</span>`).join('')}</div>
      <a class="btn btn--wa" href="${wa(site.coverage.message)}" target="_blank" rel="noopener">${waIcon} ${site.coverage.button}</a>
    </div>
    <div class="reveal" style="--d:.15s;color:#fff">${radar()}</div>
  </div>
</section>`;

/* ------------------------------------------------------------------ */
/* Inicio                                                              */
/* ------------------------------------------------------------------ */
function introOverlay() {
  const tiles = site.home.intro.tiles; // 15 fotos del mosaico
  const order = [7, 2, 11, 0, 5, 9, 13, 3, 6, 12, 1, 8, 14, 4, 10]; // aparición dispersa
  return `<div class="intro" id="intro" role="dialog" aria-label="Presentación de ALBOR 2026">
  <div class="intro__mosaic" aria-hidden="true">
    ${tiles.map((n, i) => `<div class="intro__tile" style="--i:${order[i]}"><img data-src="${IMG[n].thumb}" width="${IMG[n].tw}" height="${IMG[n].th}" alt="" decoding="async"></div>`).join('\n    ')}
  </div>
  <div class="intro__shade"></div>
  <svg class="intro__road" aria-hidden="true" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
    <path class="road-main" d="M-100 980 C 300 760, 640 540, 820 470 S 1300 300, 1720 120" stroke="#ffffff" stroke-width="7" stroke-opacity=".9"/>
    <path class="road-main" d="M-100 1040 C 340 820, 680 600, 860 528 S 1340 360, 1720 190" stroke="#7e9a34" stroke-width="4"/>
    <path class="road-dash" d="M-100 1010 C 320 790, 660 570, 840 500 S 1320 330, 1720 155" stroke="#bfc4cc" stroke-width="5" stroke-dasharray="40 40"/>
  </svg>
  <div class="intro__center">
    <img class="intro__logo" src="assets/logo/logo-albor-blanco.webp" width="577" height="463" alt="ALBOR 2026">
    <div class="intro__claim">${site.home.intro.claim.flatMap((w, i) => i ? ['·', w] : [w]).map((w, i) => `<span style="--i:${i}">${w}</span>`).join(' ')}</div>
  </div>
  <button class="intro__skip" type="button">Saltar intro</button>
  <div class="intro__progress"></div>
</div>`;
}

function home() {
  const words = (s, accent = []) => s.split(' ').map((w, i) => `<span class="w${accent.includes(i) ? ' accent' : ''}" style="--i:${i}">${w}</span>`).join(' ');
  const h = site.home;
  const ring = h.ring.map((n, i) => `<div class="ring__item" style="--a:${i * 45}deg;--r:118%"><div class="ring__disc">${img(n, { alt: '', sizes: '200px', eager: i < 2 })}</div></div>`).join('\n        ');
  const star = SERVICES.find(s => s.star) || SERVICES[0];
  const show = h.show;
  const mq = h.gallery.photos.map(n => `<div class="marquee__item">${img(n, { srcset: false })}</div>`).join('');

  const body = `
<section class="hero" aria-labelledby="hero-title"${ed('home/hero')}>
  <div class="container">
    <div>
      <span class="eyebrow hero__fade" style="--d:.1s">${h.eyebrow}</span>
      <h1 id="hero-title">${words(h.title, h.accent)}</h1>
      <p class="lead hero__fade">${h.lead}</p>
      <div class="btn-row hero__fade" style="--d:1.25s">
        <a class="btn btn--wa" href="${wa(site.header.message)}" target="_blank" rel="noopener">${waIcon} ${h.ctaPrimary}</a>
        <a class="btn btn--ghost" href="#servicios">${h.ctaSecondary} ${icon('arrow')}</a>
      </div>
      <p class="hero__note hero__fade" style="--d:1.4s">${icon('lock')} ${h.note}</p>
    </div>
    <div class="hero__visual hero__fade" style="--d:.3s">
    <div class="ring-stage" aria-hidden="true" data-pause-offscreen>
      <div class="ring">
        ${ring}
      </div>
    </div>
    <button class="motion-btn" type="button" data-motion-toggle aria-pressed="false">${icon('pause')}<span>Pausar animación</span></button>
    </div>
  </div>
</section>

${show.perks ? `<section class="perks" aria-label="Por qué ALBOR"${ed('home/perks')}>
  <div class="container">
    ${h.perks.map(([ic, a, z]) => `<div class="perk"><div class="perk__icon">${icon(ic)}</div><div><strong>${a}</strong><span>${z}</span></div></div>`).join('\n    ')}
  </div>
</section>` : ''}

${show.services ? `<section class="section" id="servicios"${ed('home/services')}>
  <div class="container">
    <div class="section-head reveal">
      <span class="eyebrow">${h.servicesHead.eyebrow}</span>
      <h2>${h.servicesHead.title}</h2>
      <p class="lead">${h.servicesHead.lead}</p>
    </div>
    <div class="services">
      ${VISIBLE.map((s, i) => `<a class="svc reveal${s.star ? ' svc--star' : ''}" style="--d:${(i % 3) * 0.08}s" href="${s.slug}.html">
        ${img(s.card, { sizes: s.star ? '(max-width:760px) 92vw, 66vw' : '(max-width:760px) 92vw, 33vw', alt: '' })}
        ${s.star ? `<span class="svc__tag">${h.servicesHead.tag}</span>` : ''}
        <h3>${s.title}</h3>
        <p>${s.short}</p>
        <span class="svc__more">${h.servicesHead.more} ${icon('arrow')}</span>
      </a>`).join('\n      ')}
    </div>
  </div>
</section>` : ''}

${show.star ? `<section class="section section--grey"${ed('home/star')}>
  <div class="container split">
    <div class="media-stack reveal">
      <div class="media-stack__main">${img(h.star.image, { sizes: '(max-width:760px) 92vw, 50vw' })}</div>
      ${h.star.video ? `<div class="media-stack__float"><video data-src="assets/video/${h.star.video}#t=0.1" muted loop playsinline preload="none" aria-label="Vídeo: ${plain(h.star.title)}"></video></div>` : ''}
    </div>
    <div class="reveal" style="--d:.1s">
      <span class="eyebrow">${h.star.eyebrow}</span>
      <h2>${h.star.title}</h2>
      <p class="lead">${h.star.lead}</p>
      <ul class="checklist checklist--cols">${h.star.list.map(t => `<li>${icon('check')}<span>${t}</span></li>`).join('')}</ul>
      <a class="btn btn--primary" href="${star.slug}.html">${h.star.button} ${icon('arrow')}</a>
    </div>
  </div>
</section>` : ''}

${show.steps ? stepsBlock(false) : ''}

${show.gallery ? `<section class="section"${ed('home/gallery')}>
  <div class="container">
    <div class="section-head section-head--center reveal">
      <span class="eyebrow">${h.gallery.eyebrow}</span>
      <h2>${h.gallery.title}</h2>
      <p class="lead" style="margin-inline:auto">${h.gallery.lead}</p>
    </div>
  </div>
  <div class="marquee reveal" data-pause-offscreen><div class="marquee__track">${mq}${mq.replace(/alt="[^"]*"/g, 'alt=""')}</div></div>
</section>` : ''}

${show.coverage ? coverageBlock() : ''}
${show.cta ? ctaBlock() : ''}`;
  return layout({
    file: 'index.html', title: h.seo.title, desc: h.seo.desc,
    body, intro: introOverlay(), bodyClass: 'home',
  });
}

/* ------------------------------------------------------------------ */
/* Páginas de servicio                                                 */
/* ------------------------------------------------------------------ */
/* ------------------------------------------------------------------ */
/* Animación de entrada de cada servicio (estilos en styles.css, «.hfx») */
/* ------------------------------------------------------------------ */
// Valores pseudoaleatorios con semilla: el HTML generado es siempre el mismo.
const seeded = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const fmt = (n) => +n.toFixed(2);
// Animaciones de entrada de los servicios (≤ 5 s). Cada página tiene un estilo propio,
// pensado para lo que cuenta ese servicio:
//  - Derribos: secuencia cinematográfica de tomas, con vista de escaneo y capítulos.
//  - Excavaciones: se retiran las capas del terreno mientras un medidor marca la profundidad.
//  - Transportes: mapa con la ruta de la base a la obra; el camión llega y la cámara entra en la foto.
//  - Residuos: el material se separa por tipos y queda resumido en un gráfico de barras.
//  - Vaciados: panel de seguimiento que detecta los enseres y los marca como retirados.
//  - Otras soluciones: una pasada de limpieza convierte el «antes» en el «después».
const frameAr = (s) => fmt(IMG[s.hero].w / IMG[s.hero].h);
const fxWrap = (kind, inner) => `<div class="hfx fx-${kind}" aria-hidden="true" data-pause-offscreen>
    ${inner}
  </div>`;

// Secuencia de entrada (≤ 5 s): toma 1 → toma 2 en modo «escaneo» → foto principal.
// mv: movimiento de cámara de cada toma; in: lado por el que entra la toma 2; out: lado por el que entra la foto final.
// Los textos y fotos de cada animación se pueden cambiar desde el panel (service.fxData); si faltan, se usan estos.
const fxData = (s, kind) => ({ ...FX_DEFAULTS[kind](s), ...(s.fxData?.[kind] || {}) });
const FX_DEFAULTS = {
  seq: (s) => ({ shots: [s.photos[0] || s.hero, s.photos[1] || s.card || s.hero], mv: ['inl', 'up'], in: 'r', out: 'b', chap: ['La obra', 'El análisis', s.nav] }),
  depth: () => ({ label: 'Cota ±0,00', unit: 'metros', title: 'Profundidad', vals: ['0,0', '-0,9', '-1,8', '-2,7', '-3,5'] }),
  route: () => ({ from: 'TOLEDO', to: 'OBRA', chip: 'Carga → obra', chipStrong: 'Carga entregada' }),
  sort: () => ({ title: 'Separación por material', materials: [['Madera', '#b08a5a', .78], ['Metal', '#8da2b8', .46], ['Plástico', '#e0bd45', .9], ['Inertes', '#9c9486', .62], ['Papel', '#5f8fd0', .38]] }),
  hud: () => ({ done: 'Retirado', boxes: [], cards: [] }),
  clean: () => ({ before: 'Antes', after: 'Después' }),
};
const seqImg = (name, mid) => {
  const m = IMG[name]; if (!m) throw new Error('Imagen no encontrada: ' + name);
  const set = mid && m.mid ? ` srcset="${m.thumb} ${m.tw}w, ${m.mid} ${m.mw}w" sizes="(max-width:760px) 380px, 100vw"` : '';
  return `<img src="${m.thumb}"${set} width="${m.tw}" height="${m.th}" alt="" decoding="async">`;
};
function heroSeq(s) {
  const q = fxData(s, 'seq');
  const [a, b] = q.shots;
  return `<div class="seq seq--out-${q.out}" aria-hidden="true">
      <div class="seq__shot"><div class="seq__cam seq__cam--${q.mv[0]}">${seqImg(a, true)}</div></div>
      <div class="seq__shot seq__shot--scan seq--in-${q.in}"><div class="seq__cam seq__cam--${q.mv[1]}">${seqImg(b, false)}</div></div>
      <span class="seq__edge seq__edge--${q.in}" style="--d:1.25s"></span>
    </div>
    <span class="seq__edge seq__edge--${q.out}" style="--d:2.7s" aria-hidden="true"></span>`;
}
function heroChap(s) {
  const q = fxData(s, 'seq');
  return `<div class="seq-chap" aria-hidden="true"><ol>${q.chap.map((t, i) => `<li>0${i + 1} — ${t}</li>`).join('')}</ol><span class="seq-chap__dots"><i></i><i></i><i></i></span></div>`;
}

function fxSeq(s) { return fxWrap('seq', heroSeq(s)) + '\n  ' + heroChap(s); }

function fxDepth(s) {
  const q = fxData(s, 'depth'), vals = q.vals;
  const topo = [0, 1, 2, 3, 4].map(i => `<path d="M-50 ${120 + i * 40} C 220 ${70 + i * 42}, 430 ${175 + i * 30}, 650 ${110 + i * 38} S 990 ${60 + i * 46}, 1260 ${130 + i * 36}"/>`).join('');
  return fxWrap('depth', `<span class="depth__soil"></span>
    <div class="fx-frame" style="--ar:${frameAr(s)}"><svg class="depth__topo hfx__loop" viewBox="0 0 1200 400" preserveAspectRatio="none">${topo}</svg><div class="depth__level"><span>${q.label}</span></div></div>`) +
    `\n  <div class="depth-gauge" aria-hidden="true"><div class="depth-gauge__ruler"><b></b></div><div class="depth-gauge__read"><small>${q.title}</small><span class="depth-gauge__win"><span class="depth-gauge__vals">${vals.map(v => `<span>${v}</span>`).join('')}</span></span><small>${q.unit}</small></div></div>`;
}

function fxRoute(s) {
  const q = fxData(s, 'route');
  const d = 'M860 640 C 950 540, 810 470, 990 400 S 1200 360, 1250 290 S 1330 230, 1380 200';
  const roads = ['M-20 620 C 300 560, 600 700, 1620 520', 'M300 -20 C 420 300, 380 600, 520 920', 'M1000 -20 C 1050 300, 1300 500, 1620 640',
    'M-20 300 C 400 260, 900 380, 1620 180', 'M640 920 C 760 700, 1100 760, 1620 860'].map(p => `<path d="${p}"/>`).join('');
  return fxWrap('route', `<div class="route__map"><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
      <g class="route__roads">${roads}</g>
      <path class="route__path" d="${d}" pathLength="1"/>
      <g class="route__pin"><circle cx="860" cy="640" r="9"/><text x="885" y="650">${q.from}</text></g>
      <g class="route__pin route__pin--b"><circle cx="1380" cy="200" r="11"/><text x="1290" y="165">${q.to}</text></g>
      <g class="route__truck"><circle r="16"/><circle r="6"/><animateMotion dur="1.7s" begin="0.45s" fill="freeze" calcMode="spline" keyTimes="0;1" keySplines=".45 0 .3 1" path="${d}"/></g>
    </svg></div>`) +
    `\n  <div class="route-chip" aria-hidden="true"><span class="route-chip__dot"></span>${q.chip}<b>${q.chipStrong}</b></div>`;
}

function fxSort(s) {
  const q = fxData(s, 'sort'), MATERIALS = q.materials;
  return fxWrap('sort', `<div class="sort__slats">${MATERIALS.map(([, c], i) => `<span style="--c:${c};--d:${fmt(1.45 + i * .07)}s"></span>`).join('')}</div>`) +
    `\n  <div class="sort-chart" aria-hidden="true"><p>${q.title}</p><ul>${MATERIALS.map(([n, c, h], i) => `<li style="--c:${c};--h:${h};--d:${fmt(.35 + i * .12)}s"><i></i><span>${n}</span></li>`).join('')}</ul></div>`;
}

// Posiciones en % de la foto original (x, y, ancho, alto, etiqueta, estado).
function fxHud(s) {
  const { boxes, cards, done } = fxData(s, 'hud');
  const pts = boxes.map(([x, y, w, h]) => `${fmt(x + w / 2)},${fmt(y + h / 2)}`).join(' ');
  const box = ([x, y, w, h, label, state], i) =>
    `<div class="hud__box hfx__loop" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%;--d:${fmt(.9 + i * .25)}s;--k:${fmt(2.2 + i * .3)}s;--t:${7 + i * 1.7}s"><span class="hud__tag${y < 10 ? ' hud__tag--in' : ''}"><b>${label}</b><span class="hud__st"><i>${state}</i><i>${done}</i></span></span></div>`;
  const check = '<svg viewBox="0 0 16 16"><path d="M3 8.5l3 3 7-7"/></svg>';
  return fxWrap('hud', `<div class="fx-frame" style="--ar:${frameAr(s)}">
      ${boxes.length > 1 ? `<svg class="hud__link" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${pts}" pathLength="1"/></svg>` : ''}
      ${boxes.map(box).join('\n      ')}
    </div>
    <span class="hud__veil"></span><span class="hud__scan"></span>`) +
    (cards.length ? `\n  <ol class="hud-cards" aria-hidden="true">${cards.map(([t, sub, time], i) =>
      `<li style="--d:${fmt(1.7 + i * .45)}s"><span class="hud-cards__ico">${check}</span><span><b>${t}</b><small>${sub}</small></span><time>${time}</time></li>`).join('')}</ol>` : '');
}

function fxClean(s) {
  const q = fxData(s, 'clean');
  const sparks = [[62, 30], [74, 55], [86, 24], [55, 70], [92, 62]].map(([x, y], i) => `<span class="clean__spark" style="left:${x}%;top:${y}%;--d:${fmt(2.2 + i * .18)}s"></span>`).join('');
  return fxWrap('clean', `<div class="clean__dirty">${img(s.hero, { alt: '', sizes: '(max-width:760px) 380px, 100vw' })}</div>
    <span class="clean__bar"><em>${q.after}</em><em>${q.before}</em></span>${sparks}`);
}

// Catálogo de animaciones de entrada: cualquier servicio puede usar cualquiera (service.design.fx).
const HERO_FX = { seq: fxSeq, depth: fxDepth, route: fxRoute, sort: fxSort, hud: fxHud, clean: fxClean, none: () => '' };
const heroFx = (s) => (HERO_FX[s.design?.fx] || HERO_FX.none)(s);

// Galería ordenada en mosaico: la primera foto es la destacada (2×2) y el resto se reparten
// para que las filas queden siempre completas (4 columnas en escritorio, 2 en móvil).
function photoGrid(list) {
  const n = list.length, rest = n - 5;
  const span = (i) => {
    if (i === 0) return ' pgrid__item--big';
    if (n === 3) return ' pgrid__item--half';
    if (i >= 5 && (rest === 1 || rest === 2 || (rest === 3 && i === 5))) return rest === 1 ? ' pgrid__item--full' : ' pgrid__item--half';
    return '';
  };
  const mWide = (n - 1) % 2 === 1 ? n - 1 : -1; // en móvil, la última ocupa la fila si queda sola
  return `<div class="pgrid">${list.map((name, i) => `<button class="pgrid__item${span(i)}${i === mWide ? ' pgrid__item--mwide' : ''}" type="button" data-full="${IMG[name].full}" aria-label="Ampliar: ${IMG[name].alt}">${img(name, { sizes: i === 0 ? '(max-width:760px) 92vw, 50vw' : '(max-width:760px) 46vw, 25vw' })}<span class="pgrid__cap">${IMG[name].alt}</span></button>`).join('')}</div>`;
}

const lightbox = () => `<div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Visor de imágenes" hidden>
  <button class="lightbox__btn lightbox__close" type="button" aria-label="Cerrar">${icon('close')}</button>
  <button class="lightbox__btn lightbox__prev" type="button" aria-label="Anterior">${icon('left')}</button>
  <figure style="margin:0"><img src="" alt=""><figcaption class="lightbox__cap"></figcaption></figure>
  <button class="lightbox__btn lightbox__next" type="button" aria-label="Siguiente">${icon('right')}</button>
</div>`;

function servicePage(s) {
  const others = VISIBLE.filter(o => o !== s);
  const e = (id) => ed(`${s.slug}/${id}`);
  // Fondos alternos (blanco / gris) para que las secciones se distingan sin repetir.
  let alt = false; const bg = () => (alt = !alt) ? '' : ' section--grey';
  const sAbout = bg(), sFeat = bg();
  const sGallery = bg(), sVideos = s.videos.length ? bg() : '', sFaq = bg(), sOthers = bg();
  // Diseño elegido en el panel: alineación del texto, encuadre de la foto, oscurecido y lado de la foto en «Qué hacemos».
  const d = s.design || {};
  const heroCls = ['page-hero', 'page-hero--fx', `page-hero--${s.slug}`, d.align && d.align !== 'left' ? `page-hero--${d.align}` : ''].filter(Boolean).join(' ');
  const heroVars = [(d.focusX ?? 50) !== 50 && `--fx-x:${d.focusX}%`, (d.focusY ?? 50) !== 50 && `--fx-y:${d.focusY}%`, (d.shade ?? 100) !== 100 && `--shade:${fmt(d.shade / 100)}`].filter(Boolean).join(';');
  const body = `
<section class="${heroCls}"${heroVars ? ` style="${heroVars}"` : ''}${e('hero')}>
  ${img(s.hero, { cls: 'page-hero__bg', eager: true, alt: '', sizes: '(max-width:760px) 380px, 100vw' })}
  ${heroFx(s)}
  <button class="motion-btn" type="button" data-motion-toggle aria-pressed="false">${icon('pause')}<span>Pausar animación</span></button>
  <div class="container">
    <div class="breadcrumb"><a href="index.html">Inicio</a> / ${s.title}</div>
    <span class="eyebrow">${s.claim}</span>
    <h1>${s.title}</h1>
    <p class="lead">${s.lead}</p>
    <div class="btn-row" style="margin-top:2rem">
      <a class="btn btn--wa" href="${wa(s.msg)}" target="_blank" rel="noopener">${waIcon} ${T.heroButton}</a>
      <a class="btn btn--outline-light" href="tel:${CO.tel}">${icon('phone')} ${CO.phone}</a>
    </div>
  </div>
</section>
<nav class="subnav" aria-label="En esta página">
  <div class="container">
    <a href="#que-hacemos">${T.aboutEyebrow}</a><a href="#incluye">${T.includesEyebrow}</a><a href="#proceso">Proceso</a>${s.photos.length ? '<a href="#galeria">Galería</a>' : ''}${s.videos.length ? '<a href="#videos">Vídeos</a>' : ''}<a href="#preguntas">Preguntas</a>
  </div>
</nav>
<section class="section${sAbout}" id="que-hacemos"${e('about')}>
  <div class="container split split--about${d.aboutSide === 'left' ? ' split--reverse' : ''}">
    <div class="reveal">
      <span class="eyebrow">${T.aboutEyebrow}</span>
      <h2>${s.aboutTitle}</h2>
      ${s.about.map(p => `<p class="about__p">${p}</p>`).join('\n      ')}
      <h3 class="mini-title">${T.forWhoTitle}</h3>
      <ul class="chips">${s.forWho.map(t => `<li>${t}</li>`).join('')}</ul>
    </div>
    <figure class="about__media reveal" style="--d:.1s">
      ${img(s.aboutImg, { sizes: '(max-width:760px) 92vw, 45vw' })}
      <figcaption>${IMG[s.aboutImg].alt}</figcaption>
    </figure>
  </div>
</section>
<section class="section${sFeat}" id="incluye"${e('includes')}>
  <div class="container">
    <div class="section-head reveal"><span class="eyebrow">${T.includesEyebrow}</span><h2>${T.includesTitle}</h2></div>
    <div class="features">${s.features.map(([ic, t, d], i) => `
      <article class="feature reveal" style="--d:${(i % 3) * 0.06}s"><div class="feature__icon">${icon(ic)}</div><h3>${t}</h3><p>${d}</p></article>`).join('')}
    </div>
    <p class="features__cta reveal"><a class="btn btn--primary" href="contacto.html?servicio=${encodeURIComponent(s.title)}">${T.includesButton} ${icon('arrow')}</a></p>
  </div>
</section>
<section class="section section--dark" id="proceso"${e('process')}>
  <div class="container">
    <div class="section-head reveal"><span class="eyebrow">${T.processEyebrow}</span><h2>${s.processTitle}</h2></div>
    <ol class="process">${s.process.map(([t, d], i) => `<li class="reveal" style="--d:${i * 0.06}s"><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
  </div>
</section>
${s.photos.length ? `<section class="section${sGallery}" id="galeria"${e('gallery')}>
  <div class="container">
    <div class="section-head section-head--row reveal">
      <div><span class="eyebrow">${T.galleryEyebrow}</span><h2>${s.galleryTitle}</h2></div>
      <p>${s.galleryText}</p>
    </div>
    ${photoGrid(s.photos)}
  </div>
</section>` : DEMO ? `<div class="container" style="margin-block:3rem"${e('gallery')}><p class="dev-note"><strong>Galería pendiente:</strong> faltan fotos reales de este servicio (mejor en pares de antes y después).</p></div>` : ''}
${s.videos.length ? `<section class="section${sVideos}" id="videos"${e('videos')}>
  <div class="container">
    <div class="section-head reveal"><span class="eyebrow">${T.videosEyebrow}</span><h2>${T.videosTitle}</h2></div>
    <div class="reels" style="--n:${s.videos.length}">${s.videos.map(v => video(...v)).join('')}</div>
  </div>
</section>` : ''}
<section class="section${sFaq}" id="preguntas"${e('faq')}>
  <div class="container split split--faq">
    <div class="reveal">
      <span class="eyebrow">${T.faqEyebrow}</span>
      <h2>${T.faqTitle}</h2>
      <p class="lead">${T.faqText}</p>
      <a class="btn btn--wa" href="${wa(s.msg)}" target="_blank" rel="noopener">${waIcon} ${T.faqButton}</a>
    </div>
    <div class="faq reveal" style="--d:.1s">${s.faq.map(([q, a], i) => `
      <details${i === 0 ? ' open' : ''}><summary>${q}</summary><p>${a}</p></details>`).join('')}
    </div>
  </div>
</section>
<section class="section${sOthers}"${ed('serviceTexts/otros')}>
  <div class="container">
    <div class="section-head reveal"><span class="eyebrow">${T.othersEyebrow}</span><h2>${T.othersTitle}</h2></div>
    <div class="services">${others.slice(0, 3).map(o => `<a class="svc reveal" href="${o.slug}.html">${img(o.card, { alt: '', sizes: '(max-width:760px) 92vw, 33vw' })}<h3>${o.title}</h3><p>${o.short}</p><span class="svc__more">${site.home.servicesHead.more} ${icon('arrow')}</span></a>`).join('')}</div>
  </div>
</section>
${ctaBlock(s.msg, s.mail || CO.mail)}
${s.photos.length ? lightbox() : ''}`;
  const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: s.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) };
  return layout({ file: s.slug + '.html', title: s.seo.title, desc: s.seo.desc,
    body: body + `\n<script type="application/ld+json">${JSON.stringify(faqLd)}</script>` });
}

/* ------------------------------------------------------------------ */
/* Contacto                                                            */
/* ------------------------------------------------------------------ */
function contacto() {
  const p = site.contactPage;
  const body = `
<section class="page-hero page-hero--plain"${ed('contact/hero')}>
  <div class="container">
    <div class="breadcrumb"><a href="index.html">Inicio</a> / Contacto</div>
    <span class="eyebrow">${p.eyebrow}</span>
    <h1>${p.title}</h1>
    <p class="lead">${p.lead}</p>
  </div>
</section>
<section class="section">
  <div class="container contact-grid">
    <div>
      <div class="contact-cards"${ed('contact/cards')}>
        <a class="contact-card" href="${wa(site.header.message)}" target="_blank" rel="noopener"><span class="contact-card__icon contact-card__icon--wa">${waIcon}</span><span><strong>${p.waTitle}</strong><span>${CO.phone}${p.waText ? ` · ${p.waText}` : ''}</span></span></a>
        <a class="contact-card" href="tel:${CO.tel}"><span class="contact-card__icon">${icon('phone')}</span><span><strong>${p.phoneTitle}</strong><span>${CO.phone} · ${CO.contact}</span></span></a>
        <a class="contact-card" href="${mailto(CO.mail, 'Solicitud de presupuesto')}"><span class="contact-card__icon">${icon('mail')}</span><span><strong>${p.mailTitle}</strong><span>${CO.mail}</span></span></a>
        <a class="contact-card" href="${mailto(CO.mailT, 'Consulta de transporte')}"><span class="contact-card__icon">${icon('truck')}</span><span><strong>${p.mailTTitle}</strong><span>${CO.mailT}</span></span></a>
        <div class="contact-card contact-card--static"><span class="contact-card__icon">${icon('pin')}</span><span><strong>${p.zoneTitle}</strong><span>${p.zoneText}</span></span></div>
      </div>
      <h2 style="margin-top:3rem;font-size:2rem">${p.coverageTitle}</h2>
      <p${ed('home/coverage')}>${COVER_TEXT}</p>
    </div>
    <form class="assistant" id="assistant" method="dialog" novalidate${ed('contact/form')}>
      <span class="eyebrow">${p.formEyebrow}</span>
      <h2>${p.formTitle}</h2>
      <p>Rellena lo que sepas y elige cómo enviarlo. El mensaje se monta en tu navegador y se abre en WhatsApp o en tu correo; <strong>esta web no recibe ni guarda nada</strong>.</p>
      <div class="field"><label for="f-servicio">Servicio</label>
        <select id="f-servicio" name="servicio">${VISIBLE.map(s => `<option>${s.title}</option>`).join('')}<option>Otro / varios servicios</option></select></div>
      <div class="field-row">
        <div class="field"><label for="f-municipio">Localidad de la obra</label><input id="f-municipio" name="municipio" placeholder="Ej.: Toledo"></div>
        <div class="field"><label for="f-inmueble">Tipo de inmueble o terreno</label>
          <select id="f-inmueble" name="inmueble"><option value="">— Elegir —</option><option>Vivienda</option><option>Edificio entre medianeras</option><option>Nave industrial</option><option>Local comercial</option><option>Parcela / solar</option><option>Otro</option></select></div>
      </div>
      <div class="field-row">
        <div class="field"><label for="f-superficie">Superficie o volumen aprox.</label><input id="f-superficie" name="superficie" placeholder="Ej.: 120 m², 2 plantas"></div>
        <div class="field"><label for="f-fecha">Fecha prevista</label><input id="f-fecha" name="fecha" placeholder="Ej.: febrero, lo antes posible"></div>
      </div>
      <div class="field"><label for="f-detalle">Detalles</label><textarea id="f-detalle" name="detalle" rows="4" placeholder="Accesos, qué se conserva, si hay amianto, etc. Las fotos puedes enviarlas después por WhatsApp."></textarea></div>
      <p class="privacy-note">${icon('lock')}<span>No pidas ni envíes datos bancarios o DNI por aquí. Al pulsar, se abre una aplicación externa (WhatsApp o tu correo), que aplica sus propias condiciones. Más información en la <a href="privacidad.html">política de privacidad</a>.</span></p>
      <div class="btn-row">
        <button class="btn btn--wa" type="button" data-via="wa">${waIcon} Abrir en WhatsApp</button>
        <button class="btn btn--ghost" type="button" data-via="mail">${icon('mail')} Abrir en mi email</button>
      </div>
    </form>
  </div>
</section>`;
  return layout({ file: 'contacto.html', title: p.seo.title, desc: p.seo.desc, body });
}

/* ------------------------------------------------------------------ */
/* Legales                                                             */
/* ------------------------------------------------------------------ */
const pend = (t) => `<span class="pending">[pendiente: ${t}]</span>`;
function legal(file, title, html) {
  const body = `<section class="page-hero page-hero--plain"><div class="container"><div class="breadcrumb"><a href="index.html">Inicio</a> / ${title}</div><h1>${title}</h1></div></section>
<section class="section"><div class="container prose">
<p class="dev-note"><strong>Borrador para la demo.</strong> Hay que revisarlo con una asesoría antes de publicar la web definitiva.</p>
${html}
</div></section>`;
  return layout({ file, title: `${title} · ALBOR 2026`, desc: `${title} de ${CO.legal}`, body });
}
const avisoLegal = () => legal('aviso-legal.html', 'Aviso legal', `
<h2>Titular de la web</h2>
<table>
<tr><th>Denominación social</th><td>${CO.legal}</td></tr>
<tr><th>NIF</th><td>${CO.nif}</td></tr>
<tr><th>Domicilio social</th><td>${CO.street}, ${CO.cp} ${CO.city} (${CO.province})</td></tr>
<tr><th>Datos registrales</th><td>Inscrita en el ${CO.registry}, ${pend('tomo y folio')}</td></tr>
<tr><th>Contacto</th><td><a href="mailto:${CO.mail}">${CO.mail}</a> · <a href="tel:${CO.tel}">${CO.phone}</a></td></tr>
</table>
<h2>Objeto</h2>
<p>Esta web informa sobre los servicios de derribos y demoliciones, excavaciones, transportes, gestión de residuos, vaciados y limpiezas de ALBOR 2026, marca comercial de ${CO.legal}</p>
<h2>Consultas y presupuestos</h2>
<p>Contactar por WhatsApp, teléfono o email no supone contratar ningún servicio ni reservar medios. Cada trabajo se confirma con un presupuesto por escrito, tras valorar la obra.</p>
<h2>Imágenes</h2>
<p>Las fotografías y vídeos muestran trabajos reales del equipo. Las imágenes de obras de clientes solo se publican con su autorización.</p>
<h2>Propiedad intelectual</h2>
<p>Los textos, imágenes, logotipos y diseño de esta web pertenecen a ${CO.legal} o se usan con permiso. No se permite reproducirlos sin autorización.</p>
<h2>Enlaces externos</h2>
<p>Los botones de WhatsApp, correo y Google Maps abren servicios de terceros, que aplican sus propias condiciones.</p>
<h2>Legislación aplicable</h2>
<p>Se aplica la legislación española, en particular la Ley 34/2002 de Servicios de la Sociedad de la Información (LSSI-CE).</p>`);

const privacidad = () => legal('privacidad.html', 'Política de privacidad', `
<h2>Responsable</h2>
<p>${CO.legal} · NIF ${CO.nif} · ${CO.street}, ${CO.cp} ${CO.city} (${CO.province}) · <a href="mailto:${CO.mail}">${CO.mail}</a></p>
<h2>Esta web no recoge datos</h2>
<p>La web no tiene formularios que envíen datos a un servidor ni bases de datos de clientes. El asistente de consulta funciona solo en tu navegador: al pulsar el botón, abre WhatsApp o tu programa de correo con el mensaje preparado, y eres tú quien decide enviarlo.</p>
<h2>Cuando nos escribes o llamas</h2>
<table>
<tr><th>Finalidad</th><td>Atender tu consulta y preparar un presupuesto.</td></tr>
<tr><th>Base jurídica</th><td>Aplicación de medidas precontractuales a petición tuya (art. 6.1.b RGPD).</td></tr>
<tr><th>Datos</th><td>Los que tú nos facilites: nombre, teléfono, email, localidad y descripción de la obra.</td></tr>
<tr><th>Conservación</th><td>Las consultas que no terminan en encargo se eliminan pasado un tiempo razonable ${pend('plazo a definir con el cliente')}. Si hay contrato, se conservan los plazos que marca la ley.</td></tr>
<tr><th>Destinatarios</th><td>No se ceden datos a terceros, salvo obligación legal. WhatsApp (Meta) y el proveedor de correo tratan los mensajes según sus propias políticas.</td></tr>
</table>
<h2>Tus derechos</h2>
<p>Puedes ejercer los derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad escribiendo a <a href="mailto:${CO.mail}">${CO.mail}</a>. Si crees que no hemos atendido bien tu solicitud, puedes reclamar ante la Agencia Española de Protección de Datos (<a href="https://www.aepd.es" target="_blank" rel="noopener">www.aepd.es</a>).</p>`);

const cookies = () => legal('cookies.html', 'Política de cookies', `
<h2>Qué usamos hoy</h2>
<table>
<tr><th>Nombre</th><th>Tipo</th><th>Finalidad</th><th>Duración</th></tr>
<tr><td>albor-consent-v1</td><td>Almacenamiento local (técnico)</td><td>Recordar tu elección sobre cookies</td><td>Hasta que lo borres</td></tr>
<tr><td>albor-theme</td><td>Almacenamiento local (preferencia)</td><td>Recordar si has activado el modo oscuro</td><td>Hasta que lo borres</td></tr>
</table>
<p>No usamos cookies de analítica ni de publicidad. Las tipografías se cargan desde Google Fonts ${pend('alojarlas en el propio servidor antes de publicar, para no enviar la IP a Google')}.</p>
<h2>Si activamos medición o publicidad</h2>
<p>Si en el futuro usamos Google Analytics o Google Ads, estas herramientas solo se cargarán si las aceptas en el banner, y esta política se actualizará antes de activarlas.</p>
<h2>Cambiar tu elección</h2>
<p><button class="btn btn--ghost" type="button" data-open-cookies>Configurar cookies</button></p>`);

/* ------------------------------------------------------------------ */
/* Guía de estilo (referencia interna)                                 */
/* ------------------------------------------------------------------ */
function guia() {
  const sw = [['Azul ALBOR', '#002050', 'Logo, titulares, botón principal'], ['Marino profundo', '#0A1730', 'Franjas, pie, secciones oscuras'], ['Verde oliva', '#7E9A34', 'Acentos, iconos, detalles'], ['Verde texto', '#55701F', 'Texto pequeño en verde (AA)'], ['Verde claro', '#BFD08A', 'Texto en verde sobre marino'], ['Gris logo', '#7A7A7A', '"2026", líneas'], ['Gris fondo', '#F3F4F7', 'Fondos de sección'], ['WhatsApp', '#1FA855', 'Solo botones de WhatsApp']];
  const body = `<section class="page-hero page-hero--plain"><div class="container"><div class="breadcrumb"><a href="index.html">Inicio</a> / Guía de estilo</div><span class="eyebrow">Referencia interna</span><h1>Guía de estilo</h1><p class="lead">Qué estilo y qué contenido tiene la web, según la documentación del proyecto. Página interna de la demo; no se publica en la web definitiva.</p></div></section>
<section class="section"><div class="container">
  <div class="section-head"><span class="eyebrow">Marca</span><h2>Logotipo</h2></div>
  <div class="split" style="align-items:stretch">
    <div style="background:#fff;border:1px solid var(--grey-200);border-radius:var(--radius);padding:2rem;display:grid;place-items:center"><img src="assets/logo/logo-albor-transparente.webp" width="577" height="463" alt="Logo sobre fondo claro" style="max-width:280px"></div>
    <div style="background:var(--navy-deep);border-radius:var(--radius);padding:2rem;display:grid;place-items:center"><img src="assets/logo/logo-albor-blanco.webp" width="577" height="463" alt="Logo sobre fondo oscuro" style="max-width:280px"></div>
  </div>
  <p class="dev-note" style="margin-top:1rem">El logo es un JPEG de 680 px. Para producción hay que pedir el vectorial (SVG, AI o PDF).</p>

  <div class="section-head" style="margin-top:4rem"><span class="eyebrow">Color</span><h2>Paleta</h2></div>
  <div class="swatches">${sw.map(([n, h, u]) => `<div class="swatch"><div class="swatch__color" style="background:${h}"></div><div class="swatch__info"><strong>${n}</strong>${h}<br><span style="color:var(--text-soft)">${u}</span></div></div>`).join('')}</div>

  <div class="section-head" style="margin-top:4rem"><span class="eyebrow">Tipografía</span><h2>Barlow Condensed + Barlow</h2></div>
  <h1 style="color:var(--heading)">Titular H1</h1><h2>Titular H2 de sección</h2><h3>Titular H3 de tarjeta</h3>
  <p class="lead">Texto destacado (lead): frases cortas y directas, de tú, sin presión comercial.</p>
  <p>Texto normal en Barlow. Los titulares van en mayúsculas y condensados, como en los carteles de la empresa.</p>

  <div class="section-head" style="margin-top:4rem"><span class="eyebrow">Componentes</span><h2>Botones</h2></div>
  <div class="btn-row"><a class="btn btn--primary" href="#">Principal</a><a class="btn btn--wa" href="#">${waIcon} WhatsApp</a><a class="btn btn--ghost" href="#">Secundario</a></div>

  <div class="section-head" style="margin-top:4rem"><span class="eyebrow">Contenido</span><h2>Reglas de la documentación</h2></div>
  <ul class="checklist">
    <li>${icon('check')}<span><strong>Derribos y demoliciones es el servicio estrella:</strong> primero en el menú, ocupa el hero, tiene la tarjeta grande y más fotos en carruseles.</span></li>
    <li>${icon('check')}<span><strong>Sin formularios que guarden datos (RGPD):</strong> solo WhatsApp, teléfono y email desde el dispositivo del cliente.</span></li>
    <li>${icon('check')}<span><strong>Una página por servicio:</strong> nada de scroll infinito. Mejor para el SEO y para crecer.</span></li>
    <li>${icon('check')}<span><strong>Cobertura:</strong> "Nuestra zona principal es Toledo y trabajamos en toda España, según encargo". No se presenta ninguna dirección como sede visitable. Nunca "cobertura nacional garantizada".</span></li>
    <li>${icon('check')}<span><strong>Sin cifras inventadas:</strong> no hay años de experiencia, número de obras ni testimonios hasta tener datos reales.</span></li>
    <li>${icon('check')}<span><strong>No se vende maquinaria</strong> ni stock: solo servicios.</span></li>
    <li>${icon('check')}<span><strong>Solo fotos reales.</strong> Las de los carteles (IA o banco de imágenes) y las que llevan rótulos de terceros no se publican.</span></li>
  </ul>
  <h3 style="margin-top:2rem">Carteles de referencia (material de redes, no se usan en la web)</h3>
  <div class="gallery">${media.img['carteles-promocionales'].map(m => `<figure class="gallery__item"><img src="assets/img/carteles-promocionales/thumbs/${m.file.replace('.webp', '-640.webp')}" width="${m.tw}" height="${m.th}" alt="Cartel ${m.file.replace('.webp', '').replace(/-/g, ' ')}" loading="lazy"></figure>`).join('')}</div>
</div></section>`;
  return layout({ file: 'guia-estilo.html', title: 'Guía de estilo · ALBOR 2026 (demo)', desc: 'Guía de estilo interna de la demo de ALBOR 2026.', body });
}

/* ------------------------------------------------------------------ */
/* 404, manifest, robots                                               */
/* ------------------------------------------------------------------ */
const notFound = () => layout({ file: '404.html', title: 'Página no encontrada · ALBOR 2026', desc: 'Página no encontrada.', body: `<section class="page-hero page-hero--plain"><div class="container"><span class="eyebrow">Error 404</span><h1>Esta página ya no está en pie</h1><p class="lead">Puede que el enlace sea antiguo. Vuelve al inicio o escríbenos.</p><div class="btn-row" style="margin-top:2rem"><a class="btn btn--light" href="index.html">Ir al inicio</a><a class="btn btn--wa" href="${wa('Hola, ')}" target="_blank" rel="noopener">${waIcon} WhatsApp</a></div></div></section>` });

/* ------------------------------------------------------------------ */
/* Escritura                                                           */
/* ------------------------------------------------------------------ */
const out = {
  'index.html': home(),
  ...Object.fromEntries(SERVICES.map(s => [s.slug + '.html', servicePage(s)])),
  'contacto.html': contacto(),
  'aviso-legal.html': avisoLegal(),
  'privacidad.html': privacidad(),
  'cookies.html': cookies(),
  'guia-estilo.html': guia(),
  '404.html': notFound(),
  'site.webmanifest': JSON.stringify({ name: 'ALBOR 2026', short_name: 'ALBOR', start_url: 'index.html', display: 'standalone', background_color: '#0a1730', theme_color: '#002050', icons: [{ src: 'assets/logo/favicon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'assets/logo/favicon-512.png', sizes: '512x512', type: 'image/png' }] }, null, 2),
  'robots.txt': DEMO ? 'User-agent: *\nDisallow: /\n' : 'User-agent: *\nAllow: /\n',
};
mkdirSync(OUT, { recursive: true });
for (const [f, c] of Object.entries(out)) writeFileSync(join(OUT, f), c);

// Comprobación: toda ruta local referenciada existe
const missing = new Set();
for (const [f, c] of Object.entries(out)) for (const m of c.matchAll(/(?:src|href|data-src|data-full|srcset)="([^"]+)"/g)) {
  for (let p of m[1].split(',').map(x => x.trim().split(' ')[0])) {
    p = p.split('#')[0].split('?')[0];
    if (!p || /^(https?:|mailto:|tel:|data:)/.test(p) || p.startsWith('#')) continue;
    try { statSync(join(WEB, decodeURIComponent(p))); } catch { missing.add(`${f} → ${p}`); }
  }
}
console.log(`Generadas ${Object.keys(out).length} páginas/archivos en ${OUT === WEB ? 'web/' : OUT}`);
console.log(missing.size ? 'FALTAN:\n' + [...missing].join('\n') : 'Todas las rutas locales existen.');
