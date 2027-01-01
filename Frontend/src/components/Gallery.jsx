import useSiteScroll from './useSiteScroll';
import { samples } from '../templates/samples';
import { Spotlight, Reviews } from './Storefront';
import { fetchStore } from '../api/client';
import { useState, useEffect, useRef } from 'react';
import Collection from './Collection';
import { defaultsFor, TEMPLATES } from '../templates';
import { categoryOf, promptFor } from '../templates/share';

const CATEGORIES = [
  'All',
  ...new Set([
    'Product launch',
    '3D showcase',
    'Travel',
    'Studio',
    'Wellness',
    'Fintech',
    'Teams',
    'SaaS & AI',
    'Portfolio',
    ...TEMPLATES.map(categoryOf),
  ]),
];
const highlights = [
  'phono',
  'iris-01',
  'can',
  'tessera',
  'dune',
  'parallax-lab',
  'edition-camera',
  'strata',
  'solenne',
  'fleur',
];
const starters = ['can', 'bloom', 'auth-tabs', 'watch', 'reactor'];
const rank = (list, ids) => [
  ...ids.map((id) => list.find((t) => t.id === id)).filter(Boolean),
  ...list.filter((t) => !ids.includes(t.id)),
];
const SORTS = {
  Featured: (list) => rank(list, highlights),
  'Free starters': (list) =>
    rank(
      list.filter((t) => samples.includes(t.id)),
      starters,
    ),
  Newest: (list) => [...list].reverse(),
  Popular: (list, ids) =>
    rank(
      list.filter((t) => ids.includes(t.id)),
      ids,
    ),
  'A to Z': (list) => [...list].sort((a, b) => a.name.localeCompare(b.name)),
};

function Card({ template: t }) {
  const [playing, play] = useState(false);
  const start = () => {
    if (t.layout === 'kinetic' && !matchMedia('(prefers-reduced-motion: reduce)').matches) play(true);
  };
  const [status, setStatus] = useState('Copy prompt');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(promptFor(t));
      setStatus('Copied');
    } catch {
      setStatus('Copy failed');
    }
    setTimeout(() => setStatus('Copy prompt'), 1800);
  };
  return (
    <li className="card">
      <a
        onMouseEnter={start}
        onMouseLeave={() => play(false)}
        onFocus={start}
        onBlur={() => play(false)}
        aria-label={`Edit ${t.name}`}
        className="shot"
        href={`#${t.id}`}
      >
        {t.layout === 'collection' ? (
          <div inert aria-hidden="true">
            <Collection mini template={t} values={defaultsFor(t)} />
          </div>
        ) : (
          <img draggable="false" src={`/previews/${t.id}.jpg`} alt="" loading="lazy" />
        )}
        {playing && <video playsInline muted loop autoPlay src={'/reels/' + t.id + '.webm'} />}
        <b className={'access ' + (samples.includes(t.id) ? 'free' : '')}>
          {samples.includes(t.id) ? 'Free HTML' : 'Pro'}
        </b>
        <span>Open and edit</span>
      </a>
      <div>
        <a href={`#${t.id}`}>
          <strong>{t.name}</strong>
          <small>
            {categoryOf(t)}
            {samples.includes(t.id) ? ' · Free HTML' : ''}
          </small>
        </a>
        <button type="button" onClick={copy} aria-live="polite">
          {status}
        </button>
      </div>
    </li>
  );
}

export default function Gallery({ query, user }) {
  const smooth = useSiteScroll();
  const library = useRef(null);
  function browse() {
    if (smooth.current)
      smooth.current.scrollTo(library.current, { offset: -document.querySelector('.bar').offsetHeight });
    else library.current.scrollIntoView();
    library.current.focus({ preventScroll: true });
  }
  const [store, update] = useState({ reviews: [], popular: [] });
  function reload() {
    fetchStore()
      .then(update)
      .catch(() => {});
  }
  useEffect(() => {
    reload();
  }, []);
  const [sort, setSort] = useState('Featured');
  const [category, setCategory] = useState('All');
  const q = query.trim().toLowerCase();
  const list = SORTS[sort](
    TEMPLATES.filter(
      (t) =>
        (category === 'All' || categoryOf(t) === category) &&
        `${t.name} ${categoryOf(t)} ${t.text.brand} ${t.text.badge ?? ''} ${t.text.headline} ${t.text.body}`
          .toLowerCase()
          .includes(q),
    ),
    store.popular,
  );

  return (
    <main className="gallery">
      {!q && <Spotlight browse={browse} />}
      <div className="library-head" ref={library} tabIndex={-1}>
        <h2>
          {q ? 'Search results' : 'Template library'} <sup>{list.length}</sup>
        </h2>
        <div className="sorts">
          {Object.keys(SORTS)
            .filter((s) => s !== 'Popular' || store.popular.length)
            .map((s) => (
              <button type="button" key={s} aria-pressed={sort === s} onClick={() => setSort(s)}>
                {s}
              </button>
            ))}
        </div>
      </div>
      <div className="chips">
        {CATEGORIES.map((c) => (
          <button type="button" key={c} aria-pressed={category === c} onClick={() => setCategory(c)}>
            {c}
          </button>
        ))}
      </div>
      {list.length ? (
        <ul>
          {list.map((t) => (
            <Card key={t.id} template={t} />
          ))}
        </ul>
      ) : (
        <p className="empty">No templates match. Try another word or choose All.</p>
      )}
      <Reviews user={user} reviews={store.reviews} reload={reload} />
      <footer className="storelinks">
        <strong>Tilzo Labs</strong>{' '}
        <button onClick={() => (smooth.current ? smooth.current.scrollTo(0) : window.scrollTo(0, 0))}>
          Back to top ↑
        </button>
        {['License', 'Terms', 'Privacy', 'Refunds'].map((name) => (
          <a key={name} href={'/' + name.toLowerCase() + '.html'}>
            {name}
          </a>
        ))}
      </footer>
    </main>
  );
}
