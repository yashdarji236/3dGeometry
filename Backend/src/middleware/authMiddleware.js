const jwt = require('jsonwebtoken');
const { isDBConnected } = require('../bd_config/db');
const User = require('../model/User');

const JWT_SECRET = process.env.JWT_SECRET || 'geokit-studio-secret-2026';

// Shared in-memory user store for when local MongoDB is offline
const memoryUsers = new Map();

function getEffectiveTier(user) {
  if (!user || !user.subscription) return 'free';
  if (user.subscription.tier !== 'pro') return 'free';
  if (user.subscription.status === 'expired') return 'free';
  if (user.subscription.expiresAt && new Date(user.subscription.expiresAt) < new Date()) {
    return 'free';
  }
  return 'pro';
}

async function resolveUserFromToken(token) {
  const payload = jwt.verify(token, JWT_SECRET);
  if (isDBConnected()) {
    const user = await User.findById(payload.sub).lean();
    if (!user) return null;
    return { ...user, id: String(user._id) };
  }
  const mem = memoryUsers.get(payload.sub);
  return mem ? { ...mem } : null;
}

async function requireAuth(req, res, next) {
  try {
    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
    if (!token) return res.status(401).json({ error: 'Authentication required' });

    const user = await resolveUserFromToken(token);
    if (!user) return res.status(401).json({ error: 'Invalid or expired session' });

    req.user = user;
    req.effectiveTier = getEffectiveTier(user);
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid authentication token' });
  }
}

async function optionalAuth(req, res, next) {
  try {
    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
    if (token) {
      const user = await resolveUserFromToken(token);
      if (user) {
        req.user = user;
        req.effectiveTier = getEffectiveTier(user);
      }
    }
  } catch {
    // Continue as unauthenticated guest
  }
  if (!req.effectiveTier) req.effectiveTier = 'free';
  return next();
}

function requireProEntitlement(req, res, next) {
  if (req.effectiveTier !== 'pro') {
    return res.status(403).json({
      error: 'GeoKit Pro subscription required for this feature.',
      code: 'PRO_REQUIRED',
    });
  }
  return next();
}

module.exports = {
  JWT_SECRET,
  memoryUsers,
  getEffectiveTier,
  requireAuth,
  optionalAuth,
  requireProEntitlement,
};
