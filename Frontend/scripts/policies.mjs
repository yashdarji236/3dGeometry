export const license = `Tilzo Labs Commercial License · Version 1

One person may use and modify templates obtained through an authorized download for unlimited personal and commercial websites, including websites built for paying clients. Free HTML samples include the same permission for the supplied format.

You may deliver the finished site and its implementation files to your client. The client may maintain that site. Neither party may redistribute a reusable template, share accounts, resell source as a template or component pack, or include our designs in a competing builder or library.

You retain rights to your own contributions. Tilzo Labs retains its rights in original template materials. Third-party code, fonts, images and other assets remain subject to their own terms. Preserve required notices and verify media rights or replace sample assets before launch.

You can keep using lawfully acquired downloads after the service closes. A refunded purchase ends the license for future work under that purchase. Rights already granted to clients for delivered sites remain in place. Nothing here limits mandatory consumer rights.`;
const pages = {
  license: ['Commercial license', license],
  terms: [
    'Terms of use',
    `You may preview designs and export the formats included with your plan. Use your own account and only upload content you have permission to use. Protect account access and keep independent copies of your work.

A US$5 lifetime purchase is a single payment for one account. It includes the current library and future standard template additions while Tilzo Labs operates. It does not promise perpetual hosting, custom work or third-party services. For an existing monthly plan, use your original billing receipt or contact support to request cancellation.

The commercial license governs downloaded templates. Before deploying, check third-party rights, replace examples and test your links, forms and integrations. You are responsible for your published site.

Only verified purchasers may publish a review. Share honest feedback without personal information, spam or unlawful material. Posting allows us to display the review until removed. Access may be suspended for abuse, fraud or a payment dispute. Applicable statutory rights remain in effect.`,
  ],
  privacy: [
    'Privacy notice',
    `We use your name, email, profile image and Google account ID or password hash to authenticate your account. Cloudflare D1 stores account data, saved designs, favorites, payment references and reviews. Dodo Payments processes checkout and receives your name and email to issue a receipt. Resend receives your email address and verification link to deliver signup emails. Pending signups expire after 30 minutes. Google handles Google sign-in. Loading external media and fonts can send your IP address to their hosts.

Your browser stores editor settings, uploads and a session token. Sessions last up to seven days. Sign out on shared devices. Export your work before clearing storage. Settings saved to your account may contain text or URLs you entered.

We count template views after one second and download actions by day, template and format. These counters have no user IDs or cookies and respect Global Privacy Control and Do Not Track. Payments are recorded separately to manage access. Hosting providers may keep operational logs.

Reviews show your chosen public name, rating and comments. You may update or remove your review. Account records are retained while needed to provide access. Payment records may be retained for accounting and fraud prevention. Contact support for access, correction or deletion requests.`,
  ],
  refunds: [
    'Refund requests',
    `For duplicate charges, missing access or a download that does not work as described, contact support with the purchase email, payment reference and a brief description. Never send payment credentials or passwords.

We will investigate and arrange a fix or refund where appropriate. Approved refunds go back to the original payment method. A full refund ends the associated paid access. Local consumer rights and mandatory refund rules still apply.`,
  ],
};
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
export function documents(email) {
  const support = /^[\w.+-]+@[\w.-]+\.[a-z]+$/i.test(email || '')
    ? '<a href="mailto:' + email + '">' + email + '</a>'
    : 'Use the seller contact on your payment receipt.';
  return Object.fromEntries(
    Object.entries(pages).map(([slug, [title, copy]]) => [
      slug + '.html',
      `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · Tilzo Labs</title>
    <meta name="theme-color" content="#090d0b" />
    <link rel="icon" href="/favicon.ico?v=mint" sizes="16x16 32x32 48x48" />
    <link rel="icon" href="/favicon.svg?v=mint" type="image/svg+xml" sizes="any" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180" />
    <style>body{background:#090d0b;color:#e0e6e4;font:17px/1.65 system-ui;max-width:700px;margin:6vh auto;padding:0 6%}a{color:#57f1a4}h1{line-height:1.08;letter-spacing:-.05em;font-size:clamp(36px,6vw,64px)}nav{display:flex;flex-wrap:wrap;gap:16px;margin-top:48px}</style></head><body><a href="/">← Tilzo Labs</a><h1>${title}</h1>${copy
        .split('\n\n')
        .map((p) => '<p>' + escape(p) + '</p>')
        .join('')}<p>Support · ${support}</p><nav>${Object.keys(pages)
        .map((k) => '<a href="/' + k + '.html">' + pages[k][0] + '</a>')
        .join('')}</nav></body></html>`,
    ]),
  );
}
