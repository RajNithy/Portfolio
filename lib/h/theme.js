const C = require('../common');
const { setJSON } = require('../kv');
module.exports = async (req, res) => {
  try {
    const s = await C.sessionUser(req); if (!s) return C.json(res, 401, { error: 'login' });
    const id = String((req.body || {}).theme || '');
    if (req.method !== 'POST' || !C.THEME_RE.test(id)) return C.json(res, 400, { error: 'bad theme' });
    s.user.theme = id; await setJSON('user:' + s.uid, s.user); C.forget(s.user.overlayToken);
    C.json(res, 200, { ok: true, theme: id });
  } catch (e) { C.json(res, 500, { error: e.message }); }
};
