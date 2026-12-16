const C = require('../lib/common');
const G = require('../lib/google');
const { getJSON, kv } = require('../lib/kv');
module.exports = async (req, res) => {
  try {
    const s = await C.sessionUser(req); if (!s) return C.json(res, 401, { error: 'login' });
    const st = (await getJSON('st:' + s.uid)) || {};
    C.setCookie(res, req, 'sess', C.sign(s.uid), 180 * 24 * 3600); // stay logged in: renew on every visit
    C.json(res, 200, { name: s.user.name, email: s.user.email, picture: s.user.picture, theme: s.user.theme || 'bgmi',
      status: (st.notes ? G.statusText(st) : '') || 'Open your overlay link in OBS to start.', overlayOpen: !!st.lastPing && Date.now() - st.lastPing < 30000,
      overlayUrl: `${C.baseUrl(req)}/overlay/${s.user.overlayToken}` });
  } catch (e) { C.json(res, 500, { error: e.message }); }
};
