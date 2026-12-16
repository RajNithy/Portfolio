/* Members list editor: see every member shown on the bar, rename or remove any, and add old members by hand. */
const C = require('../common');
const G = require('../google');
const { getJSON, setJSON } = require('../kv');
const clean = n => String(n == null ? '' : n).replace(/\s+/g, ' ').trim().slice(0, 60);
async function rows(uid, user) {
  const m = (await getJSON('mem:' + uid)) || { names: [] }, api = m.api || [], hidden = user.hidden || [], rename = user.rename || {}, out = [];
  for (const n of api) if (!hidden.includes(n)) out.push({ orig: n, name: rename[n] || n });
  for (const n of user.manual || []) if (!out.some(r => r.name === n)) out.push({ orig: null, name: n });
  return out;
}
module.exports = async (req, res) => {
  try {
    const s = await C.sessionUser(req); if (!s) return C.json(res, 401, { error: 'login' });
    if (req.method === 'GET') return C.json(res, 200, { rows: await rows(s.uid, s.user), names: s.user.manual || [] });
    if (req.method !== 'POST') return C.json(res, 405, { error: 'GET or POST only' });
    const b = req.body || {}, m = (await getJSON('mem:' + s.uid)) || { names: [] }, api = m.api || [];
    if (Array.isArray(b.rows)) {
      const kept = new Set(), rename = {}, manual = [];
      for (const r of b.rows.slice(0, 1000)) {
        const name = clean(r && r.name); if (!name) continue;
        if (r.orig && api.includes(r.orig)) { kept.add(r.orig); if (name !== r.orig) rename[r.orig] = name; }
        else if (!manual.includes(name)) manual.push(name);
      }
      s.user.hidden = api.filter(n => !kept.has(n)); s.user.rename = rename; s.user.manual = manual;
    } else { /* simple form: a list of names to add */
      const raw = Array.isArray(b.names) ? b.names : String(b.names || '').split(/\r?\n|,/), names = [];
      for (const n of raw) { const t = clean(n); if (t && !names.includes(t)) names.push(t); if (names.length >= 500) break; }
      s.user.manual = names;
    }
    await setJSON('user:' + s.uid, s.user); C.forget(s.user.overlayToken);
    const st = (await getJSON('st:' + s.uid)) || G.freshState();
    await G.saveMembers(s.uid, st, api, false, s.user);
    await setJSON('st:' + s.uid, st);
    C.json(res, 200, { ok: true, count: G.finalNames(api, s.user).length, rows: await rows(s.uid, s.user) });
  } catch (e) { C.json(res, 500, { error: e.message }); }
};
