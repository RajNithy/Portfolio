const C = require('../lib/common');
const { getJSON, setJSON, kv } = require('../lib/kv');
module.exports = async (req, res) => {
  try {
    const q = req.query || {};
    const expected = C.unsign(C.cookies(req).st);
    if (!q.code || !expected || q.state !== expected) { res.statusCode = 400; return res.end('Login failed (state mismatch). Go back to the home page and try again.'); }
    const tr = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ code: q.code, client_id: process.env.GOOGLE_CLIENT_ID, client_secret: process.env.GOOGLE_CLIENT_SECRET, redirect_uri: C.baseUrl(req) + '/api/callback', grant_type: 'authorization_code' })
    });
    const t = await tr.json(); if (!tr.ok) throw new Error(t.error_description || t.error);
    const pr = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: 'Bearer ' + t.access_token } });
    const p = await pr.json(); if (!p.sub) throw new Error('Could not read your Google profile');
    const old = await getJSON('user:' + p.sub);
    if (!t.refresh_token && !(old && old.rt)) { res.statusCode = 400; return res.end('Google did not give offline access. Remove this app at myaccount.google.com/permissions and log in again.'); }
    const token = (old && old.overlayToken) || C.newToken();
    const user = { id: p.sub, email: p.email, name: p.name || p.email, picture: p.picture || '', rt: t.refresh_token ? C.encrypt(t.refresh_token) : old.rt, overlayToken: token, theme: (old && old.theme) || 'bgmi' };
    await setJSON('user:' + p.sub, user);
    await setJSON('tok:' + token, p.sub);
    await kv('DEL', 'st:' + p.sub); // fresh state after (re)login
    C.setCookie(res, req, 'sess', C.sign(p.sub), 180 * 24 * 3600);
    C.setCookie(res, req, 'st', '', 0);
    C.redirect(res, '/dashboard');
  } catch (e) { console.error(e); res.statusCode = 500; res.end('Login error: ' + e.message); }
};
