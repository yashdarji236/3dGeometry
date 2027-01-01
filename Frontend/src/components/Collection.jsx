import ResponsiveNav from './ResponsiveNav';
import { useTemplateScroll, scrollView } from './useTemplateScroll';
import { destination } from './links';
import { useRef, useState } from 'react';
import './collection.css';
import FieldPrint from './FieldPrint';
import './field.css';

const faces = {
  vista: 'space-grotesk',
  postcards: 'cormorant-garamond',
  horizon: 'anton',
  windows: 'dm-serif-display',
  summit: 'manrope',
  folio: 'playfair-display',
  contactsheet: 'jetbrains-mono',
  masthead: 'archivo-black',
  sanctuary: 'manrope',
  sprint: 'barlow-condensed',
  ritual: 'cormorant-garamond',
  tide: 'dm-serif-display',
  garden: 'space-grotesk',
  ledger: 'jetbrains-mono',
  wallet: 'manrope',
  vault: 'playfair-display',
  arc: 'space-grotesk',
  board: 'barlow-condensed',
  dispatch: 'dm-serif-display',
  network: 'space-grotesk',
};

function Photo({ src, mini, variant, index }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="photo" style={{ '--i': index }}>
      <FieldPrint variant={variant} index={index} />
      {!failed && /^https?:\/\//i.test(src) && (
        <img src={src} alt="" loading={mini ? 'lazy' : 'eager'} onError={() => setFailed(true)} />
      )}
    </div>
  );
}

const counts = {
  postcards: 3,
  windows: 3,
  contactsheet: 4,
  folio: 2,
  board: 3,
  arc: 6,
  network: 5,
  ritual: 2,
};
const symbols = { Travel: '✳', Studio: '✦', Wellness: '☼', Fintech: '◈', Teams: '✺' };

function Options({ format, category, items, photo, choose, action }) {
  const [index, setIndex] = useState(0);
  const active = index % items.length;
  const [label, detail] = items[active];
  const next = (delta) => setIndex((active + delta + items.length) % items.length);
  const book = (i) => (
    <button className="go" onClick={() => choose(items[i][0])}>
      {action} →
    </button>
  );
  const info = (i) => (
    <>
      <small>
        {String(i + 1).padStart(2, '0')} / {category}
      </small>
      <h3>{items[i][0]}</h3>
      <p>{items[i][1]}</p>
    </>
  );
  if (format === 'gallery')
    return (
      <div className="carousel">
        {photo(active + 1)}
        <div>
          <small>
            {active + 1} / {items.length}
          </small>
          <h3>{label}</h3>
          <p>{detail}</p>
          {book(active)}
          <div className="arrows">
            <button aria-label="Previous" onClick={() => next(-1)}>
              ←
            </button>
            <button aria-label="Next" onClick={() => next(1)}>
              →
            </button>
          </div>
        </div>
      </div>
    );
  if (format === 'list')
    return (
      <div className="rows">
        {items.map(([name, description], i) => (
          <details key={i} name="collection-item">
            <summary>
              {String(i + 1).padStart(2, '0')} {name}
            </summary>
            <div>
              {photo(i + 1)}
              <div>
                <p>{description}</p>
                {book(i)}
              </div>
            </div>
          </details>
        ))}
      </div>
    );
  if (format === 'panels')
    return (
      <div className="panels">
        <div>
          {items.map(([name], i) => (
            <button key={i} aria-pressed={active === i} onClick={() => setIndex(i)}>
              {name}
            </button>
          ))}
        </div>
        <article>
          {photo(active + 1)}
          <div>
            {info(active)}
            {book(active)}
          </div>
        </article>
      </div>
    );
  return (
    <div className="mosaic">
      {items.map((item, i) => (
        <article key={i}>
          {photo(i + 1)}
          {info(i)}
          {book(i)}
        </article>
      ))}
    </div>
  );
}

