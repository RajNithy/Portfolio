const crypto = require('crypto');
const { kv, getJSON } = require('./kv');

const SECRET = process.env.SESSION_SECRET || '';
const need = () => { if (!SECRET) throw new Error('SESSION_SECRET is not set in Vercel environment variables'); };
const key32 = () => crypto.createHash('sha256').update(SECRET).digest();

function baseUrl(req) {
  if (process.env.BASE_URL) return process.env.BASE_URL.replace(/\/$/, '');
  const h = req.headers['x-forwarded-host'] || req.headers.host || 'localhost:3000';
  const p = req.headers['x-forwarded-proto'] || (/^localhost|^127\./.test(h) ? 'http' : 'https');
  return `${p}://${h}`;
}
function cookies(req) {
  const o = {};
  (req.headers.cookie || '').split(';').forEach(c => { const i = c.indexOf('='); if (i > 0) o[c.slice(0, i).trim()] = decodeURIComponent(c.slice(i + 1).trim()); });
  return o;
}
function sign(v) { need(); return v + '.' + crypto.createHmac('sha256', SECRET).update(v).digest('base64url'); }
function unsign(s) {
  if (!s) return null; need();
  const i = s.lastIndexOf('.'); if (i < 1) return null;
  const v = s.slice(0, i), good = sign(v);
  const a = Buffer.from(good), b = Buffer.from(s);
  return a.length === b.length && crypto.timingSafeEqual(a, b) ? v : null;
}
function setCookie(res, req, name, val, maxAge) {
  const secure = baseUrl(req).startsWith('https') ? '; Secure' : '';
  const c = `${name}=${encodeURIComponent(val)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
  const prev = res.getHeader('Set-Cookie');
  res.setHeader('Set-Cookie', prev ? [].concat(prev, c) : c);
}
function json(res, code, obj) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(obj));
}
function redirect(res, url) { res.statusCode = 302; res.setHeader('Location', url); res.setHeader('Cache-Control', 'no-store'); res.end(); }

/* refresh tokens are stored encrypted (AES-256-GCM, key from SESSION_SECRET) */
function encrypt(text) {
  need(); const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', key32(), iv);
  const enc = Buffer.concat([c.update(text, 'utf8'), c.final()]);
  return [iv, c.getAuthTag(), enc].map(b => b.toString('base64url')).join('.');
}
function decrypt(s) {
  need(); const [iv, tag, enc] = s.split('.').map(x => Buffer.from(x, 'base64url'));
  const d = crypto.createDecipheriv('aes-256-gcm', key32(), iv); d.setAuthTag(tag);
  return Buffer.concat([d.update(enc), d.final()]).toString('utf8');
}
const hash = str => { let h = 5381; for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
const newToken = () => crypto.randomBytes(18).toString('base64url');

async function sessionUser(req) {
  const uid = unsign(cookies(req).sess);
  if (!uid) return null;
  const user = await getJSON('user:' + uid);
  return user ? { uid, user } : null;
}

/* overlay token -> user, cached for 10 s inside a warm function instance to save Redis calls */
const cache = new Map();
async function lookup(token) {
  const c = cache.get(token);
  if (c && c.exp > Date.now()) return c.v;
  const uid = await getJSON('tok:' + token); if (!uid) return null;
  const user = await getJSON('user:' + uid); if (!user) return null;
  const v = { uid, user }; cache.set(token, { v, exp: Date.now() + 10000 });
  if (cache.size > 500) cache.clear();
  return v;
}
const forget = token => cache.delete(token);

const THEME_RE = /^[a-z0-9_-]{1,24}$/;
const TYPES = ['superchat', 'member', 'sub', 'kill', 'dinner', 'zone', 'goal'];

module.exports = { baseUrl, cookies, sign, unsign, setCookie, json, redirect, encrypt, decrypt, hash, newToken, sessionUser, lookup, forget, THEME_RE, TYPES, kv };
