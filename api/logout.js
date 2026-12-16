const C = require('../lib/common');
module.exports = async (req, res) => { C.setCookie(res, req, 'sess', '', 0); C.redirect(res, '/'); };
