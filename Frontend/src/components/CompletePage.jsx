import { useState } from 'react';
import {
  Activity, ArrowLeft, ArrowRight, CheckCircle2, Clock, Compass, Coffee,
  Droplet, Flame, Globe, Heart, Layers, Leaf, Lightbulb, MapPin, Menu,
  Package, PenTool, Search, Shield, Smile, Sparkles, Sun, TrendingUp, Users, X,
} from 'lucide-react';
import './completePage.css';

const ICONS = {
  activity: Activity, sparkles: Sparkles, heart: Heart, coffee: Coffee,
  package: Package, flame: Flame, shield: Shield, smile: Smile,
  sun: Sun, leaf: Leaf, droplet: Droplet,
};

const MINIMAL_ICONS = [Lightbulb, PenTool, Layers, TrendingUp];

function NavToggle({ links, brand, cta, onMenu, open }) {
  return (
    <>
      <button type="button" className="cp-burger" aria-label="Toggle menu" aria-expanded={open} onClick={onMenu}>
        {open ? <X size={18} /> : <Menu size={18} />}
      </button>
      {open && (
        <div className="cp-drawer">
          <div className="cp-drawer-brand">{brand}</div>
          {links.map((l, i) => <a key={i} href="#top" onClick={(e) => { e.preventDefault(); onMenu(); }}>{l}</a>)}
          {cta && <button type="button" className="cp-btn cp-btn-dark">{cta}</button>}
        </div>
      )}
    </>
  );
}

