import { samples } from '../templates/samples';
import './previewProtection.css';
import useSiteScroll from './useSiteScroll';
import Assets from './Assets';
import { get, set } from 'idb-keyval';
import { savedValues } from '../templates/share';
import { useEffect, useRef, useState, useMemo, useImperativeHandle } from 'react';
import TemplatePreview from './TemplatePreview';
import { defaultsFor, TEXT_CONTROLS } from '../templates';

const fileField = (k) => /Data$|Name$|^materials$|^surface$/.test(k);
const storageKey = (id) => `geokit_template_${id}`;
const LABELS = {
  story: 'First chapter text',second: 'Second chapter title',secondBody: 'Second chapter text',
  flavour: 'Label flavour',
  volume: 'Label detail and volume',
  ctaUrl: 'Action URL',
  formUrl: 'Form POST endpoint',
  forgotUrl: 'Password reset URL',
  socialUrls: 'Provider URLs (comma separated)',
  navUrls: 'Navigation URLs (comma separated)',
  email: 'Contact email',
  title: 'Section headline',
  notes: 'Three descriptions (separate with |)',
  contact: 'Footer action',
  quote: 'Testimonial',
  quote2: 'Second testimonial',
  author: 'Testimonial author',
  steps: 'Steps (comma separated)',
  social: 'Social buttons (comma separated)',
  art: 'Artwork image link',
  brand: 'Brand name',
  nav: 'Menu items',
  headline: 'Headline',
  body: 'Description',
  button: 'Button label',
  badge: 'Badge',
  note: 'Handwritten note',
  media: 'Photo or video links (comma separated)',
};
const PAGE_TABS = [
  ['text', 'Hero'],
  ['sections', 'Sections'],
  ['style', 'Design'],
  ['art', 'Artwork'],
];
const FOOTER_FIELDS = {
  footerLabel: 'Footer label',
  footerTitle: 'Footer headline',
  footerNote: 'Short description',
  contact: 'Contact button text',
  email: 'Contact email',
  ctaUrl: 'Contact URL (overrides email)',
  topLabel: 'Back to top label',
};
const SECTIONS = [
  'parts',
  'notes',
  'optics',
  'opticsBody',
  'aperture',
  'apertureBody',
  'focus',
  'focusBody',
  'items',
  'title',
  'story',
  'contact',
  'email',
];
const ART = ['travel', 'accent', 'highlight', 'zoom', 'tilt', 'motion', 'speed'];
const PAGE_LABELS = {
  ...LABELS,
  notes: 'Step descriptions (separate with |)',
  optics: '02 · Optics heading',
  opticsBody: 'Optics description',
  aperture: '03 · Aperture heading',
  apertureBody: 'Aperture description',
  focus: '04 · Focus heading',
  focusBody: 'Focus description',
  nav: 'Three menu labels',
  items: 'Cards (separate with |)',
  title: 'Section heading',
  story: 'Section description',
  contact: 'Contact heading',
  email: 'Contact email',
};
const PLACEMENT = ['scale', 'posX', 'posY'];
const EFFECTS = ['speed', 'glow'];
const TABS = [
  ['text', 'Text'],
  ['object', '3D object'],
  ['scene', 'Position & motion'],
];

// Which controls each tab shows, split into titled groups.
function groupsFor(tab, controls) {
  const common = [...PLACEMENT, ...EFFECTS];
  const groups =
    tab === 'object'
      ? [
          ['Colors', (c) => c.type === 'color'],
          ['Shape and material', (c) => c.type === 'range' && !common.includes(c.key)],
        ]
      : [
          ['Placement', (c) => PLACEMENT.includes(c.key)],
          ['Motion and light', (c) => EFFECTS.includes(c.key)],
        ];
  return groups.map(([title, match]) => [title, controls.filter(match)]).filter(([, list]) => list.length);
}

