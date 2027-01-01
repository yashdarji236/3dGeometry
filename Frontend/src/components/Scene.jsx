import './film.css';
import ResponsiveNav from './ResponsiveNav';
import { useTemplateScroll, scrollView } from './useTemplateScroll';
import { destination } from './links';
import { useRef } from 'react';
import AnimatedText, { Counter, RotatingWords } from './AnimatedText';
import MotionHero from './MotionHero';
import Exhibit from './Exhibit';
import MediaStage from './MediaStage';

import Stage from '../three/Stage';
const buildKeyFor = (t, v) =>
  t.controls
    .filter((c) => !c.live)
    .map((c) => v[c.key])
    .join('|');

const clamp = (n) => Math.round(Math.max(-60, Math.min(60, n)) * 10) / 10;

export default function Scene({ template, values, onChange, onDragEnd, replay }) {
  const scroll = useRef(null);
  const progress = useTemplateScroll(scroll);
  const drag = useRef(null);
  const animated = (text) => (
    <AnimatedText text={text} effect={values.textMotion} speed={values.textSpeed} delay={values.textDelay} />
  );

  // Hold the text block with the cursor (or a finger) to move it.
  const start = (e) => {
    if (e.button !== 0 || ['INPUT', 'BUTTON', 'A'].includes(e.target.tagName)) return;
    const box = e.currentTarget.parentElement;
    const css = getComputedStyle(box);
    drag.current = {
      x: e.clientX,
      y: e.clientY,
      textX: values.textX,
      textY: values.textY,
      w: box.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight),
      h: box.clientHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom),
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e) => {
    const d = drag.current;
    if (!d) return;
    onChange({
      textX: clamp(d.textX + ((e.clientX - d.x) / d.w) * 100),
      textY: clamp(d.textY + ((e.clientY - d.y) / d.h) * 100),
    });
  };
  const stop = () => {
    if (!drag.current) return;
    drag.current = null;
    onDragEnd();
  };

  const stage = (
    <Stage
      track={template.film?.camera}
      progress={progress}
      id={template.id}
      values={values}
      buildKey={buildKeyFor(template, values)}
    />
  );
  if (['hero', 'media', 'framed'].includes(template.layout)) {
    const Page = template.layout === 'hero' ? MotionHero : Exhibit;
    return (
      <Page
        root={scroll}
        template={template}
        v={values}
        replay={replay}
        drag={{ onPointerDown: start, onPointerMove: move, onPointerUp: stop, onPointerCancel: stop }}
      >
        {template.layout === 'media' ? (
          <MediaStage design={template.id} values={values} progress={progress} />
        ) : (
          stage
        )}
      </Page>
    );
  }

  const v = values;
  const jump = (i) =>
    scrollView(scroll.current, { top: scroll.current.querySelectorAll('section,footer')[i] });
  const links = v.navUrls?.split(',') || [];
  const address = destination(v.ctaUrl);
  const labels = v.nav.split(',');
  return (
    <div
      ref={scroll}
      data-stage-scroll=""
      tabIndex={0}
      aria-label={template.name}
      className={'film film-' + template.layout}
      data-track={template.film.camera}
      style={{
        '--paper': v.background,
        '--ink': v.textColor,
        '--accent': v.accent,
        '--face': template.film.face,
        '--letter': Math.min(8.9, 77 / Math.max(...v.headline.split(/\s/).map((s) => s.length), 1)) + 'cqw',
      }}
    >
      <div className="film-back">{stage}</div>
      <div className="film-cover">
        <header>
          <strong>{v.brand}</strong>
          <ResponsiveNav>
            {labels.map((n, i) =>
              destination(links[i]) ? (
                <a key={i} href={destination(links[i])}>
                  {n}
                </a>
              ) : (
                <button key={i} onClick={() => jump(Math.min(2, i))}>
                  {n}
                </button>
              ),
            )}
          </ResponsiveNav>
        </header>
        <div
          className={'film-title motion-' + v.textMotion}
          key={[v.textMotion, v.textSpeed, v.textDelay, replay].join('-')}
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={stop}
          onPointerCancel={stop}
          style={{
            translate: v.textX + 'cqw ' + v.textY + 'cqh',
            scale: v.textSize,
            animationDuration:
              v.textMotion === 'none'
                ? undefined
                : (['float', 'pulse'].includes(v.textMotion) ? 4 : 1.2) / v.textSpeed + 's',
          }}
        >
          <small>{v.badge}</small>
          {v.textMotion === 'counter' && <Counter speed={v.textSpeed} />}
          {v.textMotion === 'rotate' && <RotatingWords words={v.loadingWords} speed={v.textSpeed} />}
          <h1>{animated(v.headline)}</h1>
          <p>{animated(v.body)}</p>
          {address ? (
            <a className="film-next" href={address}>
              {v.button} ↗
            </a>
          ) : (
            <button className="film-next" onClick={() => jump(0)}>
              {v.button} ↓
            </button>
          )}
        </div>
      </div>
      {[
        [v.title, v.story],
        [v.second, v.secondBody],
      ].map(([title, body], i) => (
        <section key={i}>
          <div>
            <small>
              0{i + 1} &nbsp;/&nbsp; {labels[i]}
            </small>
            <h2>{title}</h2>
            <p>{body}</p>
            <button className="film-next" onClick={() => jump(i + 1)}>
              {i === 0 ? v.second : v.contact} ↓
            </button>
          </div>
        </section>
      ))}
      <footer>
        <strong>{v.brand}</strong>
        <a href={address || 'mailto:' + encodeURIComponent(v.email).replace('%40', '@')}>{v.contact} ↗</a>
        <button onClick={() => scrollView(scroll.current, { top: 0 })}>Back to top ↑</button>
      </footer>
    </div>
  );
}
