import ResponsiveNav from './ResponsiveNav';
import { useTemplateScroll, scrollView } from './useTemplateScroll';
import { destination } from './links';
import ParticlePage from './ParticlePage';
import { useRef, useState } from 'react';
import Workflow from './Workflow';
import Artwork from './Artwork';
import './edition.css';
import Sculpture from './Sculpture';
import './press.css';

const commissions = {
  orbit: ['knot', 'space-grotesk'],
  fold: ['band', 'dm-serif-display'],
  wave: ['wave', 'cormorant-garamond'],
  grid: ['prism', 'barlow-condensed'],
  stack: ['pleat', 'jetbrains-mono'],
  petal: ['bloom', 'playfair-display'],
  burst: ['pulse', 'dm-serif-display'],
  ribbon: ['silk', 'manrope'],
  peaks: ['wave', 'barlow-condensed'],
  steps: ['band', 'space-grotesk'],
  tunnel: ['coil', 'anton'],
  eclipse: ['shell', 'cormorant-garamond'],
  dots: ['vortex', 'archivo-black'],
  type: ['prism', 'anton'],
  helix: ['vortex', 'playfair-display'],
  mesh: ['knot', 'jetbrains-mono'],
  loops: ['clover', 'space-grotesk'],
  tiles: ['pleat', 'syne'],
  bars: ['pulse', 'barlow-condensed'],
  sun: ['shell', 'dm-serif-display'],
};

export default function Edition(props) {
  return props.template.experience ? <ParticlePage {...props} /> : <OriginalEdition {...props} />;
}

function OriginalEdition({ template, values: v, mini = false }) {
  const root = useRef(null);
  useTemplateScroll(root, mini);
  const [form, face] = commissions[template.artwork];
  const [selection, select] = useState(0);
  const projects = v.items
    .split('|')
    .map((item) => item.trim())
    .filter(Boolean);
  const current = projects[selection] ? selection : 0;
  const startup = !mini && template.category === 'SaaS & AI';
  const nav = v.nav.split(',').slice(0, 3);
  const jump = (i) => scrollView(root.current, { top: root.current.querySelectorAll('section,footer')[i] });
  const style = {
    '--commission': v.font === template.controls.find((c) => c.key === 'font')?.value ? face : undefined,
    background: v.background,
    color: v.ink,
    '--paper': v.background,
    '--ink': v.ink,
    '--accent': v.accent,
    '--radius': v.radius + 'px',
    '--scale': v.size,
    '--zoom': v.zoom,
    '--tilt': v.tilt + 'deg',
    '--duration': 6 / (v.speed || 1) + 's',
  };
  return (
    <div
      ref={root}
      data-print={template.artwork}
      style={style}
      className={'edition ' + v.font + (startup ? ' startup' : '') + (mini ? ' mini' : '')}
    >
      <div className={'cover ' + v.composition}>
        <header>
          <strong>
            <i />
            {v.brand}
          </strong>
          <ResponsiveNav mini={mini}>
            {nav.map((n, i) =>
              mini ? (
                <b key={i}>{n}</b>
              ) : (
                <button key={i} onClick={() => jump(i)}>
                  {n}
                </button>
              ),
            )}
          </ResponsiveNav>
        </header>
        <div className="lead">
          <div className="words">
            <small>{v.badge}</small>
            {mini ? <div className="mini-heading">{v.headline}</div> : <h1>{v.headline}</h1>}
            <p>{v.body}</p>
            {mini ? (
              <b className="action">{v.button} ↗</b>
            ) : (
              <button
                className="action"
                onClick={() => (destination(v.ctaUrl) ? location.assign(destination(v.ctaUrl)) : jump(0))}
              >
                {v.button} ↓
              </button>
            )}
          </div>
          <div className="print">
            <div className={mini || !v.speed ? 'still' : v.motion}>
              {mini ? (
                <Artwork kind={template.artwork} values={v} />
              ) : (
                <Sculpture form={form} paint={v.accent} edge={v.highlight} speed={v.speed} />
              )}
            </div>
          </div>
        </div>
      </div>
      {!mini && (
        <>
          {startup ? (
            <Workflow root={root} kind={template.artwork} values={v} label={nav[0]} />
          ) : (
            <section>
              <small>01 / {nav[0]}</small>
              <div className="folio-index">
                <div>
                  {projects.map((item, i) => (
                    <button type="button" key={i} onClick={() => select(i)} aria-pressed={current === i}>
                      <small>{String(i + 1).padStart(2, '0')}</small>
                      {item}
                      <span>↗</span>
                    </button>
                  ))}
                </div>
                {projects.length > 0 && (
                  <figure key={current} style={{ '--turn': current * 36 + 'deg' }}>
                    <Artwork
                      kind={template.artwork}
                      values={current % 2 ? { ...v, accent: v.highlight, highlight: v.accent } : v}
                    />
                    <figcaption aria-live="polite">{projects[current]}</figcaption>
                  </figure>
                )}
              </div>
            </section>
          )}
          <section className="press-note">
            <small>02 / {nav[1]}</small>
            <h2>{v.title}</h2>
            <p>{v.story}</p>
          </section>
          <footer>
            <small>03 / {nav[2]}</small>
            <h2>{v.contact}</h2>
            <a className="action" href={'mailto:' + encodeURIComponent(v.email.trim()).replace(/%40/g, '@')}>
              {v.email} ↗
            </a>
            <button onClick={() => scrollView(root.current, { top: 0 })}>Back to top ↑</button>
          </footer>
        </>
      )}
    </div>
  );
}
