import ResponsiveNav from './ResponsiveNav';
import { useTemplateScroll, scrollView } from './useTemplateScroll';
import { destination } from './links';
import { useEffect, useRef, useState } from 'react';
import { createLens, portraitPose, ramp } from '../three/iris';
import portrait from './photographer-clean.webp?inline';

const stops = [0, 1.96, 3, 4, 5, 6, 7, 8.55, 10];
const navigation = [0, 1, 2, 7, 8];
const fields = [
  ['headline', 'body'],
  ['optics', 'parts', 'items', 'separation'],
  ['notes'],
  [],
  [],
  [],
  [],
  ['aperture', 'apertureBody', 'opening'],
  ['focus', 'focusBody', 'button'],
];
const split = (s) => s.split('|').map((x) => x.trim());

export default function LensStory({ template, values: v }) {
  const root = useRef(),
    stage = useRef(),
    siteFooter = useRef(),
    api = useRef();
  const [step, setStep] = useState(0);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const names = split(v.parts),
    labels = split(v.items),
    notes = split(v.notes);
  const chapter = step < 2 ? step : step < 7 ? 2 : step - 4;
  const go = (i) => api.current.go(i);
  useTemplateScroll(root);
  useEffect(() => {
    const el = root.current,
      box = stage.current;
    const model = createLens(box);
    box.classList.toggle('schematic', !model);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let values,
      frame,
      progress = 0;
    const css = (k, n) => el.style.setProperty('--' + k, n);
    const arrows = Array.from(el.querySelectorAll('.lens-leader'));
    const storySpan = () => {
      const fh = siteFooter.current?.offsetHeight || 0;
      return Math.max(1, el.scrollHeight - fh - el.clientHeight);
    };
    function draw() {
      frame = 0;
      if (!values) return;
      progress = Math.min(10, Math.max(0, (10 * el.scrollTop) / storySpan()));
      const step = stops.reduce(
        (best, n, i) => (Math.abs(n - progress) < Math.abs(stops[best] - progress) ? i : best),
        0,
      );
      setStep(step);
      const p = reduced.matches ? stops[step] : progress;
      const white = ramp(p, 0.08, 0.83) * (1 - ramp(p, 2.14, 2.85));
      css('paper', white * 100 + '%');
      css('intro', 1 - ramp(p, 0, 0.64));
      css('diagram', ramp(p, 1.15, 1.5) * (1 - ramp(p, 2.04, 2.35)));
      css('pupil', step === 7 ? values.opening : 1);
      const through = step >= 2 && step <= 6;
      const t = p - stops[step];
      css('reading', through ? ramp(t, -0.5, -0.24) * (1 - ramp(t, 0.31, 0.5)) : 0);
      css('shade', ramp(p, 2.54, 2.92) * (1 - ramp(p, 7.3, 7.68)));
      css('flight', p - 3);
      css('expand', ramp(p, 0.65, 1.65) * (1 - ramp(p, 2.05, 2.77)));
      css('slide', (1 - ramp(t, -0.46, -0.06)) * 18 + 'px');
      css('iris', ramp(p, 7.94, 8.34) * (1 - ramp(p, 8.85, 9.16)));
      css('crimson', ramp(p, 8.88, 9.68) * 100 + '%');
      css('photo', ramp(p, 9.12, 9.87));
      css('caption', ramp(p, 9.57, 10));
      css('visible', (1 - ramp(p, 7.59, 7.84) + ramp(p, 7.85, 8.11)) * (1 - ramp(p, 9.38, 9.99)));
      const aspect = box.clientWidth / box.clientHeight;
      const vertical = aspect < 1.15;
      el.classList.toggle('lens-vertical', vertical);
      const pose = portraitPose(aspect, p);
      css('height', pose.size * box.clientHeight + 'px');
      css('photo-x', 50 * (1 + pose.x / aspect) + '%');
      css('photo-y', 50 * (1 - pose.y) + '%');
      css('origin-x', pose.u * 100 + '%');
      css('origin-y', pose.v * 100 + '%');
      css('photo-scale', pose.zoom);
      const points = model?.draw(p, values);
      if (p < 1.12 || p > 2.37) return;
      arrows.forEach((node, i) => {
        const side = i % 2 === 0 ? -1 : 1;
        const x = points ? (1 + points[i].x) * 50 : vertical ? 50 : 12 + i * 19;
        const y = points ? (1 - points[i].y) * 50 : vertical ? 12 + i * 19 : 50;
        const show = ramp(p, 1.19 + i * 0.11, 1.48 + i * 0.11);
        node.style.setProperty('--draw', show);
        node.style.left = (vertical ? 50 + side * 31 : x) + '%';
        node.style.top = (vertical ? y : 50 + side * 35) + '%';
      });
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function restore() {
      model?.resize(box.clientWidth || 1, box.clientHeight || 1);
      el.scrollTop = (progress / 10) * storySpan();
      schedule();
    }
    const observer = new ResizeObserver(restore);
    observer.observe(box);
    el.addEventListener('scroll', schedule, { passive: true });
    reduced.addEventListener('change', schedule);
    api.current = {
      go(i) {
        scrollView(el, {
          top: (stops[i] / 10) * storySpan(),
          behavior: reduced.matches ? 'instant' : 'smooth',
        });
      },
      update(next) {
        if (values) {
          if (values.distance !== next.distance) restore();
          const target = fields.findIndex((keys) => keys.some((k) => values[k] !== next[k]));
          if (target >= 0) this.go(target);
        }
        values = next;
        schedule();
      },
    };
    return () => {
      observer.disconnect();
      reduced.removeEventListener('change', schedule);
      el.removeEventListener('scroll', schedule);
      cancelAnimationFrame(frame);
      model?.dispose();
    };
  }, []);
  useEffect(() => api.current.update(v), [v]);
  const tiltFooter = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    e.currentTarget.style.setProperty('--tilt-x', (0.5 - y) * 7 + 'deg');
    e.currentTarget.style.setProperty('--tilt-y', (x - 0.5) * 6 + 'deg');
    e.currentTarget.style.setProperty('--glow-x', x * 100 + '%');
  };
  const resetFooter = (e) => {
    e.currentTarget.style.setProperty('--tilt-x', '0deg');
    e.currentTarget.style.setProperty('--tilt-y', '0deg');
    e.currentTarget.style.setProperty('--glow-x', '50%');
  };
  return (
    <div
      ref={root}
      className="iris-scroll lens-story"
      tabIndex={0}
      aria-label="IRIS 01 optical walkthrough"
      style={{ '--night': v.background, '--light': v.ink, '--accent': v.accent, '--glass': v.coating }}
    >
      <div className="iris-frame" data-step={step}>
        <header>
          <strong>
            <i />
            {v.brand}
          </strong>
          <small>{v.badge}</small>
          <nav className="lens-hero-nav" aria-label="Primary">
            <button type="button" aria-current={step === 0 ? 'page' : undefined} onClick={() => go(0)}>
              Home
            </button>
            <button
              type="button"
              onClick={() => (destination(v.ctaUrl) ? location.assign(destination(v.ctaUrl)) : go(8))}
            >
              Contact
            </button>
          </nav>
          <ResponsiveNav variant="chapter-links">
            {template.chapters.map((name, i) => (
              <button type="button" key={i} onClick={() => go(navigation[i])}>
                {name}
              </button>
            ))}
          </ResponsiveNav>
        </header>
        <div className="iris-field">
          <div className="lens-portrait">
            <img src={portrait} alt="Photographer looking over a film camera" />
          </div>
          <div className="iris-stage" ref={stage} aria-hidden="true">
            {Array.from({ length: 5 }, (_, i) => (
              <div className="lens-outline" key={i} style={{ '--n': i }} />
            ))}
          </div>
          <div className="lens-shade" />
          <div className="iris-copy" inert={step !== 0}>
            <h1>{v.headline}</h1>
            <p>{v.body}</p>
            <button type="button" onClick={() => go(1)}>
              Scroll to explore
            </button>
          </div>
          <div className="lens-map" inert={step !== 1}>
            <small>{v.optics}</small>
            {Array.from({ length: 5 }, (_, i) => (
              <button key={i} className="lens-leader" onClick={() => go(i + 2)}>
                <span>
                  0{i + 1} / {names[i]}
                </span>
                <span>{labels[i]}</span>
                <u />
              </button>
            ))}
          </div>
          <div className="lens-benefit" inert={chapter !== 2}>
            <small>0{step - 1} / 05</small>
            <h2>{names[step - 2]}</h2>
            <p>{notes[step - 2]}</p>
            <button onClick={() => go(step + 1)}>Next&emsp;↓</button>
          </div>
          <div className="lens-aperture" inert={step !== 7}>
            <h2>{v.aperture}</h2>
            <p>{v.apertureBody}</p>
          </div>
          <div className="lens-caption" inert={step !== 8}>
            <small>{v.focusBody}</small>
            <h2>{v.focus}</h2>
            <button onClick={() => (destination(v.ctaUrl) ? location.assign(destination(v.ctaUrl)) : go(0))}>
              {v.button}&emsp;↑
            </button>
          </div>
        </div>
        <footer>
          <nav aria-label="Showcase chapters">
            {template.chapters.map((name, i) => (
              <button
                key={name}
                aria-label={name}
                aria-current={chapter === i ? 'step' : undefined}
                onClick={() => go(navigation[i])}
              >
                0{i + 1} <em>{name}</em>
              </button>
            ))}
          </nav>
          <small>{['35 MM', '05 PARTS', names[step - 2], '09 BLADES', '35 MM'][chapter]}</small>
        </footer>
      </div>
      <div aria-hidden="true" style={{ height: 850 * v.distance + '%' }} />
      <section ref={siteFooter} className="lens-site-footer" aria-label="Footer">
        <div className="lens-cta-stage">
          <div className="lens-cta-card" onPointerMove={tiltFooter} onPointerLeave={resetFooter}>
            <div className="lens-cta-glow" aria-hidden="true" />
            <h2>
              Ready to frame your
              <br />
              next cinematic story?
            </h2>
            <p>Experience the 35 mm cinema prime built from front element to film plane.</p>
            <button
              type="button"
              className="lens-cta-pill"
              onClick={() => (destination(v.ctaUrl) ? location.assign(destination(v.ctaUrl)) : go(0))}
            >
              {v.button}
            </button>
          </div>
        </div>
        <div className="lens-footer-grid">
          <div className="lens-footer-brand">
            <strong>
              <i aria-hidden="true" />
              {v.brand}
            </strong>
            <p>Precision cinema optics engineered for storytellers, directors, and creators worldwide.</p>
          </div>
          <div>
            <h3>Sitemap</h3>
            <ul>
              {template.chapters.map((name, i) => (
                <li key={name}>
                  <button type="button" onClick={() => go(navigation[i])}>
                    {name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Resources</h3>
            <ul>
              <li>
                <button type="button" onClick={() => go(1)}>
                  Optical diagram
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go(7)}>
                  Nine-blade aperture
                </button>
              </li>
              <li>
                <button type="button" onClick={() => go(8)}>
                  Behind the lens
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => (destination(v.ctaUrl) ? location.assign(destination(v.ctaUrl)) : go(0))}
                >
                  Contact
                </button>
              </li>
            </ul>
          </div>
          <div className="lens-footer-join">
            <h3>Join us</h3>
            <div className="lens-socials" aria-label="Social links">
              {['X', 'IG', 'YT', 'IN'].map((label) => (
                <button
                  key={label}
                  type="button"
                  aria-label={label}
                  onClick={() => go(0)}
                >
                  {label}
                </button>
              ))}
            </div>
            <form
              className="lens-subscribe"
              onSubmit={(e) => {
                e.preventDefault();
                if (!email.trim()) return;
                setSubscribed(true);
                setEmail('');
              }}
            >
              <input
                type="email"
                placeholder={subscribed ? 'Subscribed!' : 'Enter your email'}
                aria-label="Email address"
                value={email}
                onChange={(e) => {
                  setSubscribed(false);
                  setEmail(e.target.value);
                }}
              />
              <button type="submit">{subscribed ? 'Done' : 'Subscribe'}</button>
            </form>
          </div>
        </div>
        <div className="lens-footer-bottom">
          <small>© {new Date().getFullYear()} {v.brand}. All rights reserved.</small>
        </div>
      </section>
    </div>
  );
}
