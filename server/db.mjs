// Base de datos del panel: SOLO cuentas de administración y sus sesiones.
// No se guardan datos de clientes ni de visitantes de la web.
//
// Seguridad:
//  - Las contraseñas no se guardan: se guarda su huella con scrypt (sal aleatoria por cuenta),
//    que no se puede revertir. Se comparan en tiempo constante.
//  - Las sesiones se identifican con un token aleatorio de 256 bits; en la base solo queda su huella SHA-256,
//    así que una copia de la base no permite entrar.
//  - Tras 5 intentos fallidos la cuenta se bloquea 15 minutos.
import { DatabaseSync } from 'node:sqlite';
import { scryptSync, randomBytes, timingSafeEqual, createHash } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const DATA = process.env.ALBOR_DATA || join(ROOT, 'data');
mkdirSync(DATA, { recursive: true });

const db = new DatabaseSync(join(DATA, 'admin.db'));
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    name TEXT NOT NULL,
    pass TEXT NOT NULL,
    failed INTEGER NOT NULL DEFAULT 0,
    locked_until INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL,
    last_login INTEGER
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    admin_id INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
    csrf TEXT NOT NULL,
    expires INTEGER NOT NULL
  );
`);

const SCRYPT = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const KEYLEN = 64;
export const MIN_PASS = 12;
const MAX_FAILED = 5;
const LOCK_MS = 15 * 60 * 1000;
const SESSION_MS = 8 * 60 * 60 * 1000;

export function hashPassword(pass) {
  const salt = randomBytes(16);
  const hash = scryptSync(pass.normalize('NFKC'), salt, KEYLEN, SCRYPT);
  return `scrypt$${SCRYPT.N}$${SCRYPT.r}$${SCRYPT.p}$${salt.toString('base64')}$${hash.toString('base64')}`;
}
function checkPassword(pass, stored) {
  const [alg, N, r, p, salt, hash] = stored.split('$');
  if (alg !== 'scrypt') return false;
  const expected = Buffer.from(hash, 'base64');
  const got = scryptSync(pass.normalize('NFKC'), Buffer.from(salt, 'base64'), expected.length, { N: +N, r: +r, p: +p, maxmem: SCRYPT.maxmem });
  return timingSafeEqual(got, expected);
}
// Huella fija para comparar aunque el correo no exista (mismo tiempo de respuesta: no revela qué cuentas hay).
const DUMMY = hashPassword(randomBytes(16).toString('hex'));
const sha = (t) => createHash('sha256').update(t).digest('hex');
const publicAdmin = (a) => a && { id: a.id, email: a.email, name: a.name, createdAt: a.created_at, lastLogin: a.last_login };

export const validEmail = (e) => typeof e === 'string' && e.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
export function passwordProblem(p) {
  if (typeof p !== 'string' || p.length < MIN_PASS) return `La contraseña debe tener al menos ${MIN_PASS} caracteres.`;
  if (p.length > 200) return 'La contraseña es demasiado larga.';
  if (!/[a-zA-ZÀ-ÿ]/.test(p) || !/[0-9]/.test(p)) return 'La contraseña debe combinar letras y números.';
  return null;
}

export function countAdmins() { return db.prepare('SELECT COUNT(*) n FROM admins').get().n; }
export function listAdmins() { return db.prepare('SELECT * FROM admins ORDER BY created_at').all().map(publicAdmin); }

export function createAdmin({ email, name, password }) {
  if (!validEmail(email)) throw new Error('El correo no es válido.');
  const problem = passwordProblem(password); if (problem) throw new Error(problem);
  name = String(name || '').trim().slice(0, 80) || email.split('@')[0];
  try {
    const r = db.prepare('INSERT INTO admins (email, name, pass, created_at) VALUES (?, ?, ?, ?)').run(email.trim(), name, hashPassword(password), Date.now());
    return publicAdmin(db.prepare('SELECT * FROM admins WHERE id = ?').get(r.lastInsertRowid));
  } catch (e) {
    if (String(e.message).includes('UNIQUE')) throw new Error('Ya existe una cuenta con ese correo.');
    throw e;
  }
}
export function deleteAdmin(id) {
  if (countAdmins() <= 1) throw new Error('No se puede borrar la última cuenta de administración.');
  db.prepare('DELETE FROM admins WHERE id = ?').run(id);
}
export function deleteAdminByEmail(email) {
  const a = db.prepare('SELECT id FROM admins WHERE email = ?').get(email);
  if (!a) throw new Error('No existe ninguna cuenta con ese correo.');
  deleteAdmin(a.id);
}
export function setPassword(id, password) {
  const problem = passwordProblem(password); if (problem) throw new Error(problem);
  db.prepare('UPDATE admins SET pass = ?, failed = 0, locked_until = 0 WHERE id = ?').run(hashPassword(password), id);
  db.prepare('DELETE FROM sessions WHERE admin_id = ?').run(id); // cierra las sesiones abiertas con la clave anterior
}
export function setPasswordByEmail(email, password) {
  const a = db.prepare('SELECT id FROM admins WHERE email = ?').get(email);
  if (!a) throw new Error('No existe ninguna cuenta con ese correo.');
  setPassword(a.id, password);
}
export function verifyPassword(id, password) {
  const a = db.prepare('SELECT pass FROM admins WHERE id = ?').get(id);
  return !!a && checkPassword(String(password || ''), a.pass);
}

// Devuelve { ok, admin } o { ok:false, locked }.
export function login(email, password) {
  const a = validEmail(email) ? db.prepare('SELECT * FROM admins WHERE email = ?').get(email.trim()) : null;
  const now = Date.now();
  if (!a) { checkPassword(String(password || ''), DUMMY); return { ok: false }; }
  if (a.locked_until > now) return { ok: false, locked: true };
  if (!checkPassword(String(password || ''), a.pass)) {
    const failed = a.failed + 1;
    db.prepare('UPDATE admins SET failed = ?, locked_until = ? WHERE id = ?').run(failed >= MAX_FAILED ? 0 : failed, failed >= MAX_FAILED ? now + LOCK_MS : 0, a.id);
    return { ok: false, locked: failed >= MAX_FAILED };
  }
  db.prepare('UPDATE admins SET failed = 0, locked_until = 0, last_login = ? WHERE id = ?').run(now, a.id);
  return { ok: true, admin: publicAdmin(a) };
}

export function createSession(adminId) {
  const token = randomBytes(32).toString('base64url');
  const csrf = randomBytes(24).toString('base64url');
  db.prepare('DELETE FROM sessions WHERE expires < ?').run(Date.now());
  db.prepare('INSERT INTO sessions (token, admin_id, csrf, expires) VALUES (?, ?, ?, ?)').run(sha(token), adminId, csrf, Date.now() + SESSION_MS);
  return { token, csrf, maxAge: SESSION_MS / 1000 };
}
export function getSession(token) {
  if (!token || token.length > 100) return null;
  const s = db.prepare('SELECT s.csrf, s.expires, a.* FROM sessions s JOIN admins a ON a.id = s.admin_id WHERE s.token = ?').get(sha(token));
  if (!s || s.expires < Date.now()) return null;
  return { csrf: s.csrf, admin: publicAdmin(s) };
}
export function destroySession(token) { if (token) db.prepare('DELETE FROM sessions WHERE token = ?').run(sha(token)); }
