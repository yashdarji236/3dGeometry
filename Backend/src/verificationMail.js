const hints = {
  MAIL_KEY_MISSING: 'Set RESEND_API_KEY in Backend/.env and restart the API.',
  MAIL_KEY_INVALID: 'Check the Resend API key and its sending permissions.',
  MAIL_APP_URL: 'Set APP_URL to the frontend HTTPS origin or a local development address.',
  MAIL_SENDER: 'Set EMAIL_FROM to a valid sender on your verified Resend domain.',
  MAIL_DOMAIN: 'Verify the EMAIL_FROM domain in Resend before sending.',
  MAIL_TEST_RECIPIENT:
    'The Resend test sender only delivers to your Resend account email. Use that address or verify a domain.',
  MAIL_LIMIT: 'Resend has reached a sending limit. Check your quota and retry later.',
  MAIL_NETWORK: 'The API could not reach Resend. Check outbound HTTPS access.',
  MAIL_REQUEST: 'Resend rejected the email. Check the sender and recipient addresses.',
  MAIL_SERVICE: 'The email service is temporarily unavailable. Try again later.',
};

function settings() {
  const dev = process.env.NODE_ENV !== 'production';
  const origin =
    process.env.APP_URL?.trim() || (dev ? 'http://localhost:5173' : 'https://3d-geometry-delta.vercel.app');
  if (!URL.canParse(origin)) return { code: 'MAIL_APP_URL' };
  const url = new URL(origin);
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (url.username || url.password || !(url.protocol === 'https:' || (local && url.protocol === 'http:')))
    return { code: 'MAIL_APP_URL' };
  if (!process.env.RESEND_API_KEY?.trim()) return { local, code: 'MAIL_KEY_MISSING' };
  const from = process.env.EMAIL_FROM?.trim() || (local ? 'Tilzo Labs <onboarding@resend.dev>' : '');
  if (!from || /[\r\n]/.test(from)) return { local, code: 'MAIL_SENDER' };
  const address = from.match(/<([^<>]+)>$/)?.[1] || from;
  if (!/^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(address)) return { local, code: 'MAIL_SENDER' };
  const sandbox = address.toLowerCase().endsWith('@resend.dev');
  if (sandbox && !local) return { code: 'MAIL_DOMAIN' };
  return { origin: url.origin, from, local, sandbox };
}

// Never pass through provider messages, which may contain recipient details.
function rejection(status, data) {
  const message = String(data?.message || '');
  if (status === 429 || data?.name === 'email_above_quota') return 'MAIL_LIMIT';
  if (status >= 500) return 'MAIL_SERVICE';
  if (/only send testing emails|own email address/i.test(message)) return 'MAIL_TEST_RECIPIENT';
  if (/domain.*(unverified|not verified)|verify.*domain/i.test(message)) return 'MAIL_DOMAIN';
  if (status === 401 || status === 403 || /api.key|permission/i.test(data?.name)) return 'MAIL_KEY_INVALID';
  if (/from|sender/i.test(message)) return 'MAIL_SENDER';
  return 'MAIL_REQUEST';
}

function report(res, code) {
  const hint = hints[code] || hints.MAIL_SERVICE;
  console.warn('[verification]', code, hint);
  const local =
    process.env.NODE_ENV !== 'production' && ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(res.req.ip);
  if (local) return res.status(503).json({ code, error: hint });
  const temporary = ['MAIL_LIMIT', 'MAIL_NETWORK', 'MAIL_SERVICE'].includes(code);
  return res
    .status(503)
    .json({
      error: temporary
        ? 'Email delivery is temporarily unavailable. Try again later.'
        : 'Email signup is unavailable. Contact support or use Google sign-in.',
    });
}

async function send(email, ticket) {
  const { origin, from, code } = settings();
  if (code) return code;
  const link = new URL('/#verify=' + ticket, origin).href;
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(12000),
    headers: {
      Authorization: 'Bearer ' + process.env.RESEND_API_KEY.trim(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [email],
      subject: 'Verify your email for Tilzo Labs',
      text:
        'Verify your email and sign in to Tilzo Labs within 30 minutes. Open ' +
        link +
        ' in the browser where you signed up. If you did not create an account, ignore this message.',
      html: `<div style="background:#101513;color:#f5f8f6;padding:32px;font:16px/1.6 Arial,sans-serif;max-width:520px;margin:auto">
        <strong style="color:#a9f6cf">Tilzo Labs</strong>
        <h1 style="font-size:26px">Verify your email</h1>
        <p>Open this link in the browser where you signed up to finish creating your account and sign in.</p>
        <a href="${link}" style="display:inline-block;background:#a9f6cf;color:#082c20;padding:12px 22px;border-radius:24px;text-decoration:none;font-weight:bold">Verify email and sign in &rarr;</a>
        <p>This link expires in 30 minutes and works once. If you didn’t request this account, ignore this email.</p>
        <p style="font-size:13px;overflow-wrap:anywhere">If the button doesn’t work, copy this link into your browser.<br><a style="color:#a9f6cf" href="${link}">${link}</a></p>
      </div>`,
    }),
  }).catch(() => null);
  if (!response) return 'MAIL_NETWORK';
  const data = await response.json().catch(() => null);
  if (!response.ok) return rejection(response.status, data);
  return data?.id ? null : 'MAIL_SERVICE';
}
module.exports = { settings, hints, report, send };
