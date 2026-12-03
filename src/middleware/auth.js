const db = require('../db');
const { verifyToken } = require('../utils/auth');

function extractBearerToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return null;
  }
  return header.slice(7).trim() || null;
}

function requireAuth(req, res, next) {
  const token = extractBearerToken(req);
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. Provide Authorization: Bearer <token> header.',
    });
  }

  const payload = verifyToken(token);
  if (!payload || !payload.sub) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token',
    });
  }

  const user = db
    .prepare('SELECT id, name, email, role, createdAt FROM users WHERE id = ?')
    .get(payload.sub);

  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'User no longer exists',
    });
  }

  req.user = user;
  return next();
}

function optionalAuth(req, res, next) {
  const token = extractBearerToken(req);
  if (token) {
    const payload = verifyToken(token);
    if (payload && payload.sub) {
      const user = db
        .prepare('SELECT id, name, email, role, createdAt FROM users WHERE id = ?')
        .get(payload.sub);
      if (user) {
        req.user = user;
      }
    }
  }
  return next();
}

module.exports = {
  requireAuth,
  optionalAuth,
};
