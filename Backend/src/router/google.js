const { randomBytes } = require('node:crypto');
const { Passport } = require('passport');
const { Strategy: GoogleStrategy } = require('passport-google-oauth20');
const { Router } = require('express');
const { OAuth2Client } = require('google-auth-library');
const { JWT_SECRET } = require('../middleware/authMiddleware');
const { valid, finish, issue } = require('../controller/googleHandoff');
const db = require('../bd_config/db');
const User = require('../model/User');

const passport = new Passport();
const router = Router();
router.use(passport.initialize());
router.use(require('cookie-parser')(JWT_SECRET));
const cookie = 'geomotion_google';
const path = '/auth/google/callback';
const random = () => randomBytes(32).toString('base64url');

// Passport generates the PKCE verifier. Keep it in the signed callback cookie
// so no server-side Passport session is needed.
const stateStore = {
  store(req, codeVerifier, _state, _meta, done) {
    const state = random();
    req.res.cookie(
      cookie,
      {
        state,
        codeVerifier,
        challenge: req.query.challenge,
        nonce: req.googleNonce,
        expires: Date.now() + 600000,
      },
      {
        path,
        httpOnly: true,
        sameSite: 'lax',
        signed: true,
        maxAge: 600000,
        secure:
          process.env.NODE_ENV === 'production' || Boolean(process.env.GOOGLE_CALLBACK_URL?.startsWith('https:')),
      },
    );
    done(null, state);
  },
  verify(req, state, done) {
    const flow = req.signedCookies[cookie];
    if (!flow || !flow.state || flow.state !== state || !(flow.expires > Date.now()))
      return done(null, false);
    done(null, flow.codeVerifier);
  },
};

class GoogleSignIn extends GoogleStrategy {
  authorizationParams(options) {
    return { ...super.authorizationParams(options), nonce: options.nonce };
  }
}

// Passport supplies both token slots. Only the signed ID token is used.
const verifier = new OAuth2Client();
async function verifyGoogle(req, _access, _unused, params, _profile, done) {
  try {
    const ticket = await verifier.verifyIdToken({
      idToken: params.id_token,
      audience: process.env.CLIENT_ID,
    });
    const profile = ticket.getPayload();
    if (
      !profile.nonce ||
      profile.nonce !== req.signedCookies[cookie].nonce ||
      !profile.sub ||
      !profile.email ||
      profile.email_verified !== true
    )
      return done(null, false);

    // A matching email alone never authorizes access to an existing password account.
    const user = await User.google(
      profile.sub,
      profile.name?.trim() || profile.email.split('@')[0],
      profile.email.trim().toLowerCase(),
      profile.picture || '',
    );
    done(null, user);
  } catch (error) {
    done(error);
  }
}

let configured = false;
router.use((req, res, next) => {
  res.set({ 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
  const { CLIENT_ID, CLIENT_SECRET } = process.env;
  const GOOGLE_CALLBACK_URL =
    process.env.GOOGLE_CALLBACK_URL ||
    (process.env.NODE_ENV === 'production' ? 'https://threedgeometry.onrender.com/auth/google/callback' : '');
  if (!CLIENT_ID || !CLIENT_SECRET || !GOOGLE_CALLBACK_URL) return finish(res, 'configuration');
  if (!db.isDBConnected()) return finish(res, 'database');
  if (!configured) {
    passport.use(
      new GoogleSignIn(
        {
          clientID: CLIENT_ID,
          clientSecret: CLIENT_SECRET,
          callbackURL: GOOGLE_CALLBACK_URL,
          passReqToCallback: true,
          skipUserProfile: true,
          pkce: 'S256',
          store: stateStore,
        },
        verifyGoogle,
      ),
    );
    configured = true;
  }
  next();
});

router.get('/', (req, res, next) => {
  if (req.query.code || req.query.error || !valid(req.query.challenge)) return finish(res, 'invalid');
  req.googleNonce = random();
  return passport.authenticate('google', {
    session: false,
    scope: ['openid', 'email', 'profile'],
    accessType: 'online',
    prompt: 'select_account',
    nonce: req.googleNonce,
  })(req, res, next);
});

router.get('/callback', (req, res, next) => {
  res.clearCookie(cookie, { path });
  if (req.query.error || typeof req.query.code !== 'string' || !req.query.code)
    return finish(res, req.query.error === 'access_denied' ? 'canceled' : 'invalid');

  return passport.authenticate('google', { session: false }, (err, user, _info, status) => {
    if (status === 403) return finish(res, 'expired');
    if (err)
      return finish(
        res,
        err.code === 'CONFLICT' ? 'conflict' : err.message === 'D1 unavailable' ? 'database' : 'failed',
      );
    if (!user) return finish(res, 'unverified');
    return issue(res, user._id, req.signedCookies[cookie].challenge).catch(() => {
      console.warn('Google ticket write failed. Check D1 connectivity and tilzo_tickets write permissions.');
      return finish(res, 'database');
    });
  })(req, res, next);
});

module.exports = router;
