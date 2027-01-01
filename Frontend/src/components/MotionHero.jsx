import { useRef, useState } from 'react';
import AnimatedText, { Counter, RotatingWords } from './AnimatedText';
import ResponsiveNav from './ResponsiveNav';
import { destination } from './links';
import { scrollView } from './useTemplateScroll';
import './hero.css';
import './optics.css';

const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i));
function Illustration({ id }) {
  let art;
  switch (id) {
    case 'aurora':
      art = (
        <>
          {repeat(96, (i) => (
            <path key={i} transform={'rotate(' + i * 3.75 + ')'} d={i % 8 ? 'M0 -184v6' : 'M0 -184v20'} />
          ))}
          <circle r="138" strokeDasharray="1 6" />
          <circle r="104" />
          <g className="mh-orbit">
            <path fill="var(--accent)" stroke="none" d="M-21 -7L88 -137L21 7L-88 137Z" />
            <circle r="9" fill="var(--paper)" />
          </g>
          <path d="M-200 0H200M0 -200V200" opacity=".45" />
        </>
      );
      break;
    case 'ink':
      art = (
        <g className="mh-pen">
          {repeat(12, (i) => (
            <path
              key={i}
              transform={'rotate(' + i * 2 + ')'}
              d="M-190 120C122 -270 270 -173 35 -12S-100 147 135 7Q181 -13 166 47"
            />
          ))}
        </g>
      );
      break;
    case 'beams':
      art = (
        <g className="mh-orbit">
          {repeat(18, (i) => (
            <path
              key={i}
              transform={'rotate(' + 20 * i + ')'}
              d="M-5 -40L-22 -188L17 -145L6 -40Z"
              fill="currentColor"
              stroke="none"
            />
          ))}
        </g>
      );
      break;
    case 'contour':
      art = (
        <>
          <path strokeDasharray="2 7" d="M-200 -120H200M-200 130H200M-145 -200V200M127 -200V200" />
          <path
            className="mh-route"
            stroke="var(--accent)"
            strokeWidth="4"
            strokeDasharray="9 4"
            d="M-145 130C-85 89 135 126 18 34S-109 -69 -37 -70S40 -14 127 -120"
          />
          {[
            [-145, 130],
            [18, 34],
            [127, -120],
          ].map(([cx, cy], i) => (
            <g key={cx} transform={'translate(' + cx + ' ' + cy + ')'}>
              <circle className="mh-ping" r="22" style={{ animationDelay: -i + 's' }} />
              <circle r="9" fill="var(--accent)" />
            </g>
          ))}
        </>
      );
      break;
    case 'nebula':
      art = (
        <g transform="rotate(-22)">
          <circle className="mh-moon" r="111" fill="var(--paper)" />
          {repeat(4, (i) => (
            <ellipse key={i} rx={150 + 16 * i} ry={40 + i * 6} opacity={1 - i * 0.22} />
          ))}
          <g className="mh-orbit">
            <circle cx="111" r="6" fill="currentColor" />
          </g>
        </g>
      );
      break;
    case 'ripple':
      art = repeat(66, (i) => {
        const h = 8 + Math.sin(i * 0.24) ** 2 * 105 + Math.sin(i * 0.52) ** 2 * 45;
        return (
          <path
            className="mh-level"
            key={i}
            strokeWidth="3.4"
            d={'M' + (6 * i - 195) + ' ' + -h + 'v' + 2 * h}
            style={{ animationDelay: -i * 0.067 + 's' }}
          />
        );
      });
      break;
    case 'neon':
      art = (
        <g transform="rotate(-25)">
          {repeat(3, (i) => (
            <g key={i} transform={'translate(' + (i - 1) * 132 + ' 0)'}>
              <rect width="88" height="88" x="-44" y="-44" rx="22" fill="var(--paper)" />
              <path
                d={['M-20 0H20M0 -20V20', 'M-18 17L18 -17M-18 -17H18V17', 'M-20 0L-6 15L22 -15'][i]}
                strokeWidth="6"
              />
            </g>
          ))}
          <path
            d="M-88 0H-44M44 0H88"
            className="mh-route"
            stroke="var(--accent)"
            strokeDasharray="8 6"
            strokeWidth="4"
          />
        </g>
      );
      break;
    case 'orbs':
      art = (
        <g className="mh-breathe">
          {repeat(18, (i) => (
            <ellipse
              key={i}
              transform={'rotate(' + 20 * i + ')'}
              cy="-89"
              rx="42"
              ry="97"
              strokeWidth=".75"
              fill="var(--primary)"
              fillOpacity=".075"
            />
          ))}
          <circle r="24" fill="var(--accent)" stroke="none" />
        </g>
      );
      break;
    case 'horizon':
      art = repeat(5, (i) => (
        <g key={i} className="mh-stack" style={{ animationDelay: -i * 0.38 + 's' }}>
          <g transform={'translate(0 ' + (i * 42 - 80) + ')'}>
            <path d="M-138 0L0 -68L138 0V20L0 88L-138 20Z" fill="var(--paper)" />
            <path d="M-138 0L0 68L138 0L0 -68Z" fill="var(--primary)" fillOpacity={i === 0 ? 0.8 : 0.35} />
            <path d="M95 31l22 -11" stroke="var(--accent)" strokeWidth="4" />
          </g>
        </g>
      ));
      break;
  }
  return (
    <svg className="mh-art" aria-hidden="true" viewBox="-210 -210 420 420" fill="none" stroke="currentColor">
      {art}
    </svg>
  );
}

