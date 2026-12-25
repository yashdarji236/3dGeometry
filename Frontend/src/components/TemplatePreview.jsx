import Stage from '../three/Stage';
import { buildKeyFor } from '../templates';

export default function TemplatePreview({ template, values, onChange }) {
  return (
    <div className={`tpl tpl-${template.id} layout-${template.layout}`} style={{ '--bg': values.background, '--frame': template.frame }}>
      <Stage id={template.id} values={values} buildKey={buildKeyFor(template, values)} />
      <header className="tpl-head">
        <strong>{values.brand}</strong>
        <nav>{values.nav.split(',').map((n, i) => <span key={i}>{n.trim()}</span>)}</nav>
      </header>
      <div
        key={`${values.textMotion}-${values.textSpeed}`}
        className={`tpl-copy motion-${values.textMotion}`}
        style={{
          translate: `${values.textX}cqw ${values.textY}cqh`,
          scale: String(values.textSize),
          color: values.textColor,
          animationDuration: `${(['float', 'pulse'].includes(values.textMotion) ? 4 : 1.2) / values.textSpeed}s`,
        }}
      >
        <h1>{values.headline}</h1>
        <p>{values.body}</p>
        {template.layout === 'framed' && (
          <input type="range" aria-label="Take the product apart" min="0" max="1.2" step="0.01"
            value={values.explode} onChange={(e) => onChange('explode', Number(e.target.value))} />
        )}
        <button type="button">{values.button}</button>
      </div>
    </div>
  );
}
