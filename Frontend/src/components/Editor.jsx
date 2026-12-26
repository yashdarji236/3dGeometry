import { useEffect, useState } from 'react';
import TemplatePreview from './TemplatePreview';
import { defaultsFor, TEXT_CONTROLS } from '../templates';

const storageKey = (id) => `geokit_template_${id}`;
const LABELS = { title: 'Artwork headline', quote: 'Testimonial', quote2: 'Second testimonial', author: 'Testimonial author', steps: 'Steps (comma separated)', social: 'Social buttons (comma separated)', art: 'Artwork image link', brand: 'Brand name', nav: 'Menu items', headline: 'Headline', body: 'Description', button: 'Button label', badge: 'Badge', note: 'Handwritten note', media: 'Photo or video links (comma separated)' };
const PLACEMENT = ['scale', 'posX', 'posY'];
const EFFECTS = ['speed', 'glow'];
const TABS = [['text', 'Text'], ['object', '3D object'], ['scene', 'Position & motion']];

// Which controls each tab shows, split into titled groups.
function groupsFor(tab, controls) {
  const common = [...PLACEMENT, ...EFFECTS];
  const groups = tab === 'object'
    ? [['Colors', (c) => c.type === 'color'], ['Shape and material', (c) => c.type === 'range' && !common.includes(c.key)]]
    : [['Placement', (c) => PLACEMENT.includes(c.key)], ['Motion and light', (c) => EFFECTS.includes(c.key)]];
  return groups.map(([title, match]) => [title, controls.filter(match)]).filter(([, list]) => list.length);
}

function load(template) {
  try {
    return { ...defaultsFor(template), ...JSON.parse(localStorage.getItem(storageKey(template.id))) };
  } catch {
    return defaultsFor(template);
  }
}

function Control({ control: c, value, onChange }) {
  if (c.type === 'select') {
    return (
      <label className="field">
        <span>{c.label}</span>
        <select value={value} onChange={(e) => onChange(c.key, e.target.value)}>
          {c.options.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
    );
  }
  if (c.type === 'text') {
    return (
      <label className="field">
        <span>{c.label}</span>
        <input type="text" value={value} onChange={(e) => onChange(c.key, e.target.value)} />
      </label>
    );
  }
  const isColor = c.type === 'color';
  return (
    <label className={`field ${c.type}`}>
      <span>{c.label}</span>
      <span className="val">{isColor ? value.toUpperCase() : Number(value.toFixed(2))}</span>
      <input type={c.type} min={c.min} max={c.max} step={c.step} value={value}
        style={isColor ? undefined : { '--fill': `${((value - c.min) / (c.max - c.min)) * 100}%` }}
        onChange={(e) => onChange(c.key, isColor ? e.target.value : Number(e.target.value))} />
    </label>
  );
}

export default function Editor({ template }) {
  // `past` holds earlier versions for Undo; `last` merges one drag or typing run into one step.
  const [state, setState] = useState(() => ({ values: load(template), past: [], last: null }));
  const [tab, setTab] = useState('text');
  const [replay, setReplay] = useState(0);
  const { values, past } = state;
  const defaults = defaultsFor(template);

  // Takes one key and value, or an object of several (used when dragging text).
  const change = (key, value) => setState((s) => {
    const patch = typeof key === 'string' ? { [key]: value } : key;
    const step = Object.keys(patch).join();
    return {
      values: { ...s.values, ...patch },
      past: s.last === step ? s.past : [...s.past.slice(-49), s.values],
      last: step,
    };
  });
  const endStep = () => setState((s) => ({ ...s, last: null }));
  const undo = () => setState((s) => (s.past.length
    ? { values: s.past.at(-1), past: s.past.slice(0, -1), last: null } : s));

  const tabKeys = tab === 'text'
    ? [...Object.keys(template.text), ...TEXT_CONTROLS.flatMap(([, list]) => list.map((c) => c.key))]
    : groupsFor(tab, template.controls).flatMap(([, list]) => list.map((c) => c.key));
  const reset = (keys) => setState((s) => ({
    values: { ...s.values, ...Object.fromEntries(keys.map((k) => [k, defaults[k]])) },
    past: [...s.past.slice(-49), s.values],
    last: null,
  }));
  const isChanged = (keys) => keys.some((k) => values[k] !== defaults[k]);

  useEffect(() => {
    try { localStorage.setItem(storageKey(template.id), JSON.stringify(values)); } catch { /* storage full or blocked */ }
  }, [template.id, values]);

  return (
    <main className="editor">
      <section className="canvas">
        <TemplatePreview template={template} values={values} onChange={change} onDragEnd={endStep} replay={replay} />
      </section>
      <aside className="panel" onPointerUp={endStep} onBlur={endStep}>
        <div className="panel-head">
          <h2>{template.name}</h2>
        </div>
        <div className="tabs">
          {TABS.filter(([id]) => template.layout !== 'auth' || id !== 'scene').map(([id, label]) => (
            <button type="button" key={id} aria-pressed={tab === id} onClick={() => setTab(id)}>{label}</button>
          ))}
        </div>
        <div className="panel-body" key={tab}>
          {tab === 'text' ? <fieldset><legend>Words</legend>{Object.keys(template.text).map((key) => (
            <label key={key} className="field">
              <span>{LABELS[key]}</span>
              {key === 'body'
                ? <textarea rows="4" value={values[key]} onChange={(e) => change(key, e.target.value)} />
                : <input type="text" value={values[key]} onChange={(e) => change(key, e.target.value)} />}
              {key === 'nav' && <small>Separate items with commas.</small>}
            </label>
          ))}</fieldset> : groupsFor(tab, template.controls).map(([title, list]) => (
            <fieldset key={title}>
              <legend>{title}</legend>
              {list.map((c) => <Control key={c.key} control={c} value={values[c.key]} onChange={change} />)}
            </fieldset>
          ))}
          {tab === 'text' && TEXT_CONTROLS.filter(([title]) => template.layout !== 'auth' || title === 'Text motion').map(([title, list]) => (
            <fieldset key={title}>
              <legend>{title}</legend>
              {list.filter((c) => c.key !== 'loadingWords' || values.textMotion === 'rotate')
                .map((c) => <Control key={c.key} control={c} value={values[c.key]} onChange={change} />)}
              {title === 'Text motion' && <button type="button" onClick={() => setReplay((n) => n + 1)}>Replay animation</button>}
            </fieldset>
          ))}
          {tab === 'text' && template.layout !== 'auth' && <p className="hint">You can also hold the text in the preview and drag it.</p>}
          {tab === 'scene' && <p className="hint">Drag the object in the preview to rotate it.</p>}
        </div>
        <div className="panel-foot">
          <button type="button" onClick={undo} disabled={!past.length}>Undo</button>
          <button type="button" onClick={() => reset(tabKeys)} disabled={!isChanged(tabKeys)}>Reset this tab</button>
          <button type="button" onClick={() => reset(Object.keys(defaults))} disabled={!isChanged(Object.keys(defaults))}>Reset all</button>
        </div>
      </aside>
    </main>
  );
}
