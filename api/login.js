const C = require('../lib/common');
const SCOPES = 'openid email profile https://www.googleapis.com/auth/youtube.readonly https://www.googleapis.com/auth/youtube.channel-memberships.creator';
module.exports = async (req, res) => {
  try {
    if (!process.env.GOOGLE_CLIENT_ID) return C.json(res, 500, { error: 'GOOGLE_CLIENT_ID is not set in Vercel environment variables' });
    const state = C.newToken();
    C.setCookie(res, req, 'st', C.sign(state), 600);
    C.redirect(res, 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID, redirect_uri: C.baseUrl(req) + '/api/callback', response_type: 'code',
      scope: SCOPES, access_type: 'offline', prompt: 'consent', state, include_granted_scopes: 'true'
    }));
  } catch (e) { C.json(res, 500, { error: e.message }); }
};
