const adminMiddleware = (req, res, next) => {
  if (!req.user || req.user.role !== 'ADMIN') {
    return res.status(403).json({
      message: 'Admin access forbidden'
    });
  }

  next();
};

module.exports = adminMiddleware;