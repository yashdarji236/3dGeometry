const { createHash, randomBytes } = require('node:crypto');
const { query } = require('../bd_config/db');
const { signToken } = require('./authController');

const digest = (value) => createHash('sha256').update(value).digest('base64url');
const valid = (value) => typeof value === 'string' && /^[A-Za-z0-9_-]{43}$/.test(value);

// The fragment holds a one-use ticket. Only the initiating tab has its verifier.
function finish(res, result) {
  const fallbackAppUrl =
    process.env.NODE_ENV === 'production' ? 'https://3d-geometry-delta.vercel.app' : 'http://localhost:5173';
  const target = new URL(process.env.APP_URL || fallbackAppUrl);
  target.hash = 'google=' + encodeURIComponent(result);
  return res.redirect(303, target.href);
}

async function issue(res, userId, challenge) {
  const ticket = randomBytes(32).toString('base64url');
  await query('DELETE FROM tilzo_tickets WHERE expiresAt<=?', [Date.now()]);
  await query('INSERT INTO tilzo_tickets (digest,challenge,userId,expiresAt) VALUES (?,?,?,?)', [
    digest(ticket),
    challenge,
    userId,
    Date.now() + 90000,
  ]);
  return finish(res, ticket);
}

async function exchange(req, res) {
  res.set('Cache-Control', 'no-store');
  const { ticket, verifier } = req.body || {};
  if (!valid(ticket) || !valid(verifier)) return res.status(400).json({ error: 'Invalid Google sign-in.' });
  try {
    const [match] = await query(
      'DELETE FROM tilzo_tickets WHERE digest=? AND challenge=? AND expiresAt>? RETURNING userId',
      [digest(ticket), digest(verifier), Date.now()],
    );
    if (!match) return res.status(401).json({ error: 'Sign-in expired. Please try again.' });
    return res.json({ token: signToken(match.userId) });
  } catch {
    return res.status(503).json({ error: 'Could not complete Google sign-in. Please try again.' });
  }
}

module.exports = { valid, finish, issue, exchange };
