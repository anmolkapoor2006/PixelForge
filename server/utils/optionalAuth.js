const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'pixelforge_super_secret_key';

const optionalAuth = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');

  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
    } catch (error) {
      // Ignore errors for optional auth
    }
  }
  next();
};

module.exports = optionalAuth;
