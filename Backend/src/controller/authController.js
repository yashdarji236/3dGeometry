const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { isDBConnected } = require('../bd_config/db');
const User = require('../model/User');
const { JWT_SECRET, memoryUsers, getEffectiveTier } = require('../middleware/authMiddleware');

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, stored) {
  const [salt, key] = (stored || '').split(':');
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function signToken(userId) {
  return jwt.sign({ sub: String(userId) }, JWT_SECRET, { expiresIn: '7d' });
}

function sanitizeUser(u) {
  return {
    id: String(u._id || u.id),
    name: u.name,
    email: u.email,
    subscription: {
      tier: getEffectiveTier(u),
      status: u.subscription?.status || 'active',
      expiresAt: u.subscription?.expiresAt || null,
      provider: u.subscription?.provider || 'geokit-billing',
    },
    favorites: u.favorites || [],
    createdAt: u.createdAt,
  };
}

async function register(req, res) {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password || password.length < 6) {
      return res.status(400).json({ error: 'Name, valid email, and password (min 6 chars) are required.' });
    }
    const cleanEmail = email.trim().toLowerCase();
    const passwordHash = hashPassword(password);

    if (isDBConnected()) {
      const existing = await User.findOne({ email: cleanEmail });
      if (existing) return res.status(409).json({ error: 'An account with this email already exists.' });

      const user = await User.create({
        name: name.trim(),
        email: cleanEmail,
        passwordHash,
        subscription: { tier: 'free', status: 'active', expiresAt: null },
        favorites: [],
      });
      const token = signToken(user._id);
      return res.status(201).json({ token, user: sanitizeUser(user) });
    }

    for (const u of memoryUsers.values()) {
      if (u.email === cleanEmail) return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    const id = `u-${Date.now()}`;
    const user = {
      id,
      name: name.trim(),
      email: cleanEmail,
      passwordHash,
      subscription: { tier: 'free', status: 'active', expiresAt: null, provider: 'geokit-billing' },
      favorites: [],
      createdAt: new Date().toISOString(),
    };
    memoryUsers.set(id, user);
    const token = signToken(id);
    return res.status(201).json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const cleanEmail = email.trim().toLowerCase();

    let user = null;
    if (isDBConnected()) {
      user = await User.findOne({ email: cleanEmail }).lean();
    } else {
      for (const u of memoryUsers.values()) {
        if (u.email === cleanEmail) {
          user = u;
          break;
        }
      }
    }

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = signToken(user._id || user.id);
    return res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

async function getMe(req, res) {
  return res.json({ user: sanitizeUser(req.user) });
}

async function toggleFavoriteComponent(req, res) {
  try {
    const { slug } = req.params;
    const userId = String(req.user._id || req.user.id);

    if (isDBConnected()) {
      const user = await User.findById(userId);
      if (!user) return res.status(404).json({ error: 'User not found' });
      const idx = user.favorites.indexOf(slug);
      if (idx >= 0) user.favorites.splice(idx, 1);
      else user.favorites.push(slug);
      await user.save();
      return res.json({ favorites: user.favorites });
    }

    const user = memoryUsers.get(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    const idx = user.favorites.indexOf(slug);
    if (idx >= 0) user.favorites.splice(idx, 1);
    else user.favorites.push(slug);
    return res.json({ favorites: user.favorites });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

module.exports = {
  register,
  login,
  getMe,
  toggleFavoriteComponent,
  sanitizeUser,
};
