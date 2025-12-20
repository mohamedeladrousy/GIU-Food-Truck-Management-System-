const { getUser } = require('../utils/session');

function requireRole(...allowedRoles) {
  return async (req, res, next) => {
    try {
      const user = await getUser(req);
      
      if (!user) {
        return res.status(401).json({ error: 'Unauthorized: User not found' });
      }

      if (!allowedRoles.includes(user.role)) {
        return res.status(403).json({ 
          error: `Forbidden: This endpoint requires one of the following roles: ${allowedRoles.join(', ')}` 
        });
      }

      req.user = user;
      next();
    } catch (error) {
      console.error('Role authorization error:', error.message);
      return res.status(500).json({ error: 'Internal server error during authorization' });
    }
  };
}

module.exports = { requireRole };
