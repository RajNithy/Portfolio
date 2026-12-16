/* One function for all small settings calls (Vercel Hobby allows only 12 functions). vercel.json rewrites /api/theme etc. here. */
const C = require('../lib/common');
const H = { theme: require('../lib/h/theme'), voice: require('../lib/h/voice'), display: require('../lib/h/display'), members: require('../lib/h/members') };
module.exports = (req, res) => {
  const h = H[String((req.query && req.query.k) || '')];
  if (!h) return C.json(res, 404, { error: 'unknown setting' });
  return h(req, res);
};
