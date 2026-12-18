import User from '../models/User.js';
import { verifyAccessToken } from '../utils/jwt.js';

export const authenticate = async (req, res, next) => {
  const authorization = req.get('authorization') || '';
  const match = authorization.match(/^Bearer ([^\s]+)$/i);
  if (!match) {
    return res.status(401).json({ error: 'Authentication token is required' });
  }

  let payload;
  try {
    payload = verifyAccessToken(match[1]);
  } catch (error) {
    const message =
      error.name === 'TokenExpiredError'
        ? 'Authentication token has expired'
        : error.name === 'JsonWebTokenError'
          ? 'Authentication token is invalid'
          : null;
    if (message) return res.status(401).json({ error: message });
    return next(error);
  }

  try {
    const user = await User.findById(payload.sub).select('_id role isActive');
    if (!user || user.isActive !== true) {
      return res.status(401).json({ error: 'Authentication is no longer valid' });
    }

    req.auth = { userId: String(user._id), role: user.role };
    return next();
  } catch (error) {
    return next(error);
  }
};

export const authorizeRoles = (...roles) => (req, res, next) => {
  if (!req.auth || !roles.includes(req.auth.role)) {
    return res.status(403).json({ error: 'You are not authorized to access this resource' });
  }
  return next();
};
