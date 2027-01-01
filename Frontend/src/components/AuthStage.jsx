import { useTemplateScroll } from './useTemplateScroll';
import { destination, postTarget } from './links';
import { useState, useRef } from 'react';
import AnimatedText, { Counter, RotatingWords } from './AnimatedText';
import './auth.css';
import Sculpture from './Sculpture';
import './signatures.css';
const pieces = {
  portrait: 'shell',
  steps: 'pleat',
  showcase: 'prism',
  journey: 'wave',
  glass: 'clover',
  editorial: 'band',
  sheet: 'bloom',
  tabs: 'silk',
  terminal: 'knot',
  magic: 'vortex',
};

const FIELDS = {
  email: ['Email', 'email', 'you@example.com'],
  password: ['Password', 'password', 'Choose a password'],
  first: ['First name', 'text', 'Asha'],
  last: ['Last name', 'text', 'Mehta'],
  user: ['Username', 'text', 'asha.m'],
  phone: ['Phone number', 'tel', '+91 00000 00000'],
};
const list = (s = '') =>
  s
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
// Button text that reads well on any accent colour.
const readable = (hex) => {
  const n = parseInt(hex.slice(1, 7), 16);
  return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 150 ? '#0b0b0c' : '#ffffff';
};

export default function AuthStage({ template, values: v, replay, published = false }) {
  const scroll = useRef(null);
  useTemplateScroll(scroll);
  const [show, setShow] = useState(false);
  const [quote, setQuote] = useState(0);
  const [mode, setMode] = useState('Sign in');
  const [sent, setSent] = useState(false);
  const { variant } = template;
  const back = ['glass', 'tabs', 'magic', 'terminal', 'editorial'].includes(variant);
  const art = <Sculpture form={pieces[variant]} paint={v.panel} edge={v.accent} speed={0.52} />;
  const fields =
    variant === 'tabs' && mode === 'Sign up' ? ['first', 'last', ...template.fields] : template.fields;
  const steps = list(v.steps);
  const quotes = [v.quote, v.quote2];

  return (
    <div
      ref={scroll}
      className={`tpl auth auth-${variant}`}
      style={{
        '--page': v.background,
        '--form': v.form,
        '--ink': v.textColor,
        '--accent': v.accent,
        '--on-accent': readable(v.accent),
        '--panel': v.panel,
      }}
    >
      {back && art}
      <div className="auth-shell">
        <aside
          className="auth-art"
          style={v.art ? { backgroundImage: `url("${v.art.replace(/"/g, '%22')}")` } : undefined}
        >
          {!back && !v.art && art}
          <strong className="auth-mark">{v.brand}</strong>
          <div className="auth-story">
            {v.badge && <span className="auth-badge">{v.badge}</span>}
            {v.title && <h2>{v.title}</h2>}
            {variant === 'portrait' && (
              <figure>
                <blockquote>{quotes[quote]}</blockquote>
                <figcaption>{v.author}</figcaption>
                <button type="button" aria-label="Previous quote" onClick={() => setQuote((q) => 1 - q)}>
                  ←
                </button>
                <button type="button" aria-label="Next quote" onClick={() => setQuote((q) => 1 - q)}>
                  →
                </button>
              </figure>
            )}
            {steps.length > 0 && (
              <ol>
                {steps.map((s, i) => (
                  <li key={i} className={i ? undefined : 'on'}>
                    <b>{i + 1}</b>
                    {s}
                  </li>
                ))}
              </ol>
            )}
          </div>
        </aside>
        <form
          className="auth-form"
          method="post"
          action={postTarget(v.formUrl) || undefined}
          onSubmit={(e) => {
            if (!published || !postTarget(v.formUrl)) {
              e.preventDefault();
              setSent(true);
            }
          }}
        >
          <input type="hidden" name="intent" value={variant === 'tabs' ? mode : template.id} />
          <span className="auth-logo">{v.brand}</span>
          {variant === 'tabs' && (
            <div className="auth-tabs-row">
              {['Sign in', 'Sign up'].map((m) => (
                <button type="button" key={m} aria-pressed={mode === m} onClick={() => setMode(m)}>
                  {m}
                </button>
              ))}
            </div>
          )}
          <header
            key={`${v.textMotion}-${v.textSpeed}-${v.textDelay}-${replay}`}
            className={`motion-${v.textMotion}`}
            style={{ animationDuration: `${1.2 / v.textSpeed}s` }}
          >
            {v.textMotion === 'counter' && <Counter speed={v.textSpeed} />}
            {v.textMotion === 'rotate' && <RotatingWords words={v.loadingWords} speed={v.textSpeed} />}
            <h1>
              <AnimatedText text={v.headline} effect={v.textMotion} speed={v.textSpeed} delay={v.textDelay} />
            </h1>
            {v.body && <p>{v.body}</p>}
          </header>
          <div className="auth-fields">
            {fields
              .filter((f) => FIELDS[f])
              .map((f) => {
                const [label, type, hint] = FIELDS[f];
                return (
                  <label key={f} className={`f-${f}`}>
                    <span>{label}</span>
                    <input
                      name={f}
                      required
                      type={type === 'password' && show ? 'text' : type}
                      placeholder={hint}
                      autoComplete="off"
                    />
                    {f === 'password' && (
                      <button type="button" onClick={() => setShow((s) => !s)}>
                        {show ? 'Hide' : 'Show'}
                      </button>
                    )}
                  </label>
                );
              })}
          </div>
          {fields.includes('remember') && (
            <div className="auth-row">
              <label>
                <input name="remember" type="checkbox" /> Keep me logged in
              </label>
              {destination(v.forgotUrl) && <a href={destination(v.forgotUrl)}>Forgot password?</a>}
            </div>
          )}
          <button type="submit" className="auth-submit">
            {sent ? (published ? 'Connect a form endpoint' : 'Preview only · no data sent') : v.button}
          </button>
          {list(v.socialUrls).some(destination) && list(v.social).length > 0 && (
            <>
              <div className="auth-or">or</div>
              <div className="auth-social">
                {list(v.social).map(
                  (s, i) =>
                    destination(v.socialUrls.split(',')[i]) && (
                      <button
                        type="button"
                        key={s}
                        onClick={() => location.assign(destination(v.socialUrls.split(',')[i]))}
                      >
                        {s}
                      </button>
                    ),
                )}
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
