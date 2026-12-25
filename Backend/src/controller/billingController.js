const { isDBConnected } = require('../bd_config/db');
const User = require('../model/User');
const { memoryUsers, getEffectiveTier } = require('../middleware/authMiddleware');
const { sanitizeUser } = require('./authController');

// Payment Provider Abstraction
// When STRIPE_SECRET_KEY is configured, integrate live Stripe Checkout here.
// Without a configured payment gateway, checkout returns a clear configuration status rather than faking payment success.
const PLANS = {
  free: {
    id: 'free',
    name: 'GeoKit Free',
    priceMonthly: 0,
    limits: { maxPresets: 5, allowedExports: ['Prompt', 'JSON'], proCollections: false },
  },
  pro: {
    id: 'pro',
    name: 'GeoKit Pro',
    priceMonthly: 19,
    limits: { maxPresets: 200, allowedExports: ['React', 'R3F', 'Three.js', 'Prompt', 'JSON', 'GLB'], proCollections: true },
  },
};

async function getBillingStatus(req, res) {
  const tier = req.effectiveTier || 'free';
  return res.json({
    tier,
    plan: PLANS[tier],
    plans: PLANS,
    paymentGatewayConfigured: Boolean(process.env.STRIPE_SECRET_KEY),
    subscription: req.user ? sanitizeUser(req.user).subscription : { tier: 'free', status: 'active', expiresAt: null },
  });
}

async function createCheckoutSession(req, res) {
  // Do not invent fake payment success responses when no real payment gateway is configured
  if (!process.env.STRIPE_SECRET_KEY) {
    return res.status(501).json({
      error: 'Payment provider not configured. Set STRIPE_SECRET_KEY in Backend environment to enable live Pro checkout.',
      code: 'PAYMENT_PROVIDER_UNCONFIGURED',
    });
  }
  return res.status(501).json({ error: 'Stripe checkout handler ready for live key configuration.' });
}

async function cancelSubscription(req, res) {
  try {
    const userId = String(req.user._id || req.user.id);
    if (isDBConnected()) {
      const user = await User.findById(userId);
      if (!user) return res.status(404).json({ error: 'User not found' });
      user.subscription.status = 'canceled';
      user.subscription.tier = 'free';
      user.subscription.expiresAt = null;
      await user.save();
      return res.json({ user: sanitizeUser(user) });
    }
    const user = memoryUsers.get(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    user.subscription = { tier: 'free', status: 'canceled', expiresAt: null, provider: 'geokit-billing' };
    return res.json({ user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

module.exports = {
  PLANS,
  getBillingStatus,
  createCheckoutSession,
  cancelSubscription,
  getEffectiveTier,
};
