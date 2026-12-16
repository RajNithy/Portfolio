/* The overlay calls this every ~8 s. It runs the YouTube checks that are due, then returns new alerts. */
const C = require('../lib/common');
const G = require('../lib/google');
const { kv, getJSON, setJSON } = require('../lib/kv');
module.exports = async (req, res) => {
  try {
    const q = req.query || {};
    const since = parseInt(q.since == null ? '-1' : q.since, 10), mv = String(q.mv || '');
    const ctx = await C.lookup(String(q.t || ''));
    if (!ctx) return C.json(res, 404, { error: 'Invalid overlay link' });
    const { uid, user } = ctx, now = Date.now();
    const st = (await getJSON('st:' + uid)) || G.freshState();
    let dirty = false;
    if (now - (st.lastPing || 0) > 20000) { st.lastPing = now; dirty = true; }
    const due = !st.dead && (now >= st.nextChat || now >= st.nextSub || now >= st.nextMem || now >= (st.nextSc || 0));
    if (due && (await kv('SET', 'lock:' + uid, '1', 'NX', 'EX', '6')) === 'OK') {
      try { await G.work(uid, user, st); } catch (e) { st.notes = st.notes || {}; st.notes.live = 'Error: ' + e.message; }
      dirty = true;
    }
    if (dirty) await setJSON('st:' + uid, st);
    const out = { seq: st.seq, alerts: since >= 0 ? st.queue.filter(a => a.id > since) : [], status: G.statusText(st), theme: user.theme || 'bgmi', voice: user.voice || null, display: user.display || null, recent: st.recent || {} };
    if ((st.memV || '0') !== mv) { const m = (await getJSON('mem:' + uid)) || { names: [], count: 0, target: 5 }; out.members = { ...m, v: m.v || '0' }; }
    C.json(res, 200, out);
  } catch (e) { C.json(res, 500, { error: e.message }); }
};
