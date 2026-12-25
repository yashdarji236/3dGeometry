import { useEffect, useState } from 'react';
import TemplatePreview from './TemplatePreview';
import { defaultsFor } from '../templates';

const storageKey = (id) => `geokit_template_${id}`;
const LABELS = { brand: 'Brand', nav: 'Menu items (comma separated)', headline: 'Headline', body: 'Description', button: 'Button' };

function load(template) {
  try {
    return { ...defaultsFor(template), ...JSON.parse(localStorage.getItem(storageKey(template.id))) };
  } catch {
    return defaultsFor(template);
  }
}

export default function Editor({ template }) {
  const [values, setValues] = useState(() => load(template));
  const [tab, setTab] = useState('object');
  const [showRef, setShowRef] = useState(false);
  const change = (key, value) => setValues((v) => ({ ...v, [key]: value }));

  useEffect(() => {
    try { localStorage.setItem(storageKey(template.id), JSON.stringify(values)); } catch { /* storage full or blocked */ }
  }, [template.id, values]);

  return (
    <main className="editor">
      <section className="canvas">
        <TemplatePreview template={template} values={values} onChange={change} />
        {showRef && <img className="ref" src={`/refs/${template.id}.jpg`} alt="Reference for this template" />}
      </section>
      <aside className="panel">
        <h2>{template.name}</h2>
        <div className="tabs">
          <button type="button" aria-pressed={tab === 'object'} onClick={() => setTab('object')}>3D object</button>
          <button type="button" aria-pressed={tab === 'text'} onClick={() => setTab('text')}>Page text</button>
        </div>
        {tab === 'text'
          ? Object.keys(template.text).map((key) => (
            <label key={key}>{LABELS[key]}
              <textarea rows={key === 'body' ? 3 : 1} value={values[key]} onChange={(e) => change(key, e.target.value)} />
            </label>
          ))
          : template.controls.map((c) => (
            <label key={c.key} className={c.type}>{c.label}
              <input type={c.type} min={c.min} max={c.max} step={c.step} value={values[c.key]}
                onChange={(e) => change(c.key, c.type === 'range' ? Number(e.target.value) : e.target.value)} />
            </label>
          ))}
        <button type="button" onClick={() => setShowRef((s) => !s)}>{showRef ? 'Hide reference' : 'Compare with reference'}</button>
        <button type="button" onClick={() => setValues(defaultsFor(template))}>Reset template</button>
      </aside>
    </main>
  );
}