function Control({ control: c, value, onChange }) {
  if (c.type === 'select') {
    return (
      <label className="field">
        <span>{c.label}</span>
        <select value={value} onChange={(e) => onChange(c.key, e.target.value)}>
          {c.options.map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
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
      <input
        type={c.type}
        min={c.min}
        max={c.max}
        step={c.step}
        value={value}
        style={isColor ? undefined : { '--fill': `${((value - c.min) / (c.max - c.min)) * 100}%` }}
        onChange={(e) => onChange(c.key, isColor ? e.target.value : Number(e.target.value))}
      />
    </label>
  );
}

export default function Editor({ template, studio, pro }) {
  const protectedPreview = !pro && !samples.includes(template.id);
  const preview = useRef(null);
  useEffect(() => {
    if (!protectedPreview) return;
    const node = preview.current;
    const cover = () => node.classList.add('preview-hidden');
    const restore = () => node.classList.toggle('preview-hidden', document.hidden);
    restore();
    document.addEventListener('visibilitychange', restore);
    window.addEventListener('pagehide', cover);
    window.addEventListener('pageshow', restore);
    return () => {
      document.removeEventListener('visibilitychange', restore);
      window.removeEventListener('pagehide', cover);
      window.removeEventListener('pageshow', restore);
      node.classList.remove('preview-hidden');
    };
  }, [protectedPreview]);
  // `past` holds earlier versions for Undo; `last` merges one drag or typing run into one step.
  const [state, setState] = useState(() => ({
    values: savedValues(template),
    past: [],
    future: [],
    last: null,
  }));
  const [warning, warn] = useState('');
  const [ready, markReady] = useState(template.layout !== 'launch');
  useEffect(() => {
    if (template.layout !== 'launch') return;
    let alive = true;
    get(storageKey(template.id))
      .then((files) => {
        if (alive && files) setState((s) => ({ ...s, values: { ...s.values, ...files } }));
      })
      .catch(() => warn('Browser storage unavailable. Export before leaving.'))
      .finally(() => {
        if (alive) markReady(true);
      });
    return () => {
      alive = false;
    };
  }, [template]);
  const [tab, setTab] = useState('text');
  const panelBody = useRef(null);
  useSiteScroll(panelBody, tab);
  const [replay, setReplay] = useState(0);
  const [compare, setCompare] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [phone, setPhone] = useState(false);
  const { values, past, future } = state;
  const collection = template.layout === 'collection';
  const iris = template.layout === 'iris';
  const chapterLabels =
    template.id === 'iris-01'
      ? {
          optics: 'Assembly heading',
          parts: 'Five parts in order (separate with |)',
          items: 'Five callouts (separate with |)',
          notes: 'Five benefits (separate with |)',
          aperture: 'Aperture heading',
          apertureBody: 'Aperture caption',
          focus: 'Portrait heading',
          focusBody: 'Portrait caption',
        }
      : template.chapters
        ? Object.fromEntries(
            ['optics', 'aperture', 'focus'].flatMap((key, i) => {
              const name = template.chapters[i + 1];
              return [
                [key, `0${i + 2} · ${name} heading`],
                [key + 'Body', name + ' description'],
              ];
            }),
          )
        : {};
  const launch = template.layout === 'launch';
  const page = template.layout === 'kinetic' || launch || iris || collection || template.layout === 'edition';
  const kinetic = template.layout === 'kinetic';
  const tabs = kinetic
    ? [...PAGE_TABS, ['footer', 'Footer']]
    : iris
      ? [
          ['text', 'Intro'],
          ['sections', 'Chapters'],
          ['style', 'Colors'],
          ['art', 'Motion'],
        ]
      : collection
        ? PAGE_TABS.map(([id, label]) => [id, id === 'art' ? 'Photos' : label])
        : page
          ? PAGE_TABS
          : TABS;
  const words = Object.keys(template.text).filter((k) => {
    if (kinetic && (tab === 'footer' || Object.hasOwn(FOOTER_FIELDS, k)))
      return tab === 'footer' && Object.hasOwn(FOOTER_FIELDS, k);
    return !page || SECTIONS.includes(k) === (tab === 'sections');
  });
  const groups = page
    ? [
        [
          iris
            ? tab === 'art'
              ? 'Scroll and model'
              : 'Color palette'
            : tab === 'art'
              ? collection
                ? 'Photos and motion'
                : launch
                  ? '3D product and motion'
                  : 'Illustration and motion'
              : 'Page style',
          template.controls.filter(
            (c) =>
              (iris
                ? c.type === 'range'
                : collection
                  ? c.key.startsWith('photo') || ['focus', 'zoom', 'speed'].includes(c.key)
                  : launch
                    ? !['background', 'ink', 'signal', 'font', 'size', 'composition', 'radius'].includes(
                        c.key,
                      )
                    : ART.includes(c.key)) ===
              (tab === 'art'),
          ),
        ],
      ]
    : groupsFor(tab, template.controls);
  const writing = tab === 'text' || tab === 'sections' || tab === 'footer';
  const defaults = useMemo(() => defaultsFor(template), [template]);

  // Takes one key and value, or an object of several (used when dragging text).
  const change = (key, value) =>
    setState((s) => {
      const patch = typeof key === 'string' ? { [key]: value } : key;
      const step = Object.keys(patch).join();
      return {
        values: { ...s.values, ...patch },
        past: s.last === step ? s.past : [...s.past.slice(-49), s.values],
        last: step,
        future: [],
      };
    });
  useImperativeHandle(studio, () => (ready ? { values, change } : null));
  const endStep = () => setState((s) => ({ ...s, last: null }));
  const undo = () =>
    setState((s) =>
      s.past.length
        ? { values: s.past.at(-1), past: s.past.slice(0, -1), future: [...s.future, s.values], last: null }
        : s,
    );

  const redo = () =>
    setState((s) =>
      s.future.length
        ? { values: s.future.at(-1), past: [...s.past, s.values], future: s.future.slice(0, -1), last: null }
        : s,
    );

  const tabKeys =
    launch && tab === 'art'
      ? [...groups.flatMap(([, list]) => list.map((c) => c.key)), ...Object.keys(defaults).filter(fileField)]
      : page && writing
        ? words
        : tab === 'text'
          ? [...Object.keys(template.text), ...TEXT_CONTROLS.flatMap(([, list]) => list.map((c) => c.key))]
          : groups.flatMap(([, list]) => list.map((c) => c.key));
  const reset = (keys) =>
    setState((s) => ({
      values: { ...s.values, ...Object.fromEntries(keys.map((k) => [k, defaults[k]])) },
      past: [...s.past.slice(-49), s.values],
      last: null,
      future: [],
    }));
  const isChanged = (keys) => keys.some((k) => values[k] !== defaults[k]);

  useEffect(() => {
    if (!ready) return;

    const saved = launch
      ? {
          launchVersion: 2,
          edits: Object.fromEntries(
            Object.entries(values).filter(([k, v]) => !fileField(k) && defaults[k] !== v),
          ),
        }
      : values;
    try {
      localStorage.setItem(storageKey(template.id), JSON.stringify(saved));
    } catch {
      queueMicrotask(() => warn('Storage full. Export before closing this page.'));
    }
  }, [template.id, values, launch, defaults, ready]);
  const { modelData, textureData, logoData, modelName, textureName, logoName, surface, materials } = values;
  useEffect(() => {
    if (launch && ready)
      set(storageKey(template.id), {
        modelData,
        textureData,
        logoData,
        modelName,
        textureName,
        logoName,
        surface,
        materials,
      }).catch(() => warn('Files could not be saved. Download before closing.'));
  }, [
    launch,
    ready,
    template.id,
    modelData,
    textureData,
    logoData,
    modelName,
    textureName,
    logoName,
    surface,
    materials,
  ]);

  const changed = isChanged(Object.keys(defaults));
  const original = compare && changed;
  return (
    <main className={expanded ? 'editor expanded' : 'editor'}>
      <section
        ref={preview}
        className={phone ? 'canvas phone' : 'canvas'}
        data-protected={protectedPreview || undefined}
      >
        <TemplatePreview
          template={template}
          editorTab={tab}
          values={original ? defaults : values}
          onChange={original ? () => {} : change}
          onDragEnd={endStep}
          replay={replay}
        />
        {changed && (
          <button className="compare-design" aria-pressed={original} onClick={() => setCompare(!original)}>
            {original ? 'Return to edits' : 'View original'}
          </button>
        )}
        {protectedPreview && (
          <span aria-hidden="true" className="preview-stamp">
            Tilzo Labs · Preview
          </span>
        )}
      </section>
      <aside onInput={() => setCompare(false)} className="panel" onPointerUp={endStep} onBlur={endStep}>
        <div className="panel-head">
          <h2>{template.name}</h2>
          <div className="view-tools">
            <button className="phone-switch" aria-pressed={phone} onClick={() => setPhone(!phone)}>
              Phone preview
            </button>
            <button aria-pressed={expanded} onClick={() => setExpanded(!expanded)}>
              {expanded ? 'Edit' : 'Expand'}
            </button>
          </div>
        </div>
        <div className={kinetic ? 'tabs with-footer' : 'tabs'}>
          {tabs
            .filter(([id]) => template.layout !== 'auth' || id !== 'scene')
            .map(([id, label]) => (
              <button type="button" key={id} aria-pressed={tab === id} onClick={() => setTab(id)}>
                {label}
              </button>
            ))}
        </div>
        <div className="panel-body" ref={panelBody} key={tab}>
          {warning && <p role="alert">{warning}</p>}
          {launch && tab === 'art' && ready && <Assets values={values} change={change} />}
          {writing ? (
            <fieldset>
              <legend>
                {tab === 'footer'
                  ? 'Footer'
                  : tab === 'sections'
                    ? kinetic
                      ? 'Details'
                      : iris
                        ? 'Scroll chapters'
                        : 'Details and contact'
                    : 'Words'}
              </legend>
              {words.map((key) => (
                <label key={key} className="field">
                  <span>
                    {tab === 'footer'
                      ? FOOTER_FIELDS[key]
                      : launch && key === 'notes'
                        ? 'Three feature descriptions (separate with |)'
                        : launch && key === 'items'
                          ? 'Three features (separate with |)'
                          : template.model && key === 'notes'
                            ? 'Three part descriptions (separate with |)'
                            : (chapterLabels[key] ?? (page ? PAGE_LABELS : LABELS)[key])}
                  </span>
                  {['body', 'items', 'notes', 'story', 'footerNote'].includes(key) || key.endsWith('Body') ? (
                    <textarea rows="4" value={values[key]} onChange={(e) => change(key, e.target.value)} />
                  ) : (
                    <input type="text" value={values[key]} onChange={(e) => change(key, e.target.value)} />
                  )}
                  {template.category === 'SaaS & AI' && key === 'items' && (
                    <small>Separate step headings with | and match their order in the descriptions.</small>
                  )}
                  {collection && key === 'items' && (
                    <small>Use Name / Details for each card. Separate cards with |.</small>
                  )}
                  {tab === 'footer' && key === 'contact' && (
                    <small>
                      Add a URL or email to show this button. Otherwise the footer links to your sections.
                    </small>
                  )}
                  {key === 'formUrl' && (
                    <small>
                      After export, the form posts named fields to your HTTPS or same-site endpoint. Connect
                      your authentication service there.
                    </small>
                  )}
                  {key === 'ctaUrl' && (
                    <small>
                      Use an HTTPS link or a site path. On launch pages this is the final purchase or contact
                      action.
                    </small>
                  )}
                  {key === 'nav' && <small>Separate items with commas.</small>}
                </label>
              ))}
            </fieldset>
          ) : (
            groups.map(([title, list]) => (
              <fieldset key={title}>
                <legend>{title}</legend>
                {list.map((c) => (
                  <Control key={c.key} control={c} value={values[c.key]} onChange={change} />
                ))}
              </fieldset>
            ))
          )}
          {!page &&
            tab === 'text' &&
            TEXT_CONTROLS.filter(([title]) => template.layout !== 'auth' || title === 'Text motion').map(
              ([title, list]) => (
                <fieldset key={title}>
                  <legend>{title}</legend>
                  {list
                    .filter((c) => c.key !== 'loadingWords' || values.textMotion === 'rotate')
                    .map((c) => (
                      <Control key={c.key} control={c} value={values[c.key]} onChange={change} />
                    ))}
                  {title === 'Text motion' && (
                    <button type="button" onClick={() => setReplay((n) => n + 1)}>
                      Replay animation
                    </button>
                  )}
                </fieldset>
              ),
            )}
          {!page && tab === 'text' && template.layout !== 'auth' && (
            <p className="hint">You can also hold the text in the preview and drag it.</p>
          )}
          {tab === 'scene' && !['hero','media'].includes(template.layout) && <p className="hint">Drag the object in the preview to rotate it.</p>}
        </div>
        <div className="panel-foot">
          <button type="button" onClick={undo} disabled={!past.length}>
            Undo
          </button>
          <button type="button" onClick={redo} disabled={!future.length}>
            Redo
          </button>
          <button type="button" onClick={() => reset(tabKeys)} disabled={!isChanged(tabKeys)}>
            Reset this tab
          </button>
          <button
            type="button"
            onClick={() => reset(Object.keys(defaults))}
            disabled={!isChanged(Object.keys(defaults))}
          >
            Reset all
          </button>
        </div>
      </aside>
    </main>
  );
}
