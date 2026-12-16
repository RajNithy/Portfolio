/* On-screen text and colours per game. (Images are handled by api/upload.js.) */
const C = require('../common');
const { setJSON } = require('../kv');
const TEXT_KEYS = ['tag.superchat', 'tag.member', 'tag.sub', 'tag.kill', 'tag.goal', 'h1.dinner', 'h2.dinner', 'h1.zone', 'h2.zone',
  'ticker.label', 'ticker.empty', 'kill.text', 'recent.sc', 'recent.sub'];
const COLOR_KEYS = ['primary', 'secondary', 'accent'];
module.exports = async (req, res) => {
  try {
    const s = await C.sessionUser(req); if (!s) return C.json(res, 401, { error: 'login' });
    const cur = s.user.display || {};
    if (req.method === 'GET') return C.json(res, 200, { text: cur.text || {}, color: cur.color || {}, img: cur.img || {}, textKeys: TEXT_KEYS, colorKeys: COLOR_KEYS });
    if (req.method !== 'POST') return C.json(res, 405, { error: 'GET or POST only' });
    const b = req.body || {}, d = { text: {}, color: {}, img: cur.img || {} };
    for (const [theme, set] of Object.entries(b.text || {}).slice(0, 30)) {
      if (!C.THEME_RE.test(theme) || !set || typeof set !== 'object') continue;
      for (const k of TEXT_KEYS) { const t = String(set[k] == null ? '' : set[k]).replace(/\s+/g, ' ').trim().slice(0, 60); if (t) (d.text[theme] = d.text[theme] || {})[k] = t; }
    }
    for (const [theme, set] of Object.entries(b.color || {}).slice(0, 30)) {
      if (!C.THEME_RE.test(theme) || !set || typeof set !== 'object') continue;
      for (const k of COLOR_KEYS) { const c = String(set[k] || ''); if (/^#[0-9a-fA-F]{6}$/.test(c)) (d.color[theme] = d.color[theme] || {})[k] = c.toLowerCase(); }
    }
    s.user.display = d; await setJSON('user:' + s.uid, s.user); C.forget(s.user.overlayToken);
    C.json(res, 200, { ok: true });
  } catch (e) { C.json(res, 500, { error: e.message }); }
};
