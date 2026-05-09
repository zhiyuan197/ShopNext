const jwt = require('jsonwebtoken');
const { fail } = require('../utils/response');

function authRequired(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json(fail('未登录，请先登录', 401));
  }
  try {
    const token = header.split(' ')[1];
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json(fail('登录已过期，请重新登录', 401));
  }
}

function adminRequired(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json(fail('无管理员权限', 403));
  }
  next();
}

module.exports = { authRequired, adminRequired };