export default function MotionHero({ root, template, v, replay, drag, children }) {
  const details = useRef(null);
  const [active, select] = useState(0);
  const [collapsed, collapse] = useState(false);
  const labels = v.nav.split(',').map((n) => n.trim());
  const notes = (v.notes ?? template.text.notes).split('|');
  const links = (v.navUrls || '').split(',');
  const url = destination(v.ctaUrl);
  const go = (top) => scrollView(root.current, { top });
  const visit = (i) => {
    collapse(false);
    select(i);
    go(details.current);
  };
  const index = Math.min(active, labels.length - 1);
  const motion = { effect: v.textMotion, speed: v.textSpeed, delay: v.textDelay };
  const selectable = ['ink', 'neon', 'ripple', 'orbs', 'nebula'].includes(template.id);
  return (
    <div
      ref={root}
      className={'mh mh-' + template.id}
      data-stage-scroll=""
      aria-label={template.name}
      tabIndex={0}
      style={{
        '--paper': v.background,
        '--ink': v.textColor,
        '--primary': v.primary,
        '--accent': v.accent,
        '--pace': Math.max(0.01, v.speed),
        '--play': v.speed ? 'running' : 'paused',
      }}
    >
      <div className="mh-sky">{children}</div>
      <div className="mh-front">
        <header>
          <strong>{v.brand}</strong>
          <ResponsiveNav>
            {labels.map((label, i) =>
              destination(links[i]) ? (
                <a key={i} href={destination(links[i])}>
                  {label}
                </a>
              ) : (
                <button key={i} onClick={() => visit(i)}>
                  {label}
                </button>
              ),
            )}
          </ResponsiveNav>
        </header>
        <div className="mh-layout">
          <Illustration id={template.id} />
          <div
            className={'mh-copy motion-' + v.textMotion}
            key={[v.textMotion, v.textSpeed, v.textDelay, replay].join('/')}
            {...drag}
            style={{
              translate: v.textX + 'cqw ' + v.textY + 'cqh',
              scale: String(v.textSize),
              animationDuration: (['float', 'pulse'].includes(v.textMotion) ? 4 : 1.2) / v.textSpeed + 's',
            }}
          >
            <small>{v.badge}</small>
            {v.textMotion === 'counter' && <Counter speed={v.textSpeed} />}
            {v.textMotion === 'rotate' && <RotatingWords words={v.loadingWords} speed={v.textSpeed} />}
            <h1>
              <AnimatedText text={v.headline} {...motion} />
            </h1>
            <p>{v.body}</p>
            {url ? (
              <a className="mh-action" href={url}>
                {v.button} ↗
              </a>
            ) : (
              <button className="mh-action" onClick={() => visit(0)}>
                {v.button} ↓
              </button>
            )}
          </div>
        </div>
      </div>
      <section ref={details} className="mh-detail">
        <div className="mh-spread">
          <h2>{v.title}</h2>
          <div className="mh-proof" style={{ '--page': index }} aria-hidden="true">
            <Illustration id={template.id} />
          </div>
        </div>
        <div className="mh-entries">
          {labels.map((label, i) => (
            <div key={i} className={i === index && !collapsed ? 'mh-current' : ''}>
              <button
                aria-pressed={selectable ? i === index : undefined}
                aria-expanded={selectable ? undefined : i === index && !collapsed}
                onClick={() => {
                  collapse(!selectable && i === index && !collapsed);
                  select(i);
                }}
              >
                <small>0{i + 1}</small> {label} {!selectable && (i === index && !collapsed ? '−' : '+')}
              </button>
              {!selectable && i === index && !collapsed && <p>{notes[i]}</p>}
            </div>
          ))}
        </div>
        {selectable && (
          <p className="mh-note" aria-live="polite" key={index}>
            {notes[index]}
          </p>
        )}
      </section>
      <footer>
        <strong>{v.brand}</strong>
        <a href={url || 'mailto:?subject=' + encodeURIComponent(v.brand)}>{v.contact} ↗</a>
        <button onClick={() => go(0)}>Back to top ↑</button>
      </footer>
    </div>
  );
}
