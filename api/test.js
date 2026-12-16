const C = require('../lib/common');
const G = require('../lib/google');
const { getJSON, setJSON } = require('../lib/kv');
module.exports = async (req, res) => {
  try {
    const s = await C.sessionUser(req); if (!s) return C.json(res, 401, { error: 'login' });
    const b = req.body || {};
    if (req.method !== 'POST' || !C.TYPES.includes(b.type)) return C.json(res, 400, { error: 'bad type' });
    const st = (await getJSON('st:' + s.uid)) || G.freshState();
    const data = b.type === 'goal' ? { name: 'GOAL REACHED', message: '5 MEMBERS', count: 5 }
      : { test: true, name: String(b.name || 'SniperOP').slice(0, 60), amount: String(b.amount || '').slice(0, 20), message: String(b.message || '').slice(0, 120) };
    G.pushAlert(st, b.type, data); await setJSON('st:' + s.uid, st);
    C.json(res, 200, { ok: true, overlays: Date.now() - (st.lastPing || 0) < 30000 ? 1 : 0 });
  } catch (e) { C.json(res, 500, { error: e.message }); }
};
