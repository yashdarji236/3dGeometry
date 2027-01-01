import { useState } from 'react';
import { ArrowDown, ArrowUpRight, Pause, Play, ChevronLeft, ChevronRight } from 'lucide-react';
import { sendReview } from '../api/client';
import { TEMPLATES } from '../templates';
import Sculpture from './Sculpture';
import './storefront.css';

const studies = [
  ['silk', 'Copper silk', '#ff4714', '#ffb176'],
  ['clover', 'Glacier', '#335aea', '#c6fff4'],
  ['pleat', 'Petal fold', '#d23269', '#ffd8ca'],
];

export function Spotlight({ browse }) {
  const [index, change] = useState(0);
  const [paused, pause] = useState(false);
  const [form, title, paint, edge] = studies[index];
  return (
    <section className="showroom" style={{ '--hot': paint }}>
      <div className="show-copy">
        <small>
          <i /> {TEMPLATES.length} editable templates
        </small>
        <h1>
          Websites
          <br />
          in <em>motion.</em>
        </h1>
        <p>Pick a 3D scene, tune the motion and make it yours. Export the code for your next site.</p>
        <div>
          <button type="button" onClick={browse}>
            Browse templates <ArrowDown size={17} />
          </button>
          <a href="#can">
            Try the editor <ArrowUpRight size={17} />
          </a>
        </div>
        <a className="show-offer" href="/license.html">
          $5 lifetime access · Commercial license included
        </a>
      </div>
      <div className="show-object">
        <Sculpture form={form} paint={paint} edge={edge} paused={paused} />
        <div className="show-caption">
          <span aria-live="polite">
            0{index + 1} &nbsp;/&nbsp; {title}
          </span>
          <button
            type="button"
            aria-label="Previous sculpture"
            onClick={() => change((index + studies.length - 1) % studies.length)}
          >
            <ChevronLeft />
          </button>
          <button
            type="button"
            aria-label="Next sculpture"
            onClick={() => change((index + 1) % studies.length)}
          >
            <ChevronRight />
          </button>
          <button
            type="button"
            className="show-pause"
            aria-label={paused ? 'Play motion' : 'Pause motion'}
            onClick={() => pause(!paused)}
          >
            {paused ? <Play /> : <Pause />}
          </button>
        </div>
      </div>
    </section>
  );
}

export function Reviews({ user, reviews, reload }) {
  const [status, say] = useState('');
  const canReview = user?.subscription?.provider === 'lifetime';
  async function save(data) {
    try {
      await sendReview(data);
      say(data ? 'Review published.' : 'Review removed.');
      reload();
    } catch (err) {
      say(err.message);
    }
  }
  if (!reviews.length && !canReview) return null;
  return (
    <section className="reviews">
      <h2>From verified buyers</h2>
      {reviews.map((r, i) => (
        <blockquote key={i}>
          <p>{r.body}</p>
          <strong>
            {r.alias} · {r.stars}/5
          </strong>
        </blockquote>
      ))}
      {canReview && (
        <details>
          <summary>Write or update your public review</summary>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const data = Object.fromEntries(new FormData(e.currentTarget));
              save({ ...data, stars: Number(data.stars) });
            }}
          >
            <input
              required
              name="alias"
              maxLength={30}
              placeholder="Public display name"
              aria-label="Public display name"
            />
            <select name="stars" aria-label="Rating" required defaultValue="">
              <option value="" disabled>
                Rate your purchase
              </option>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n}/5
                </option>
              ))}
            </select>
            <textarea
              required
              name="body"
              minLength={10}
              maxLength={350}
              aria-label="Review"
              placeholder="What did you build?"
            />
            <button>Publish review</button>
            <button type="button" onClick={() => save(null)}>
              Remove my review
            </button>
            <p role="status">{status}</p>
          </form>
        </details>
      )}
    </section>
  );
}
