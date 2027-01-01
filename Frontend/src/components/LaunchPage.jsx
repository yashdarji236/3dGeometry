import ResponsiveNav from './ResponsiveNav';
import { useTemplateScroll, scrollView } from './useTemplateScroll';
import ProductDemo from './ProductDemo';
import { destination } from './links';
import { useMemo, useEffect, useRef, useState } from 'react';
import { launchStage } from '../three/launchStage';
import './launch.css';
import './directions.css';
import StagePrint from './StagePrint';
import './campaign.css';
import LaunchArt from './LaunchArt';
import { directions } from '../templates/directions';

function Arrow() {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
      style={{ verticalAlign: 'middle' }}
    >
      <path d="M4 16 16 4 M5 4H16V15" />
    </svg>
  );
}
function Words({ text }) {
  return text.split(/\s+/).map((word, i) => (
    <span key={i} style={{ '--word': i }}>
      {word}{' '}
    </span>
  ));
}
export default function LaunchPage({ template, values: v }) {
  const scroll = useRef(),
    host = useRef(),
    api = useRef();
  const [notice, report] = useState('');
  const [selected, select] = useState(0);
  const compact = v.storyMode !== 'Guided';
  const specs = v.storyMode === 'Specifications';
  const [demo, toggle] = useState(false);
  const [step, setStep] = useState(0);
  const feature = step >= 2 && step <= 4;
  const [turn, setTurn] = useState(0);
  const drag = useRef(null);
  const design = directions[template.id];
  const [finish, setFinish] = useState(0);
  const colors = useMemo(() => [v.primary || v.shell || v.liquid, v.accent, v.ink], [v]);
  const paintKey = v.primary ? 'primary' : v.shell ? 'shell' : 'liquid';
  function begin(e) {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, angle: turn };
  }
  function rotate(e) {
    if (drag.current) setTurn(drag.current.angle + (e.clientX - drag.current.x) * 0.72);
  }
  function end() {
    drag.current = null;
  }

  const nav = v.nav.split(',').map((s) => s.trim());
  const items = Array.from(
    { length: 3 },
    (_, i) => v.items.split('|')[i]?.trim() || template.text.items.split('|')[i],
  );
  const notes = Array.from(
    { length: 3 },
    (_, i) => v.notes.split('|')[i]?.trim() || template.text.notes.split('|')[i],
  );
  const go = (i) => api.current.go(i);
  useTemplateScroll(scroll);
  useEffect(() => {
    const el = scroll.current,
      box = host.current,
      media = matchMedia('(prefers-reduced-motion: reduce)');
    const stage = launchStage(box, template.id, schedule, report);
    box.classList.toggle('launch-fallback', !stage);
    let frame,
      settle,
      values,
      angle = 0,
      progress = 0,
      length = 1;
    function draw() {
      frame = 0;
      if (!values) return;
      const short = values.storyMode !== 'Guided';
      progress = Math.max(0, Math.min(short ? 3 : 5, el.scrollTop / length));
      const chapter = Math.round(progress);
      const active = short && chapter === 3 ? 5 : chapter;
      setStep(active);
      if (active !== 1) toggle(false);
      const p = media.matches ? active : short && progress > 2 ? 2 + 3 * (progress - 2) : progress;
      const { x, y } = stage?.draw(p, values, angle, media.matches) || { x: 0.5, y: 0.45 };
      el.style.setProperty('--lx', x * 100 + '%');
      el.style.setProperty('--phase', p);
      el.style.setProperty('--swell', media.matches ? 0 : Math.sin(Math.PI * progress) ** 2);
      el.style.setProperty('--light', Math.min(1, p / 2));
      el.style.setProperty('--arc', p * 24 + 'deg');
      el.style.setProperty('--drift', Math.sin(p * 1.3) * 6 + '%');
      el.style.setProperty('--ly', y * 100 + '%');
      clearTimeout(settle);
      settle = setTimeout(() => {
        el.style.setProperty('--opacity', 1);
        el.style.setProperty('--progress-shift', '0px');
      }, 190);
      el.style.setProperty('--progress-shift', (chapter - progress) * 48 + 'px');
      el.style.setProperty(
        '--opacity',
        Math.max(0.16, Math.min(1, (0.54 - Math.abs(progress - chapter)) * 5)),
      );
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function measure() {
      if (!values) return;
      length = el.clientHeight * values.travel;
      stage?.resize(box.clientWidth || 1, box.clientHeight || 1);
      el.scrollTop = progress * length;
      schedule();
    }
    const resize = new ResizeObserver(measure);
    resize.observe(box);
    el.addEventListener('scroll', schedule, { passive: true });
    media.addEventListener('change', schedule);
    api.current = {
      update(next, rotation) {
        const old = values;
        values = next;
        angle = rotation;
        if (old && old.storyMode !== next.storyMode) progress = 0;
        if (!old || old.travel !== next.travel || old.storyMode !== next.storyMode) measure();
        if (old) {
          const field = [
            'headline',
            'badge',
            'button',
            'body',
            'items',
            'notes',
            'title',
            'story',
            'contact',
            'email',
          ].find((k) => old[k] !== next[k]);
          if (field) {
            const part = ['notes', 'items'].includes(field);
            const i = part ? next[field].split('|').findIndex((s, i) => s !== old[field].split('|')[i]) : 0;
            this.go(
              part
                ? Math.min(4, 2 + Math.max(0, i))
                : ['contact', 'email'].includes(field)
                  ? 6
                  : ['story', 'title'].includes(field)
                    ? 5
                    : 0,
              true,
            );
          }
        }
        schedule();
      },
      go(i, instant = false) {
        if (values.storyMode !== 'Guided') {
          if (i >= 2 && i <= 4) {
            select(i - 2);
            i = 2;
          } else if (i === 5) i = 3;
        }
        scrollView(el, {
          top: i === 6 ? el.scrollHeight : i * length,
          behavior: instant || media.matches ? 'instant' : 'smooth',
        });
      },
    };
    return () => {
      clearTimeout(settle);
      cancelAnimationFrame(frame);
      el.removeEventListener('scroll', schedule);
      media.removeEventListener('change', schedule);
      resize.disconnect();
      stage?.dispose();
    };
  }, [template.id]);
  useEffect(
    () =>
      api.current.update(
        {
          ...v,
          demo,
          viewAngle: compact && feature ? (selected - 1) * 45 : 0,
          [paintKey]: colors[finish],
          tint: finish ? colors[finish] : null,
        },
        turn,
      ),
    [v, turn, paintKey, colors, finish, demo, compact, feature, selected],
  );

  const field = compact && feature ? selected : step - 2;
  const heading = step === 0 ? v.headline : step === 5 ? v.title : items[field] || v.brand;
  const left = (v.composition !== 'reverse') !== [2, 4].includes(step);
  return (
    <div
      ref={scroll}
      className={'launch-page launch-' + v.font}
      data-design={design.theme}
      data-layout={design.layout}
      data-motion={design.movement}
      tabIndex={0}
      aria-label={template.name + ' launch'}
      style={{
        '--paper': v.background,
        '--design-face': ['sans', 'serif', 'mono', 'display'].includes(v.font) ? 'var(--face)' : v.font,
        '--type-size': design.size + 'cqw',
        '--ink': v.ink,
        '--signal': v.signal,
        '--paint': v.primary || v.shell || v.liquid,
        '--size': v.size,
        '--radius': v.radius + 'px',
        '--length': 100 + (compact ? 300 : 500) * v.travel + '%',
        '--fallback': 'url(/previews/' + template.id + '.jpg)',
      }}
    >
      <div className="launch-track">
        <article className="launch-stage" data-stop={step} data-demo={demo}>
          {notice && <p role="alert">{notice}</p>}
          <LaunchArt theme={design.theme} brand={v.brand} />
          <StagePrint theme={design.theme} />
          <div ref={host} className="launch-object" aria-hidden="true" />
          <header>
            <button className="launch-logo" onClick={() => go(0)}>
              {v.logoData ? (
                <img src={v.logoData} alt="" style={{ maxHeight: '1.6em', maxWidth: '4em' }} />
              ) : (
                <i />
              )}
              {v.brand}
            </button>
            <ResponsiveNav>
              {[0, 1, 6].map((i, k) => (
                <button key={k} onClick={() => go(i)}>
                  {nav[k] || ['Overview', 'Features', 'Contact'][k]}
                  {k === 2 && <Arrow />}
                </button>
              ))}
            </ResponsiveNav>
          </header>
          {step === 1 && !v.modelData && (
            <ProductDemo id={template.id} active={demo} toggle={() => toggle((d) => !d)} />
          )}
          {step === 1 ? (
            <section className="launch-overview">
              <h2>
                <Words text={v.badge} />
              </h2>
              <div>
                {items.slice(0, 3).map((name, i) => (
                  <button key={i} onClick={() => go(i + 2)}>
                    <small>0{i + 1}</small>
                    {name} <Arrow />
                  </button>
                ))}
              </div>
            </section>
          ) : (
            <section key={step} aria-live="polite" className={'launch-copy ' + (left ? 'left' : 'right')}>
              {compact && feature && (
                <div className={specs ? 'spec-stack' : 'story-tabs'}>
                  {items.map((item, i) => (
                    <button key={i} aria-pressed={selected === i} onClick={() => select(i)}>
                      {specs && <small>0{i + 1} / </small>}
                      {item}
                      {specs && selected === i && <span>{notes[i]}</span>}
                    </button>
                  ))}
                </div>
              )}
              {!(specs && feature) && (
                <>
                  <small>
                    {feature
                      ? '0' + (step - 1) + '  /  ' + v.brand
                      : step === 5
                        ? '360°  /  ' + v.brand
                        : v.badge}
                  </small>
                  <h1 style={{ '--letters': Math.max(...heading.split(/\s+/).map((s) => s.length)) }}>
                    <Words text={heading} />
                  </h1>
                  <p>{feature ? notes[field] : step === 5 ? v.story : v.body}</p>
                </>
              )}
              {step === 5 && (
                <div className="launch-finish">
                  <div>
                    {colors.map((color, i) => (
                      <button
                        key={i}
                        style={{ background: color }}
                        aria-label={['Original finish', 'Accent finish', 'Ink finish'][i]}
                        aria-pressed={finish === i}
                        onClick={() => setFinish(i)}
                      />
                    ))}
                  </div>
                  <button aria-label="Turn left" onClick={() => setTurn((t) => t - 45)}>
                    ←
                  </button>
                  <button aria-label="Turn right" onClick={() => setTurn((t) => t + 45)}>
                    →
                  </button>
                </div>
              )}
              <button
                className="launch-action"
                onClick={() =>
                  step === 5 && destination(v.ctaUrl)
                    ? location.assign(destination(v.ctaUrl))
                    : go(compact && feature ? 5 : step + 1)
                }
              >
                {step === 0
                  ? v.button
                  : step === 5
                    ? v.contact
                    : step === 4 || (compact && feature)
                      ? 'Inspect in 3D'
                      : items[field + 1]}{' '}
                <b>↓</b>
              </button>
            </section>
          )}
          {step === 5 && (
            <div
              className="launch-drag"
              aria-label="Drag horizontally to rotate"
              onPointerDown={begin}
              onPointerMove={rotate}
              onPointerUp={end}
              onLostPointerCapture={end}
              onPointerCancel={end}
            >
              <small>↔ Drag to rotate</small>
            </div>
          )}
          {step === 0 && (
            <div className="launch-shortcuts">
              {items.map((name, i) => (
                <button key={i} onClick={() => go(i + 2)}>
                  <b>{design.theme === 'groove' ? ['A1', 'A2', 'B1'][i] : '0' + (i + 1)}</b> {name}
                </button>
              ))}
            </div>
          )}
        </article>
      </div>
      <footer>
        <div>
          <div>
            <small>{v.badge}</small>
            <h2>{v.contact}</h2>
            <a
              href={destination(v.ctaUrl) || 'mailto:' + v.email + '?subject=' + encodeURIComponent(v.brand)}
            >
              {destination(v.ctaUrl) ? v.contact : v.email} <Arrow />
            </a>
          </div>
          <nav>
            <button onClick={() => go(0)}>{nav[0] || 'Overview'}</button>
            <button onClick={() => go(1)}>{nav[1] || 'Features'}</button>
            <button onClick={() => go(5)}>360° view</button>
          </nav>
          <button
            className="launch-top"
            onClick={() => {
              setTurn(0);
              setFinish(0);
              go(0);
            }}
            aria-label="Back to top"
          >
            ↑
          </button>
        </div>
        <strong>{v.brand}</strong>
        <div>
          <small>
            © {new Date().getFullYear()} {v.brand}
          </small>
          <button
            onClick={() => {
              setTurn(0);
              setFinish(0);
              go(0);
            }}
          >
            Replay launch ↑
          </button>
        </div>
      </footer>
    </div>
  );
}
