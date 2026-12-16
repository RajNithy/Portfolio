/* Serves an uploaded image to the overlay. The overlay link token is the key, so no login is needed. */
const C = require('../lib/common');
const { getJSON } = require('../lib/kv');
const SLOTS = ['icon_superchat', 'icon_member', 'icon_sub', 'icon_kill', 'icon_goal', 'cardbg', 'tickerbg'];
module.exports = async (req, res) => {
  try {
    const q = req.query || {};
    const ctx = await C.lookup(String(q.t || ''));
    if (!ctx || !C.THEME_RE.test(String(q.g || '')) || !SLOTS.includes(q.s)) { res.statusCode = 404; return res.end('not found'); }
    const o = await getJSON(`img:${ctx.uid}:${q.g}:${q.s}`);
    if (!o) { res.statusCode = 404; return res.end('not found'); }
    res.statusCode = 200; res.setHeader('Content-Type', o.ct); res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.end(Buffer.from(o.b64, 'base64'));
  } catch (e) { res.statusCode = 500; res.end('error'); }
};