function PortraitArt({ tone, accent, index }) {
  return (
    <svg viewBox="0 0 120 150" className="cp-svg-fill" aria-hidden="true">
      <defs>
        <linearGradient id={`p-${index}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={tone} />
          <stop offset="100%" stopColor={accent} stopOpacity="0.85" />
        </linearGradient>
      </defs>
      <rect width="120" height="150" fill={`url(#p-${index})`} />
      <circle cx="60" cy="56" r="24" fill="#fff" fillOpacity="0.28" />
      <circle cx="60" cy="52" r="17" fill="#1a1a1a" fillOpacity="0.22" />
      <path d="M22 150 C22 104 98 104 98 150 Z" fill="#1a1a1a" fillOpacity="0.26" />
    </svg>
  );
}

function BentoArt({ kind, primary, accent }) {
  if (kind === 'collab') {
    return (
      <svg viewBox="0 0 480 260" className="cp-svg-bg" aria-hidden="true">
        <defs>
          <linearGradient id="b-collab" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={primary} />
            <stop offset="100%" stopColor={accent} />
          </linearGradient>
        </defs>
        <rect width="480" height="260" fill="url(#b-collab)" />
        <circle cx="380" cy="60" r="95" fill="#fff" fillOpacity="0.14" />
        <circle cx="155" cy="115" r="38" fill="#fff" fillOpacity="0.16" />
        <circle cx="290" cy="128" r="46" fill="#fff" fillOpacity="0.18" />
        <path d="M90 260 C90 185 220 185 220 260 Z" fill="#000" fillOpacity="0.22" />
        <path d="M210 260 C210 175 370 175 370 260 Z" fill="#000" fillOpacity="0.28" />
      </svg>
    );
  }
  if (kind === 'portrait') {
    return (
      <svg viewBox="0 0 480 260" className="cp-svg-bg" aria-hidden="true">
        <rect width="480" height="260" fill={accent} />
        <circle cx="360" cy="100" r="130" fill="#fff" fillOpacity="0.12" />
        <circle cx="355" cy="95" r="42" fill="#fff" fillOpacity="0.25" />
        <path d="M265 260 C265 168 445 168 445 260 Z" fill="#000" fillOpacity="0.24" />
      </svg>
    );
  }
  return null;
}

function FlowbloxPage({ template, values, nav }) {
  const [open, setOpen] = useState(false);
  const s = template.sections;
  const leftNav = nav.slice(0, Math.ceil(nav.length / 2));
  const rightNav = nav.slice(Math.ceil(nav.length / 2));
  const defaults = template.text;
  const customHeadline = values.headline !== defaults.headline;

  return (
    <div className="cp cp-flowblox">
      <header className="cp-nav cp-nav-split">
        <nav className="cp-links">{leftNav.map((n, i) => <a key={i} href="#top" onClick={(e) => e.preventDefault()}>{n}</a>)}</nav>
        <strong className="cp-brand">{values.brand}</strong>
        <div className="cp-nav-right">
          <nav className="cp-links">{rightNav.map((n, i) => <a key={i} href="#top" onClick={(e) => e.preventDefault()}>{n}</a>)}</nav>
          <button type="button" className="cp-btn cp-btn-dark">{values.button} <ArrowRight size={14} /></button>
        </div>
        <NavToggle links={nav} brand={values.brand} cta={values.button} open={open} onMenu={() => setOpen((o) => !o)} />
      </header>

      <section className="cp-hero-center">
        <h1>
          {customHeadline ? values.headline : (
            <>
              <span className="cp-serif">{s.heroSerif}</span>
              <span>{s.heroSans}</span>
            </>
          )}
        </h1>
        <p className="cp-sub">{values.body}</p>
        <button type="button" className="cp-btn cp-btn-dark cp-btn-lg">{values.button} <ArrowRight size={15} /></button>
      </section>

      <section className="cp-strip-wrap">
        <div className="cp-strip">
          {s.stripItems.map((item, i) => {
            const offset = i - Math.floor(s.stripItems.length / 2);
            return (
              <div key={i} className="cp-strip-card" style={{ '--tilt': `${offset * 5}deg`, '--scale': `${1 - Math.abs(offset) * 0.04}` }}>
                <PortraitArt tone={item.tone} accent={item.accent} index={i} />
                <div className="cp-strip-meta">
                  <strong>{item.name}</strong>
                  <span>{item.role}</span>
                </div>
              </div>
            );
          })}
        </div>
        <div className="cp-pillars-3">
          {s.pillars.map((p, i) => (
            <div key={i} className="cp-pillar-col">
              <h3>{p.title}</h3>
              <p>{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="cp-section">
        <div className="cp-section-head">
          <h2>{s.bentoTitle}</h2>
          <p>{s.bentoSub}</p>
        </div>
        <div className="cp-bento">
          {s.bento.map((card, i) => (
            <article key={i} className={`cp-bento-card ${card.wide ? 'is-wide' : ''} ${card.dark ? 'is-dark' : ''}`}>
              <BentoArt kind={card.art} primary={values.primary} accent={values.accent} />
              <div className="cp-bento-copy">
                <h3>{card.title}</h3>
                <p>{card.desc}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <footer className="cp-footer-center">
        <h2>{s.footerHeading}</h2>
        <p>{s.footerSub}</p>
      </footer>
    </div>
  );
}

function BloomfiPage({ template, values, nav }) {
  const [open, setOpen] = useState(false);
  const s = template.sections;
  return (
    <div className="cp cp-bloomfi">
      <header className="cp-nav">
        <strong className="cp-brand"><Sparkles size={16} /> {values.brand}</strong>
        <nav className="cp-links">{nav.map((n, i) => <a key={i} href="#top" onClick={(e) => e.preventDefault()}>{n}</a>)}</nav>
        <button type="button" className="cp-btn cp-btn-dark">{values.button}</button>
        <NavToggle links={nav} brand={values.brand} cta={values.button} open={open} onMenu={() => setOpen((o) => !o)} />
      </header>

      <section className="cp-bloom-hero">
        <div className="cp-bloom-hero-copy">
          <span className="cp-emblem"><Sparkles size={18} /></span>
          <h1>{values.headline}</h1>
          <p>{values.body}</p>
          <button type="button" className="cp-btn cp-btn-dark">{values.button}</button>
        </div>
        <svg viewBox="0 0 900 260" className="cp-bloom-art" aria-hidden="true">
          <defs>
            <radialGradient id="bg-glow" cx="50%" cy="65%" r="60%">
              <stop offset="0%" stopColor={values.accent} stopOpacity="0.55" />
              <stop offset="100%" stopColor={values.primary} stopOpacity="0.95" />
            </radialGradient>
          </defs>
          <ellipse cx="230" cy="240" rx="220" ry="135" fill={values.primary} fillOpacity="0.88" />
          <ellipse cx="670" cy="240" rx="240" ry="145" fill={values.primary} fillOpacity="0.92" />
          <ellipse cx="450" cy="255" rx="290" ry="120" fill="url(#bg-glow)" />
          <circle cx="255" cy="145" r="76" fill={values.accent} fillOpacity="0.45" stroke="#fff" strokeOpacity="0.5" strokeWidth="3" />
          <circle cx="650" cy="128" r="88" fill={values.accent} fillOpacity="0.35" stroke="#fff" strokeOpacity="0.5" strokeWidth="3" />
          <circle cx="450" cy="175" r="52" fill="#fff" fillOpacity="0.16" />
        </svg>
      </section>

      <section className="cp-bloom-intro">
        <div>
          <h2>{s.introTitle}</h2>
          <button type="button" className="cp-btn cp-btn-dark">{s.introBtn}</button>
        </div>
        <p>{s.introCopy}</p>
      </section>

      <section className="cp-bloom-grid">
        {s.benefits.map((b, i) => (
          <article key={i} className={`cp-bloom-card ${b.wide ? 'is-wide' : ''} ${b.dark ? 'is-dark' : ''}`}>
            <h3>{b.title}</h3>
            <p>{b.desc}</p>
            {b.wide && <span className="cp-bloom-orb" aria-hidden="true" />}
          </article>
        ))}
      </section>

      <section className="cp-partners">
        <span className="cp-partners-cap">{s.partnersCaption}</span>
        <div className="cp-partner-row">
          {s.partners.map((p, i) => <span key={i} className="cp-partner-logo">{p}</span>)}
        </div>
      </section>

      <section className="cp-usecases">
        <div className="cp-use-left">
          <small>{s.useEyebrow}</small>
          <h2>{s.useTitle}</h2>
          <p>{s.useCopy}</p>
        </div>
        <article className="cp-use-card">
          <h3>{s.useCardTitle}</h3>
          <p>{s.useCardDesc}</p>
          <a href="#top" onClick={(e) => e.preventDefault()}><ArrowRight size={14} /> {s.useCardLink}</a>
          <svg viewBox="0 0 360 130" className="cp-use-art" aria-hidden="true">
            <rect x="65" y="45" width="230" height="12" rx="4" fill={values.accent} fillOpacity="0.35" />
            <polygon points="180,10 60,45 300,45" fill={values.accent} fillOpacity="0.55" />
            <rect x="85" y="57" width="18" height="65" rx="3" fill={values.primary} fillOpacity="0.45" />
            <rect x="142" y="57" width="18" height="65" rx="3" fill={values.primary} fillOpacity="0.45" />
            <rect x="200" y="57" width="18" height="65" rx="3" fill={values.primary} fillOpacity="0.45" />
            <rect x="257" y="57" width="18" height="65" rx="3" fill={values.primary} fillOpacity="0.45" />
          </svg>
        </article>
      </section>
    </div>
  );
}

function WellnessPage({ template, values, nav }) {
  const [open, setOpen] = useState(false);
  const s = template.sections;
  return (
    <div className="cp cp-wellness">
      <header className="cp-nav">
        <strong className="cp-brand">{values.brand}</strong>
        <nav className="cp-links">{nav.map((n, i) => <a key={i} href="#top" onClick={(e) => e.preventDefault()}>{n}</a>)}</nav>
        <div className="cp-nav-right">
          <button type="button" className="cp-btn cp-btn-dark">{values.button}</button>
          <button type="button" className="cp-btn cp-btn-outline">Log in</button>
        </div>
        <NavToggle links={nav} brand={values.brand} cta={values.button} open={open} onMenu={() => setOpen((o) => !o)} />
      </header>

      <section className="cp-well-sec">
        <div className="cp-well-head">
          <div>
            <h2>{s.servicesTitle}</h2>
            <p>{s.servicesSub}</p>
          </div>
          <button type="button" className="cp-btn cp-btn-dark">{s.servicesBtn}</button>
        </div>
        <div className="cp-well-services">
          {s.services.map((item, i) => {
            const Icon = ICONS[item.icon] || Sparkles;
            return (
              <div key={i} className="cp-well-item">
                <span className="cp-well-icon"><Icon size={24} strokeWidth={1.6} /></span>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
                <a href="#top" onClick={(e) => e.preventDefault()}>View more <ArrowRight size={14} /></a>
              </div>
            );
          })}
        </div>
      </section>

      <section className="cp-well-sec">
        <div className="cp-well-head">
          <div>
            <h2>{s.whyTitle}</h2>
            <p>{s.whySub}</p>
          </div>
          <button type="button" className="cp-btn cp-btn-dark">{s.whyBtn}</button>
        </div>
        <div className="cp-well-cards">
          {s.cards.map((c, i) => (
            <article key={i} className={`cp-well-card ${c.featured ? 'is-featured' : ''}`}>
              <CheckCircle2 size={20} strokeWidth={1.7} />
              <h3>{c.title}</h3>
              <p>{c.desc}</p>
              <button type="button" className={c.featured ? 'cp-btn cp-btn-light' : 'cp-btn cp-btn-dark'}>{c.btn}</button>
            </article>
          ))}
        </div>
      </section>

      <section className="cp-well-banner">
        <div className="cp-well-banner-copy">
          <h2>{values.headline}</h2>
          <p>{values.body}</p>
          <button type="button" className="cp-btn cp-btn-light">{s.promoBtn}</button>
        </div>
        <div className="cp-well-banner-art" aria-hidden="true">
          <svg viewBox="0 0 360 220" className="cp-svg-fill">
            <rect width="360" height="220" fill="#d9ceb8" />
            <circle cx="270" cy="70" r="90" fill={values.accent} fillOpacity="0.35" />
            <path d="M0 170 Q140 130 360 175 L360 220 L0 220 Z" fill={values.primary} fillOpacity="0.28" />
            <circle cx="180" cy="95" r="24" fill="#fff" fillOpacity="0.55" />
            <path d="M120 175 L180 120 L240 175" stroke="#fff" strokeOpacity="0.65" strokeWidth="10" strokeLinecap="round" fill="none" />
          </svg>
        </div>
      </section>

      <footer className="cp-well-foot">
        <strong>{s.footerTitle}</strong>
        <span>{values.brand} · All rights reserved</span>
      </footer>
    </div>
  );
}

function WanderPage({ template, values, nav }) {
  const [open, setOpen] = useState(false);
  const [activeCard, setActiveCard] = useState(0);
  const s = template.sections;
  return (
    <div className="cp cp-wander">
      <header className="cp-nav">
        <strong className="cp-brand cp-brand-heavy">{values.brand}</strong>
        <nav className="cp-links">{nav.map((n, i) => <a key={i} href="#top" onClick={(e) => e.preventDefault()}>{n}</a>)}</nav>
        <div className="cp-search-pill">
          <Search size={14} />
          <input type="text" readOnly value="" placeholder={s.searchPlaceholder} aria-label="Search" />
        </div>
        <button type="button" className="cp-btn cp-btn-dark">{values.button}</button>
        <NavToggle links={nav} brand={values.brand} cta={values.button} open={open} onMenu={() => setOpen((o) => !o)} />
      </header>

      <section className="cp-wander-hero">
        <svg viewBox="0 0 960 400" preserveAspectRatio="xMidYMid slice" className="cp-svg-bg" aria-hidden="true">
          <defs>
            <linearGradient id="w-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={values.accent} />
              <stop offset="100%" stopColor={values.primary} />
            </linearGradient>
          </defs>
          <rect width="960" height="400" fill="url(#w-sky)" />
          <path d="M0 240 Q220 120 460 220 T960 180 L960 400 L0 400 Z" fill="#1b3a2f" fillOpacity="0.65" />
          <path d="M0 300 Q300 180 620 270 T960 240 L960 400 L0 400 Z" fill="#0f241d" fillOpacity="0.78" />
        </svg>
        <div className="cp-wander-hero-copy">
          <h1>{values.headline}</h1>
          <p>{values.body}</p>
          <div className="cp-btn-row">
            <button type="button" className="cp-btn cp-btn-light">{values.button}</button>
            <button type="button" className="cp-btn cp-btn-ghost">{s.heroSubBtn}</button>
          </div>
        </div>
      </section>

      <section className="cp-wander-why">
        <div className="cp-wander-why-left">
          <h2>{s.whyTitle}</h2>
          <p>{s.whyCopy}</p>
          <div className="cp-social-row">
            <span><Globe size={16} /></span><span><MapPin size={16} /></span><span><Compass size={16} /></span>
          </div>
          <div className="cp-stats-3">
            {s.stats.map((st, i) => (
              <div key={i} className="cp-stat">
                <strong>{st.value}</strong>
                <span>{st.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="cp-wander-reasons">
          {s.reasons.map((r, i) => (
            <div key={i} className="cp-reason-card">
              <span className="cp-reason-ico">{i === 0 ? <Compass size={18} /> : i === 1 ? <Clock size={18} /> : <Users size={18} />}</span>
              <div>
                <h3>{r.title}</h3>
                <p>{r.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="cp-wander-dest">
        <div className="cp-wander-dest-head">
          <h2>{s.gridTitle}</h2>
          <p>{s.gridSub}</p>
        </div>
        <div className="cp-dest-grid">
          {s.cards.map((c, i) => (
            <article key={i} className={`cp-dest-card ${i === activeCard ? 'is-active' : ''}`} style={{ background: c.tone }} onClick={() => setActiveCard(i)}>
              <span className="cp-dest-tag">{c.tag}</span>
              <div className="cp-dest-copy">
                <h3>{c.title}</h3>
                <small>{c.sub}</small>
              </div>
            </article>
          ))}
        </div>
        <div className="cp-dest-foot">
          <button type="button" className="cp-btn cp-btn-dark">View more</button>
          <div className="cp-arrows">
            <button type="button" aria-label="Previous" onClick={() => setActiveCard((i) => (i - 1 + s.cards.length) % s.cards.length)}><ArrowLeft size={14} /></button>
            <button type="button" aria-label="Next" onClick={() => setActiveCard((i) => (i + 1) % s.cards.length)}><ArrowRight size={14} /></button>
          </div>
        </div>
      </section>

      <section className="cp-wander-pkgs">
        <div className="cp-pkg-intro">
          <h3>{s.pkgTitle}</h3>
          <p>{s.pkgCopy}</p>
          <button type="button" className="cp-btn cp-btn-dark">{s.pkgBtn}</button>
        </div>
        {s.packages.map((p, i) => (
          <article key={i} className="cp-pkg-card">
            <span className="cp-pkg-badge"><Compass size={15} /></span>
            <div>
              <h3>{p.title}</h3>
              <p>{p.desc}</p>
            </div>
          </article>
        ))}
      </section>

      <footer className="cp-wander-steps">
        <h3>{s.stepsTitle}</h3>
        <div className="cp-step-row">
          {s.steps.map((st, i) => <span key={i}><b>0{i + 1}</b> {st}</span>)}
        </div>
      </footer>
    </div>
  );
}

function MinimalPage({ template, values, nav }) {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState('All');
  const s = template.sections;
  const leftNav = nav.slice(0, 3);
  const rightNav = nav.slice(3, 6);
  const works = filter === 'All' ? s.works : s.works.filter((w) => w.cat === filter);

  return (
    <div className="cp cp-minimal">
      <section className="cp-min-hero">
        <svg viewBox="0 0 960 360" preserveAspectRatio="xMidYMid slice" className="cp-svg-bg" aria-hidden="true">
          <rect width="960" height="360" fill="#8b8e93" />
          <polygon points="0,360 190,150 370,275 560,120 770,255 960,170 960,360" fill="#46494f" />
          <polygon points="0,360 120,235 310,310 510,195 720,305 960,230 960,360" fill="#23252a" />
        </svg>
        <div className="cp-min-hero-copy">
          <span className="cp-min-eyebrow">{s.eyebrow}</span>
          <h1>{values.headline}</h1>
          <div className="cp-min-rule">{s.tagline}</div>
          <small>{s.submark}</small>
        </div>
      </section>

      <header className="cp-min-nav">
        <nav className="cp-links">{leftNav.map((n, i) => <a key={i} href="#top" onClick={(e) => e.preventDefault()}>{n}</a>)}</nav>
        <span className="cp-monogram">{values.brand.slice(0, 2)}</span>
        <nav className="cp-links">{rightNav.map((n, i) => <a key={i} href="#top" onClick={(e) => e.preventDefault()}>{n}</a>)}</nav>
        <NavToggle links={nav} brand={values.brand} open={open} onMenu={() => setOpen((o) => !o)} />
      </header>

      <section className="cp-min-intro">
        <h2>{s.introHeading}</h2>
        <div className="cp-squiggle" aria-hidden="true">~ ~ ~</div>
        <p>{values.body}</p>
        <div className="cp-min-pillars">
          {s.pillars.map((p, i) => {
            const Icon = MINIMAL_ICONS[i % MINIMAL_ICONS.length];
            return (
              <div key={i} className="cp-min-pillar">
                <Icon size={26} strokeWidth={1.3} />
                <span>{p}</span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="cp-min-dark">
        <div className="cp-min-dark-copy">
          <h2>{s.darkHeading}</h2>
          <p>{s.darkCopy1}</p>
          <p>{s.darkCopy2}</p>
          <button type="button" className="cp-btn cp-btn-light">{values.button}</button>
        </div>
        <div className="cp-badge-grid">
          {s.badges.map((b, i) => <span key={i} className="cp-client-badge">{b}</span>)}
        </div>
      </section>

      <section className="cp-min-quote">
        <blockquote>{s.quote}</blockquote>
        <cite>{s.quoteAuthor}</cite>
        <div className="cp-dots" aria-hidden="true"><span className="is-on" /><span /><span /></div>
      </section>

      <section className="cp-min-work">
        <h2>{s.workTitle}</h2>
        <div className="cp-squiggle" aria-hidden="true">~ ~ ~</div>
        <div className="cp-filter-row">
          {s.filters.map((f) => (
            <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</button>
          ))}
        </div>
        <div className="cp-work-grid">
          {works.map((w, i) => (
            <article key={i} className="cp-work-card" style={{ background: w.tone }}>
              <span>{w.cat}</span>
              <strong>{w.title}</strong>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

const VARIANTS = {
  flowblox: FlowbloxPage,
  bloomfi: BloomfiPage,
  wellness: WellnessPage,
  wander: WanderPage,
  minimal: MinimalPage,
};

export default function CompletePage({ template, values }) {
  const nav = values.nav.split(',').map((s) => s.trim()).filter(Boolean);
  const View = VARIANTS[template.variant] || FlowbloxPage;
  return (
    <div
      className="cp-root"
      style={{
        '--cp-bg': values.background,
        '--cp-surface': values.surface,
        '--cp-primary': values.primary,
        '--cp-accent': values.accent,
        '--cp-ink': values.ink,
        '--cp-r': `${values.radius ?? 16}px`,
      }}
    >
      <View template={template} values={values} nav={nav} />
    </div>
  );
}