export default function Collection({ template, values: v, mini = false }) {
  const root = useRef(null);
  useTemplateScroll(root, mini);
  const [subject, setSubject] = useState('');
  const { variant, category, format } = template;
  const nav = v.nav.split(',').slice(0, 3);
  const items = v.items
    .split('|')
    .filter((x) => x.trim())
    .map((x) => x.split(/\s*\/\s*/, 2));
  const jump = (i) => scrollView(root.current, { top: root.current.querySelectorAll('section,footer')[i] });
  const choose = (name) => {
    setSubject(name);
    jump(2);
  };
  const photo = (i) => {
    const src = v['photo' + i] ?? v.photo0;
    return <Photo variant={variant} index={i} key={i + src} src={src} mini={mini} />;
  };
  const style = {
    '--font': v.font === template.controls.find((c) => c.key === 'font')?.value ? faces[variant] : undefined,
    '--paper': v.background,
    '--ink': v.ink,
    '--pop': v.accent,
    '--r': v.radius + 'px',
    '--size': v.size,
    '--focus': v.focus + '%',
    '--zoom': v.zoom,
    '--pace': v.speed ? 14 / v.speed + 's' : '0s',
  };
  const selected = items.some(([name]) => name === subject) ? subject : '';
  return (
    <div
      className={['collection', variant, v.font, mini ? 'thumbnail' : ''].join(' ')}
      ref={root}
      style={style}
    >
      <div className="front">
        <header>
          <strong>
            {symbols[category]} {v.brand}
          </strong>
          <ResponsiveNav mini={mini}>
            {nav.map((name, i) =>
              mini ? (
                <b key={i}>{name}</b>
              ) : (
                <button key={i} onClick={() => jump(i)}>
                  {name}
                </button>
              ),
            )}
          </ResponsiveNav>
        </header>
        <div className="scene">
          <div className="pictures" aria-hidden="true">
            {Array.from({ length: counts[variant] || 1 }, (_, i) => photo(i))}
            {['garden', 'ledger', 'wallet', 'vault'].includes(variant) && (
              <div className="token" aria-hidden="true">
                {variant === 'wallet' ? (
                  <>
                    <b>{v.brand}</b>
                    <div>•••• 4208</div>
                  </>
                ) : (
                  '✦'
                )}
              </div>
            )}
          </div>
          <div className="intro">
            <small>{v.badge}</small>
            {mini ? <div className="heading">{v.headline}</div> : <h1>{v.headline}</h1>}
            <p>{v.body}</p>
            {mini ? (
              <b className="go">{v.button} →</b>
            ) : (
              <button
                className="go"
                onClick={() => (destination(v.ctaUrl) ? location.assign(destination(v.ctaUrl)) : jump(0))}
              >
                {v.button} →
              </button>
            )}
          </div>
        </div>
      </div>
      {!mini && (
        <>
          <section className="choices">
            <div className="field-title">
              <h2>{nav[0]}</h2>
              <span>
                {v.brand} &nbsp; / &nbsp; {String(items.length).padStart(2, '0')}
              </span>
            </div>
            {items.length > 0 && (
              <Options
                items={items}
                photo={photo}
                format={format}
                category={category}
                choose={choose}
                action={v.contact}
              />
            )}
          </section>
          <section className={'note-block note-' + format}>
            <div>
              <small>02 / {nav[1]}</small>
              <h2>{v.title}</h2>
              <p>{v.story}</p>
              <button className="go" onClick={() => choose('')}>
                {v.contact} →
              </button>
            </div>
            <div className="field-stack">
              {photo(2)}
              {photo(1)}
            </div>
          </section>
          <footer>
            <small>03 / {nav[2]}</small>
            <h2>{v.contact}</h2>
            {selected && <p>{selected}</p>}
            <a
              className="go"
              href={
                'mailto:' +
                encodeURIComponent(v.email.trim()).replace(/%40/g, '@') +
                '?subject=' +
                encodeURIComponent([v.brand, selected].filter(Boolean).join(' — '))
              }
            >
              {v.email} →
            </a>
            <button onClick={() => scrollView(root.current, { top: 0 })}>Back to top ↑</button>
          </footer>
        </>
      )}
    </div>
  );
}
