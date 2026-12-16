const C = require('../lib/common');
const { setJSON, kv } = require('../lib/kv');
module.exports = async (req, res) => {
  try {
    const s = await C.sessionUser(req); if (!s) return C.json(res, 401, { error: 'login' });
    if (req.method !== 'POST') return C.json(res, 405, { error: 'POST only' });
    const old = s.user.overlayToken, token = C.newToken();
    s.user.overlayToken = token;
    await setJSON('user:' + s.uid, s.user); await setJSON('tok:' + token, s.uid); await kv('DEL', 'tok:' + old); C.forget(old);
    C.json(res, 200, { overlayUrl: `${C.baseUrl(req)}/overlay/${token}` });
  } catch (e) { C.json(res, 500, { error: e.message }); }
};
