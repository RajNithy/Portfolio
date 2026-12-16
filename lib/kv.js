/* Tiny Redis client over Upstash REST. Falls back to in-memory (local tests only). */
const URL_ = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '';
const TOK = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';
const mem = new Map();

function memCmd(a) {
  const c = String(a[0]).toUpperCase(), k = a[1], now = Date.now();
  const e = mem.get(k); if (e && e.exp && e.exp < now) mem.delete(k);
  if (c === 'GET') return mem.has(k) ? mem.get(k).v : null;
  if (c === 'DEL') { return mem.delete(k) ? 1 : 0; }
  if (c === 'SET') {
    let ex = 0, nx = false;
    for (let i = 3; i < a.length; i++) { const o = String(a[i]).toUpperCase(); if (o === 'EX') ex = +a[++i]; else if (o === 'NX') nx = true; }
    if (nx && mem.has(k)) return null;
    mem.set(k, { v: String(a[2]), exp: ex ? now + ex * 1000 : 0 }); return 'OK';
  }
  throw new Error('unsupported command ' + c);
}

async function kv(...args) {
  if (!URL_) return memCmd(args);
  const r = await fetch(URL_, { method: 'POST', headers: { Authorization: 'Bearer ' + TOK, 'Content-Type': 'application/json' }, body: JSON.stringify(args.map(String)) });
  const j = await r.json();
  if (j.error) throw new Error('Redis: ' + j.error);
  return j.result;
}
async function getJSON(key) { const v = await kv('GET', key); if (v == null) return null; try { return JSON.parse(v); } catch (e) { return null; } }
async function setJSON(key, val, ex) { return ex ? kv('SET', key, JSON.stringify(val), 'EX', ex) : kv('SET', key, JSON.stringify(val)); }

module.exports = { kv, getJSON, setJSON, usingMemory: () => !URL_ };
