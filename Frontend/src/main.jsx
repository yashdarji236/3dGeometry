import './siteProtection';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import './studio.css';
import { finishGoogleLogin, verifyEmail } from './api/client';

const root = createRoot(document.getElementById('root'));
async function start() {
  let error = '',
    ticket = '',
    verified = false;
  if (location.hash.startsWith('#verify=')) {
    const value = location.hash.slice(8);
    history.replaceState(null, '', location.pathname);
    root.render(
      <p role="status" style={{ padding: '3rem' }}>
        Verifying your email…
      </p>,
    );
    try {
      await verifyEmail(value);
      verified = true;
    } catch (err) {
      if (err.code === 'PASSWORD_REQUIRED') ticket = value;
      else
        error =
          err.status === 410
            ? err.message
            : 'Could not verify your email. Open the email link again or sign in.';
    }
  } else error = await finishGoogleLogin();
  root.render(
    <StrictMode>
      <App initialError={error} verificationTicket={ticket} verified={verified} />
    </StrictMode>,
  );
}
start();
