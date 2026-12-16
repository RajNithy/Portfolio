/* Upload (or remove) one image for a game: alert icons, alert card background, members bar background. */
const C = require('../lib/common');
const { kv, setJSON } = require('../lib/kv');
const SLOTS = ['icon_superchat', 'icon_member', 'icon_sub', 'icon_kill', 'icon_goal', 'cardbg', 'tickerbg'];
const TYPES = { 'image/png': 1, 'image/jpeg': 1, 'image/gif': 1, 'image/webp': 1 };
module.exports = async (req, res) => {
  try {
    const s = await C.sessionUser(req); if (!s) return C.json(res, 401, { error: 'login' });
    if (req.method !== 'POST') return C.json(res, 405, { error: 'POST only' });
    const b = req.body || {};
    if (!C.THEME_RE.test(String(b.g || '')) || !SLOTS.includes(b.s)) return C.json(res, 400, { error: 'bad game or slot' });
    const key = `img:${s.uid}:${b.g}:${b.s}`, d = s.user.display = s.user.display || {};
    d.img = d.img || {};
    if (b.remove) {
      await kv('DEL', key); if (d.img[b.g]) { delete d.img[b.g][b.s]; if (!Object.keys(d.img[b.g]).length) delete d.img[b.g]; }
    } else {
      const m = /^data:([a-z]+\/[a-z]+);base64,([A-Za-z0-9+/=]+)$/.exec(String(b.data || ''));
      if (!m || !TYPES[m[1]]) return C.json(res, 400, { error: 'Use a PNG, JPG, GIF or WEBP image.' });
      if (m[2].length > 700000) return C.json(res, 413, { error: 'Image is too big. Use a smaller picture (under about 500 KB).' });
      await kv('SET', key, JSON.stringify({ ct: m[1], b64: m[2] }));
      (d.img[b.g] = d.img[b.g] || {})[b.s] = Date.now();
    }
    await setJSON('user:' + s.uid, s.user); C.forget(s.user.overlayToken);
    C.json(res, 200, { ok: true, img: d.img });
  } catch (e) { C.json(res, 500, { error: e.message }); }
};
