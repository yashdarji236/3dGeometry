import AccountMenu from './components/AccountMenu';
import ResponsiveNav from './components/ResponsiveNav';
import { useEffect, useState, useRef } from 'react';
import './bar.css';
import ShareButtons from './components/ShareButtons';
import { lazy, Suspense } from 'react';
import AuthModal from './components/AuthModal';
import GoogleButton from './components/GoogleButton';
import { record, fetchMe, loginGoogle } from './api/client';
import Gallery from './components/Gallery';
import { TEMPLATES } from './templates';

const Editor = lazy(() => import('./components/Editor'));
const params = new URLSearchParams(location.search);
const billing = params.get('billing');
const cancelled = billing === 'cancel' || ['failed', 'cancelled', 'canceled'].includes(params.get('status'));
if (billing) {
  const target = sessionStorage.getItem('billing-template');
  const hash = TEMPLATES.some((t) => target === '#' + t.id) ? target : location.hash;
  history.replaceState(null, '', location.pathname + hash);
  sessionStorage.removeItem('billing-template');
}
const fromHash = () => TEMPLATES.find((t) => `#${t.id}` === window.location.hash);

export default function App({ initialError = '', verificationTicket = '', verified = false }) {
  const studio = useRef(null);
  const [template, setTemplate] = useState(fromHash);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('geokit_token'));
  const [authOpen, setAuthOpen] = useState(Boolean(initialError || verificationTicket));
  const [authError, setAuthError] = useState(initialError);
  const [ticket,setTicket]=useState(verificationTicket);
  const [notice,setNotice]=useState(verified);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onHash = () => {
      setTemplate(fromHash());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHash);
    const syncTab = (event) => {
      if (event.key !== null && event.key !== 'geokit_token') return;
      if(event.newValue){setAuthOpen(false);setAuthError('');setTicket('');}
      setUser(null);
      setToken(localStorage.getItem('geokit_token'));
    };
    window.addEventListener('storage', syncTab);
    return () => {
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('storage', syncTab);
    };
  }, []);

  useEffect(() => {
    if (!token) return;
    let canceled = false;
    let pending = false;
    let timer;
    let failures = 0;
    let billingChecks = 0;
    const current = () => !canceled && localStorage.getItem('geokit_token') === token;

    async function refresh() {
      if (pending || !current()) return;
      clearTimeout(timer);
      pending = true;
      try {
        const { user, sessionMsRemaining } = await fetchMe();
        if (!current()) return;
        failures = 0;
        setUser(user);
        const checkingPayment = billing === 'return' && !cancelled &&
          user.subscription.tier !== 'pro' && ++billingChecks < 10;
        if (checkingPayment) timer = setTimeout(refresh, 1800);
        else if (Number.isFinite(sessionMsRemaining))
          timer = setTimeout(refresh, Math.max(1000, sessionMsRemaining));
      } catch (err) {
        if (!current()) return;
        if (err.status === 401) {
          localStorage.removeItem('geokit_token');
          setToken(null);
          setUser(null);
        } else {
          // Keep the session during cold starts and temporary network outages.
          timer = setTimeout(refresh, Math.min(60000, 1500 * 2 ** failures++));
        }
      } finally {
        pending = false;
      }
    }
    const resume = () => {
      if (!document.hidden) refresh();
    };
    refresh();
    window.addEventListener('online', refresh);
    document.addEventListener('visibilitychange', resume);
    return () => {
      canceled = true;
      clearTimeout(timer);
      window.removeEventListener('online', refresh);
      document.removeEventListener('visibilitychange', resume);
    };
  }, [token]);

  useEffect(()=>{
    if(!template)return;
    const timer=setTimeout(()=>record(template.id,'view'),1000);
    return ()=>clearTimeout(timer);
  },[template]);
  const continueWithGoogle = async () => {
    setAuthError('');
    setGoogleBusy(true);
    try {
      await loginGoogle();
    } catch (err) {
      setAuthError(err.message || 'Google sign-in failed. Please try again.');
      setAuthOpen(true);
    } finally {
      setGoogleBusy(false);
    }
  };

  const signOut = () => {
    setNotice(false);
    localStorage.removeItem('geokit_token');
    setToken(null);
    setUser(null);
  };

  return (
    <>
      <header className="bar">
        <a className="logo" href="#">
          <svg width="28" height="26" viewBox="0 0 32 28" aria-hidden="true" fill="currentColor"><path d="M0 8 5 0h27l-5 8H0ZM9 10h17l-5 8H4zm5 10h6l-5 8H9Z"/></svg>Tilzo Labs
        </a>
        {!template && (
          <input
            type="search"
            placeholder="Search templates"
            aria-label="Search templates"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        )}
        <ResponsiveNav site>
          <a href="#">Explore</a>
          {!user && (
            <>
              <GoogleButton loading={googleBusy} onClick={continueWithGoogle} />
              <button type="button" disabled={googleBusy} onClick={() => setAuthOpen(true)}>
                Sign in
              </button>
            </>
          )}
        </ResponsiveNav>
        <div className={user ? 'bar-actions signed-in' : 'bar-actions'}>
          <ShareButtons
            key={(template?.id || 'home') + (user?.id || 'guest')}
            template={template}
            user={user}
            login={() => setAuthOpen(true)}
            studio={studio}
          />
          {user && <AccountMenu email={user.email} onSignOut={signOut} />}
        </div>
      </header>
      {['return', 'cancel'].includes(billing) && <div role="status" className="checkout-message">
        {cancelled ? 'Checkout was not completed. You can try again from Pricing.' :
          user?.subscription?.provider==='lifetime'?'Your lifetime access is active. Open a template and choose Export.':'Waiting for confirmation from Dodo Payments. If access is delayed, refresh or contact support with your receipt.'}
        <button onClick={e=>{history.replaceState(null,'',location.pathname+location.hash);e.currentTarget.parentElement.hidden=true}}>Dismiss</button>
      </div>}
      {template ? (
        <Suspense fallback={<p role="status">Loading editor…</p>}>
        <Editor pro={user?.subscription?.tier === 'pro'} studio={studio} key={template.id} template={template} />
        </Suspense>
      ) : (
        <Gallery query={query} user={user} />
      )}
      {notice && <div className="checkout-message" role="status">Email verified. You’re signed in to Tilzo Labs. <button onClick={()=>setNotice(false)}>Dismiss</button></div>}
      {authOpen && (
        <AuthModal
          ticket={ticket}
          onVerified={()=>{setNotice(true);setTemplate(fromHash());}}
          onClose={() => {
            setTicket('');
            setAuthOpen(false);
            setAuthError('');
          }}
          onSuccess={(account) => {
            setUser(account);
            setToken(localStorage.getItem('geokit_token'));
          }}
          onGoogle={continueWithGoogle}
          googleBusy={googleBusy}
          error={authError}
          setError={setAuthError}
        />
      )}
    </>
  );
}
