const C = require('../lib/common');
const { kv } = require('../lib/kv');
module.exports = async (req, res) => {
  try {
    const s = await C.sessionUser(req); if (!s) return C.json(res, 401, { error: 'login' });
    if (req.method !== 'POST') return C.json(res, 405, { error: 'POST only' });
    try { await fetch('https://oauth2.googleapis.com/revoke?token=' + encodeURIComponent(C.decrypt(s.user.rt)), { method: 'POST' }); } catch (e) { /* best effort */ }
    for (const k of ['user:', 'st:', 'mem:']) await kv('DEL', k + s.uid);
    for (const [g, set] of Object.entries((s.user.display && s.user.display.img) || {})) for (const slot of Object.keys(set)) await kv('DEL', `img:${s.uid}:${g}:${slot}`);
    await kv('DEL', 'tok:' + s.user.overlayToken); C.forget(s.user.overlayToken);
    C.setCookie(res, req, 'sess', '', 0);
    C.json(res, 200, { ok: true });
  } catch (e) { C.json(res, 500, { error: e.message }); }
};
