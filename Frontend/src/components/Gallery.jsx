import { useState } from 'react';
import { TEMPLATES, TEXT_CONTROLS, defaultsFor } from '../templates';

const CATEGORY = { earbuds: 'Product launch', dune: 'Product launch', reactor: '3D showcase', bloom: 'Portfolio' };
const categoryOf = (t) => t.category ?? CATEGORY[t.id] ?? 'Exploded view';
const CATEGORIES = ['All', ...new Set(TEMPLATES.map(categoryOf))];
const SORTS = {
  Featured: (list) => list,
  Newest: (list) => [...list].reverse(),
  'A to Z': (list) => [...list].sort((a, b) => a.name.localeCompare(b.name)),
};

// A prompt for an AI coding tool, built from the template including the user's saved edits.
function promptFor(t) {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(`geokit_template_${t.id}`)) ?? {}; } catch { /* use defaults */ }
  const v = { ...defaultsFor(t), ...saved };
  return [
    `Build a responsive "${t.name}" website hero with React and Three.js.`,
    `Category: ${categoryOf(t)}. Layout: ${t.layout}.`,
    'Page text:', ...Object.keys(t.text).map((k) => `- ${k}: ${v[k]}`),
    '3D scene settings:', ...t.controls.map((c) => `- ${c.label}: ${v[c.key]}`),
    'Text position and motion:', ...TEXT_CONTROLS.flatMap(([, list]) => list).map((c) => `- ${c.label}: ${v[c.key]}`),
    'Let the visitor drag to rotate the 3D object, and respect reduced-motion preferences.',
  ].join('\n');
}

function Card({ template: t }) {
  const [status, setStatus] = useState('Copy prompt');
  const copy = async () => {
    try { await navigator.clipboard.writeText(promptFor(t)); setStatus('Copied'); } catch { setStatus('Copy failed'); }
    setTimeout(() => setStatus('Copy prompt'), 1800);
  };
  return (
    <li className="card">
      <a className="shot" href={`#${t.id}`}>
        <img src={`/previews/${t.id}.jpg`} alt="" loading="lazy" />
        <span>Open and edit</span>
      </a>
      <div>
        <a href={`#${t.id}`}><strong>{t.name}</strong><small>{categoryOf(t)}</small></a>
        <button type="button" onClick={copy} aria-live="polite">{status}</button>
      </div>
    </li>
  );
}

export default function Gallery({ query }) {
  const [sort, setSort] = useState('Featured');
  const [category, setCategory] = useState('All');
  const q = query.trim().toLowerCase();
  const list = SORTS[sort](TEMPLATES.filter((t) => (category === 'All' || categoryOf(t) === category)
    && `${t.name} ${categoryOf(t)} ${t.text.brand}`.toLowerCase().includes(q)));

  return (
    <main className="gallery">
      <section className="hero">
        <h1>3D websites you can make your own</h1>
        <p>Pick a template, change its words and 3D object, then copy the prompt.</p>
        <div className="sorts">
          {Object.keys(SORTS).map((s) => <button type="button" key={s} aria-pressed={sort === s} onClick={() => setSort(s)}>{s}</button>)}
        </div>
      </section>
      <div className="chips">
        {CATEGORIES.map((c) => <button type="button" key={c} aria-pressed={category === c} onClick={() => setCategory(c)}>{c}</button>)}
      </div>
      {list.length ? <ul>{list.map((t) => <Card key={t.id} template={t} />)}</ul>
        : <p className="empty">No templates match. Try another word or choose All.</p>}
      <footer>GeoMotion · {TEMPLATES.length} editable 3D templates</footer>
    </main>
  );
}
