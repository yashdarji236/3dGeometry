import { useEffect, useRef } from 'react';

const COUNT = { arc: 9, fan: 7, columns: 12, orbit: 10, wall: 24 };
const mod = (n, m) => ((n % m) + m) % m;

// Where card i sits at time t. dx and dy are how far the visitor has swiped, in % of the frame.
const PLACE = {
  arc: (i, t, n, dx) => {
    const p = mod(i - t * 0.35 + dx / 15.6, n) - n / 2;
    return [`translate3d(${p * 15.6}cqw, 0, ${p * p * 1.8}cqw) rotateY(${-p * 10}deg)`];
  },
  fan: (i, t, n, dx) => {
    const p = mod(i + dx / 8.5 + 0.5, n) - 0.5 - (n - 1) / 2;
    return [`translateX(${p * 8.5}cqw) translateY(${Math.abs(p) ** 2 * 1.4}cqh) rotate(${p * 8 + Math.sin(t + i) * 1.5}deg)`, 10 - Math.abs(Math.round(p))];
  },
  columns: (i, t, n, dx, dy) => {
    const col = i % 3, row = Math.floor(i / 3);
    const y = mod(row * 36 + (col === 1 ? -1 : 1) * t * 5 + dy, 144) - 72;
    return [`translate(${(col - 1) * 15.5}cqw, ${y}cqh)`];
  },
  orbit: (i, t, n, dx) => {
    const a = (i / n) * Math.PI * 2 + t * 0.25 + dx / 40;
    const front = (Math.cos(a) + 1) / 2;
    return [`translate(${Math.sin(a) * 40}cqw, ${Math.cos(a) * 11}cqh) scale(${0.45 + front * 0.6})`, Math.round(front * 100)];
  },
  wall: (i, t, n, dx) => {
    const row = i % 4, col = Math.floor(i / 4);
    const x = mod(col * 21 + (row % 2 ? -1 : 1) * t * 3 + dx, 126) - 63;
    return [`translate(${x}cqw, ${(row - 1.5) * 30}cqh)`];
  },
};

export default function MediaStage({ design, values }) {
  const cards = useRef([]);
  const live = useRef(values);
  useEffect(() => { live.current = values; }, [values]);

  // Swipe distance, plus the speed it keeps gliding at after release.
  const swipe = useRef({ x: 0, y: 0, vx: 0, vy: 0, held: null });
  const start = (e) => {
    if (e.button !== 0) return;
    Object.assign(swipe.current, { held: e.pointerId, px: e.clientX, py: e.clientY, at: e.timeStamp, vx: 0, vy: 0 });
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e) => {
    const s = swipe.current;
    if (s.held !== e.pointerId) return;
    const box = e.currentTarget.getBoundingClientRect();
    const dx = ((e.clientX - s.px) / box.width) * 100;
    const dy = ((e.clientY - s.py) / box.height) * 100;
    const dt = Math.max((e.timeStamp - s.at) / 1000, 0.008);
    s.x += dx; s.y += dy;
    s.vx = dx / dt; s.vy = dy / dt;
    s.px = e.clientX; s.py = e.clientY; s.at = e.timeStamp;
  };
  const stop = (e) => {
    const s = swipe.current;
    if (s.held !== e.pointerId) return;
    s.held = null;
    if (e.timeStamp - s.at > 80) { s.vx = 0; s.vy = 0; } // held still before letting go
  };

  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let last = performance.now(), time = 0, frame;
    const tick = (now) => {
      const dt = Math.max(0, Math.min((now - last) / 1000, 0.05));
      last = now;
      const s = swipe.current;
      if (s.held === null) {
        if (!still) {
          time += dt * live.current.speed;
          s.x += s.vx * dt; s.y += s.vy * dt;
          const slow = Math.exp(-4 * dt);
          s.vx *= slow; s.vy *= slow;
        }
      }
      cards.current.forEach((el, i) => {
        if (!el) return;
        const [transform, z] = PLACE[design](i, time, COUNT[design], s.x, s.y);
        el.style.transform = transform;
        if (z !== undefined) el.style.zIndex = z;
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [design]);

  const media = values.media.split(',').map((s) => s.trim()).filter(Boolean);
  return (
    <div className={`media media-${design}`} aria-hidden="true"
      onPointerDown={start} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop}>
      <div className="media-group" style={{ translate: `${values.posX * 4}cqw ${-values.posY * 6}cqh`, scale: String(values.scale) }}>
        {Array.from({ length: COUNT[design] }, (_, i) => {
          const src = media[i % media.length];
          return (
            <div className="media-card" key={i} ref={(el) => { cards.current[i] = el; }} style={{ '--hue': (i * 47) % 360 }}>
              {src && (/\.(mp4|webm)(\?|$)/i.test(src)
                ? <video src={src} autoPlay muted loop playsInline />
                : <img src={src} alt="" draggable="false" />)}
            </div>
          );
        })}
      </div>
    </div>
  );
}
