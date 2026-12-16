/* Voice settings: on/off, engine, speed, volume, read-comment, and the editable spoken lines per game. */
const C = require('../common');
const { setJSON } = require('../kv');
const DEFAULTS = { enabled: true, engine: 'auto', rate: 1, volume: 0.9, readComment: true, lines: {} };
module.exports = async (req, res) => {
  try {
    const s = await C.sessionUser(req); if (!s) return C.json(res, 401, { error: 'login' });
    if (req.method === 'GET') return C.json(res, 200, { ...DEFAULTS, ...(s.user.voice || {}) });
    if (req.method !== 'POST') return C.json(res, 405, { error: 'GET or POST only' });
    const b = req.body || {}, v = { ...DEFAULTS };
    v.enabled = b.enabled !== false;
    v.engine = ['auto', 'online', 'browser'].includes(b.engine) ? b.engine : 'auto';
    v.rate = Math.min(1.5, Math.max(0.6, Number(b.rate) || 1));
    v.volume = Math.min(1, Math.max(0, b.volume === undefined ? 0.9 : Number(b.volume)));
    v.readComment = b.readComment !== false;
    v.lines = {};
    for (const [theme, set] of Object.entries(b.lines || {}).slice(0, 30)) {
      if (!C.THEME_RE.test(theme) || typeof set !== 'object' || !set) continue;
      for (const [type, text] of Object.entries(set)) {
        const t = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 300);
        if (C.TYPES.includes(type) && t) (v.lines[theme] = v.lines[theme] || {})[type] = t;
      }
    }
    s.user.voice = v; await setJSON('user:' + s.uid, s.user); C.forget(s.user.overlayToken);
    C.json(res, 200, { ok: true, voice: v });
  } catch (e) { C.json(res, 500, { error: e.message }); }
};
