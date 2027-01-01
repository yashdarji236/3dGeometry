import { useRef, useState } from 'react';
import ResponsiveNav from './ResponsiveNav';
import AnimatedText, { Counter, RotatingWords } from './AnimatedText';
import { scrollView } from './useTemplateScroll';
import { destination } from './links';
import { Print } from './MediaStage';
import './exhibit.css';
import StagePrint from './StagePrint';
import './exposure.css';
const prints = {
  watch: 'tempo',
  lens: 'film',
  headphones: 'sonic',
  phone: 'matrix',
  speaker: 'pop',
  pen: 'press',
  keyswitch: 'draft',
  grinder: 'groove',
  bulb: 'lunar',
  wheel: 'track',
  drone: 'portal',
};

export default function Exhibit({ root, template, v, drag, replay, children }) {
  const creator = template.layout === 'media';
  const chapters = useRef([]);
  const [selected, setSelected] = useState(0);
  const labels = v.nav.split(',').map((n) => n.trim());
  const notes = (v.notes ?? template.text.notes).split('|');
  const links = (v.navUrls || '').split(',');
  const gallery = (v.media || '')
    .split(',')
    .map((n) => n.trim())
    .filter(Boolean);
  const index = Math.min(selected, labels.length - 1);
  const jump = (i) => {
    setSelected(i);
    scrollView(root.current, { top: chapters.current[creator ? 0 : i] });
  };
  const url = destination(v.ctaUrl);
  return (
    <div
      className={'ex ex-' + template.id + (creator ? ' ex-creator' : ' ex-product')}
      ref={root}
      tabIndex={0}
      aria-label={template.name}
      data-stage-scroll=""
      style={{ '--paper': v.background, '--ink': v.textColor, '--accent': v.accent }}
    >
      <div className="ex-track">
        {!creator && (
          <div className="ex-pin">
            <div className="ex-object">
              <StagePrint theme={prints[template.id]} />
              {children}
            </div>
          </div>
        )}
        <div className="ex-first">
          <header>
            <strong>{v.brand}</strong>
            <ResponsiveNav>
              {labels.map((label, i) =>
                destination(links[i]) ? (
                  <a key={i} href={destination(links[i])}>
                    {label}
                  </a>
                ) : (
                  <button key={i} onClick={() => jump(i)}>
                    {label}
                  </button>
                ),
              )}
            </ResponsiveNav>
          </header>
          {creator && children}
          <div
            className={'ex-copy motion-' + v.textMotion}
            key={[replay, v.textMotion, v.textSpeed, v.textDelay].join('/')}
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
              <AnimatedText text={v.headline} effect={v.textMotion} speed={v.textSpeed} delay={v.textDelay} />
            </h1>
            <p>{v.body}</p>
            {url ? (
              <a className="ex-go" href={url}>
                {v.button} ↗
              </a>
            ) : (
              <button className="ex-go" onClick={() => jump(0)}>
                {v.button} ↓
              </button>
            )}
          </div>
        </div>
        {creator ? (
          <section
            className="ex-work"
            ref={(n) => {
              chapters.current[0] = n;
            }}
          >
            <div className="ex-print" key={index}>
              <span className="ex-caption">
                {v.brand} &nbsp; / &nbsp; {String(index + 1).padStart(2, '0')}
              </span>
              <Print design={template.id} i={index} src={gallery[index % gallery.length]} />
            </div>
            <div>
              {labels.map((label, i) => (
                <button aria-pressed={index === i} key={i} onClick={() => setSelected(i)}>
                  <small>0{i + 1}</small> {label} <span>{index === i ? '●' : '○'}</span>
                </button>
              ))}
              <p key={index} aria-live="polite">
                {notes[index]}
              </p>
            </div>
          </section>
        ) : (
          labels.map((label, i) => (
            <section
              key={i}
              className="ex-step"
              ref={(n) => {
                chapters.current[i] = n;
              }}
            >
              <div>
                <div className="ex-detail-print">
                  <StagePrint theme={prints[template.id]} />
                </div>
                <small>
                  0{i + 1} / 0{labels.length}
                </small>
                <h2>{label}</h2>
                <p>{notes[i]}</p>
                <button
                  onClick={() => (i + 1 < labels.length ? jump(i + 1) : scrollView(root.current, { top: 0 }))}
                >
                  {i + 1 < labels.length ? labels[i + 1] + ' ↓' : 'Start again ↑'}
                </button>
              </div>
            </section>
          ))
        )}
      </div>
      <footer>
        <strong>{v.brand}</strong>
        <a href={url || 'mailto:' + encodeURIComponent(v.email || '').replace('%40', '@')}>{v.contact} ↗</a>
        <button onClick={() => scrollView(root.current, { top: 0 })}>Back to top ↑</button>
      </footer>
    </div>
  );
}
