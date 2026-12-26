import { useRef } from 'react';
import AnimatedText, { Counter, RotatingWords } from './AnimatedText';
import './hero.css';
import './media.css';
import MediaStage from './MediaStage';
import AuthStage from './AuthStage';
import Stage from '../three/Stage';
import { buildKeyFor } from '../templates';

const clamp = (n) => Math.round(Math.max(-60, Math.min(60, n)) * 10) / 10;
const fill = (value, min, max) => ({ '--fill': `${((value - min) / (max - min)) * 100}%` });

export default function TemplatePreview({ template, values, onChange, onDragEnd, replay }) {
  const drag = useRef(null);
  const animated = (text) => <AnimatedText text={text} effect={values.textMotion} speed={values.textSpeed} delay={values.textDelay} />;

  // Hold the text block with the cursor (or a finger) to move it.
  const start = (e) => {
    if (e.button !== 0 || e.target.tagName === 'INPUT') return;
    const box = e.currentTarget.parentElement;
    const css = getComputedStyle(box);
    drag.current = {
      x: e.clientX, y: e.clientY, textX: values.textX, textY: values.textY,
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

  if (template.layout === 'auth') return <AuthStage template={template} values={values} replay={replay} />;

  return (
    <div className={`tpl tpl-${template.id} layout-${template.layout}`} style={{ '--bg': values.background, '--frame': template.frame, '--accent': values.accent, ...(template.layout === 'media' && { background: values.background, color: values.textColor }) }}>
      {template.layout === 'media'
        ? <MediaStage design={template.id} values={values} />
        : <Stage id={template.id} values={values} buildKey={buildKeyFor(template, values)} />}
      {template.layout === 'media' && values.note && <div className="note">{values.note}</div>}
      <header className="tpl-head">
        <strong>{values.brand}</strong>
        <nav>{values.nav.split(',').map((n, i) => <span key={i}>{n.trim()}</span>)}</nav>
        {template.layout === 'media' && <div className="tpl-actions"><span>Log in</span><b>Sign up</b></div>}
        {template.layout === 'hero' && <div className="tpl-actions"><span>Login</span><b>{values.button}</b></div>}
      </header>
      <div
        key={`${values.textMotion}-${values.textSpeed}-${values.textDelay}-${replay}`}
        className={`tpl-copy motion-${values.textMotion}`}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={stop}
        onPointerCancel={stop}
        style={{
          translate: `${values.textX}cqw ${values.textY}cqh`,
          scale: String(values.textSize),
          color: values.textColor,
          animationDuration: `${(['float', 'pulse'].includes(values.textMotion) ? 4 : 1.2) / values.textSpeed}s`,
        }}
      >
        {template.layout === 'media' && values.badge && <span className="badge">{values.badge}</span>}
        {values.textMotion === 'counter' && <Counter speed={values.textSpeed} />}
        {values.textMotion === 'rotate' && <RotatingWords words={values.loadingWords} speed={values.textSpeed} />}
        <h1>{animated(values.headline)}</h1>
        <p>{animated(values.body)}</p>
        {template.layout === 'framed' && (
          <input type="range" aria-label="Take the product apart" min="0" max="1.2" step="0.01"
            value={values.explode} style={fill(values.explode, 0, 1.2)} onChange={(e) => onChange('explode', Number(e.target.value))} />
        )}
        <button type="button">{values.button}</button>
      </div>
    </div>
  );
}
