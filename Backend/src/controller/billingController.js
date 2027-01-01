const DodoPayments = require('dodopayments');
const { isDBConnected } = require('../bd_config/db');
const User = require('../model/User');
const PLANS = {
  free: {
    id: 'free',
    name: 'Tilzo Labs Free',
    priceMonthly: 0,
    limits: { maxPresets: 5, allowedExports: ['Prompt', 'JSON', 'Sample HTML'] },
  },
  pro: {
    id: 'pro',
    name: 'Tilzo Labs Pro',
    priceLifetime: 5,
    limits: { maxPresets: 200, allowedExports: ['Prompt', 'JSON', 'HTML', 'React', 'Next.js'] },
  },
};
function ready() {
  const env = process.env;
  return Boolean(
    isDBConnected() &&
    env.APP_URL &&
    env.DODO_PAYMENTS_API_KEY &&
    env.DODO_PAYMENTS_WEBHOOK_KEY &&
    env.DODO_LIFETIME_PRODUCT_ID &&
    ['test_mode', 'live_mode'].includes(env.DODO_PAYMENTS_ENVIRONMENT),
  );
}

const client = () =>
  new DodoPayments({
    bearerToken: process.env.DODO_PAYMENTS_API_KEY,
    webhookKey: process.env.DODO_PAYMENTS_WEBHOOK_KEY,
    environment: process.env.DODO_PAYMENTS_ENVIRONMENT,
    timeout: 10000,
    maxRetries: 0,
  });

function getBillingStatus(req, res) {
  const tier = req.effectiveTier || 'free';
  res.json({ tier, plan: PLANS[tier], plans: PLANS, paymentGatewayConfigured: ready(), provider: 'dodo' });
}

async function createCheckoutSession(req, res) {
  if (req.effectiveTier === 'pro') return res.status(409).json({ error: 'Pro access is already active.' });
  if (!ready()) return res.status(503).json({ error: 'Dodo Payments checkout is unavailable.' });
  try {
    const api = client();
    const product = process.env.DODO_LIFETIME_PRODUCT_ID;
    const { price } = await api.products.retrieve(product);
    if (
      price.type !== 'one_time_price' ||
      price.currency !== 'USD' ||
      price.price !== PLANS.pro.priceLifetime * 100 ||
      price.pay_what_you_want ||
      price.discount ||
      price.discount_bps ||
      price.purchasing_power_parity
    )
      return res.status(503).json({ error: 'The $5 lifetime product is unavailable.' });

    const fallbackAppUrl =
      process.env.NODE_ENV === 'production' ? 'https://3d-geometry-delta.vercel.app' : 'http://localhost:5173';
    const origin = new URL(process.env.APP_URL || fallbackAppUrl).origin;
    const session = await api.checkoutSessions.create({
      product_cart: [{ product_id: product, quantity: 1 }],
      customer: { email: req.user.email, name: req.user.name },
      billing_currency: 'USD',
      feature_flags: {
        allow_discount_code: false,
        allow_currency_selection: false,
        allow_customer_editing_email: false,
      },
      return_url: origin + '/?billing=return',
      cancel_url: origin + '/?billing=cancel',
    });
    if (!session.session_id || !session.checkout_url || new URL(session.checkout_url).protocol !== 'https:')
      throw new Error('Invalid checkout response');
    await User.saveCheckout(session.session_id, req.user._id, product);
    return res.json({ url: session.checkout_url });
  } catch {
    return res.status(502).json({ error: 'Could not open Dodo Payments. Please try again.' });
  }
}

async function webhook(req, res) {
  if (!ready()) return res.sendStatus(503);
  const api = client();
  let event;
  try {
    if (!req.headers || !Buffer.isBuffer(req.body)) return res.sendStatus(400);
    event = api.webhooks.unwrap(req.body.toString('utf8'), { headers: req.headers });
  } catch {
    return res.sendStatus(400);
  }
  const id = event?.data?.payment_id;
  if (!id) return res.sendStatus(200);
  try {
    if (
      event.type === 'dispute.opened' ||
      event.type === 'dispute.lost' ||
      (event.type === 'refund.succeeded' && event.data.is_partial === false)
    ) {
      await User.revoke(id);
    } else if (event.type === 'payment.succeeded' || event.type === 'refund.succeeded') {
      // Recheck the provider even on replay, including cumulative partial refunds.
      const payment = await api.payments.retrieve(id);
      const item = payment.product_cart?.[0];
      if (payment.refund_status === 'full' || payment.disputes?.length) {
        await User.revoke(id);
      } else if (
        event.type === 'payment.succeeded' &&
        payment.payment_id === id &&
        payment.status === 'succeeded' &&
        payment.checkout_session_id &&
        payment.product_cart?.length === 1 &&
        item?.quantity === 1 &&
        item.product_id === process.env.DODO_LIFETIME_PRODUCT_ID &&
        payment.currency === 'USD' &&
        [payment.total_amount, payment.total_amount - (payment.tax || 0)].includes(
          PLANS.pro.priceLifetime * 100,
        )
      ) {
        await User.recordOrder(id, payment.checkout_session_id, item.product_id);
      }
    }
    return res.sendStatus(200);
  } catch {
    return res.sendStatus(503);
  }
}
module.exports = { PLANS, getBillingStatus, createCheckoutSession, webhook };
