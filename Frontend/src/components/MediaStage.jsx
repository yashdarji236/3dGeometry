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
    return [
      `translateX(${p * 8.5}cqw) translateY(${Math.abs(p) ** 2 * 1.4}cqh) rotate(${p * 8 + Math.sin(t + i) * 1.5}deg)`,
      10 - Math.abs(Math.round(p)),
    ];
  },
  columns: (i, t, n, dx, dy) => {
    const col = i % 3,
      row = Math.floor(i / 3);
    const y = mod(row * 36 + (col === 1 ? -1 : 1) * t * 5 + dy, 144) - 72;
    return [`translate(${(col - 1) * 15.5}cqw, ${y}cqh)`];
  },
  orbit: (i, t, n, dx) => {
    const a = (i / n) * Math.PI * 2 + t * 0.25 + dx / 40;
    const front = (Math.cos(a) + 1) / 2;
    return [
      `translate(${Math.sin(a) * 40}cqw, ${Math.cos(a) * 11}cqh) scale(${0.45 + front * 0.6})`,
      Math.round(front * 100),
    ];
  },
  wall: (i, t, n, dx) => {
    const row = i % 4,
      col = Math.floor(i / 4);
    const x = mod(col * 21 + (row % 2 ? -1 : 1) * t * 3 + dx, 126) - 63;
    return [`translate(${x}cqw, ${(row - 1.5) * 30}cqh)`];
  },
};

export default function MediaStage({ design, values, progress }) {
  const cards = useRef([]);
  const live = useRef(values);
  useEffect(() => {
    live.current = values;
  }, [values]);

  // Swipe distance, plus the speed it keeps gliding at after release.
  const swipe = useRef({ x: 0, y: 0, vx: 0, vy: 0, held: null });
  const start = (e) => {
    if (e.button !== 0) return;
    Object.assign(swipe.current, {
      held: e.pointerId,
      px: e.clientX,
      py: e.clientY,
      at: e.timeStamp,
      vx: 0,
      vy: 0,
    });
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e) => {
    const s = swipe.current;
    if (s.held !== e.pointerId) return;
    const box = e.currentTarget.getBoundingClientRect();
    const dx = ((e.clientX - s.px) / box.width) * 100;
    const dy = ((e.clientY - s.py) / box.height) * 100;
    const dt = Math.max((e.timeStamp - s.at) / 1000, 0.008);
    s.x += dx;
    s.y += dy;
    s.vx = dx / dt;
    s.vy = dy / dt;
    s.px = e.clientX;
    s.py = e.clientY;
    s.at = e.timeStamp;
  };
  const stop = (e) => {
    const s = swipe.current;
    if (s.held !== e.pointerId) return;
    s.held = null;
    if (e.timeStamp - s.at > 80) {
      s.vx = 0;
      s.vy = 0;
    } // held still before letting go
  };

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let last = performance.now(),
      time = 0,
      frame;
    const tick = (now) => {
      const still = reduce.matches;
      const dt = Math.max(0, Math.min((now - last) / 1000, 0.05));
      last = now;
      const s = swipe.current;
      if (s.held === null) {
        if (!still) {
          time += dt * live.current.speed;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          const slow = Math.exp(-4 * dt);
          s.vx *= slow;
          s.vy *= slow;
        }
      }
      const travel = still ? 0 : progress.current;
      cards.current.forEach((el, i) => {
        if (!el) return;
        const [transform, z] = PLACE[design](
          i,
          time + travel * 4,
          COUNT[design],
          s.x + (design === 'fan' ? travel * 34 : 0),
          s.y - travel * 46,
        );
        const swing = (i % 2 ? 1 : -1) * Math.sin(travel * Math.PI);
        const [yaw, lift, bank] = {
          arc: [38, 20, 0],
          fan: [-24, 30, 14],
          columns: [21, 14, -6],
          orbit: [42, 11, 18],
          wall: [-32, 23, 8],
        }[design];
        el.style.transform =
          transform +
          ' perspective(760px) rotateY(' +
          yaw * swing +
          'deg) translateZ(' +
          lift * swing +
          'cqw) rotate(' +
          bank * swing +
          'deg)';
        if (z !== undefined) el.style.zIndex = z;
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [design, progress]);

  const media = values.media
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return (
    <div
      className={`media media-${design}`}
      aria-hidden="true"
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={stop}
      onPointerCancel={stop}
    >
      <div
        className="media-group"
        style={{ translate: `${values.posX * 4}cqw ${-values.posY * 6}cqh`, scale: String(values.scale) }}
      >
        {Array.from({ length: COUNT[design] }, (_, i) => {
          const src = media[i % media.length];
          return (
            <div
              className="media-card"
              key={i}
              ref={(el) => {
                cards.current[i] = el;
              }}
              style={{ '--hue': (i * 47) % 360 }}
            >
              <Print src={src} design={design} i={i} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

const palettes = [
  ['#fa623a', '#ffdb86', '#381935', '#ffefc4'],
  ['#b6dbe1', '#ff5020', '#134448', '#f5efce'],
  ['#383998', '#f6c1da', '#211b47', '#ffd677'],
  ['#fcbb42', '#eb4e39', '#3f3040', '#fdf7e2'],
  ['#dbc3f7', '#274dff', '#12133c', '#fc723b'],
  ['#ff90a3', '#ee4020', '#5c1230', '#ffcdb1'],
  ['#c6da78', '#00775d', '#10261e', '#fff0ca'],
];
const series = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
export function Print({ design, i, src }) {
  if (src)
    return /\.(mp4|webm)(\?|$)/i.test(src) ? (
      <video src={src} autoPlay muted loop playsInline />
    ) : (
      <img src={src} alt="" draggable="false" />
    );
  const [paper, hot, ink, light] = palettes[i % palettes.length];
  const x = 30 + ((i * 29) % 64);
  return (
    <svg viewBox="0 0 120 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="120" height="160" fill={paper} />
      {design === 'orbit' ? (
        <>
          <path d="M0 160Q4 104 60 101T120 160" fill={hot} />
          <rect x="49" y="80" width="22" height="37" rx="10" fill={light} />
          <circle cx="60" cy="75" r="35" fill={light} />
          <path
            d={
              [
                'M20 84Q0 26 56 30Q111 15 100 85L78 53Q59 70 20 84',
                'M24 89Q-3 59 20 49Q22 23 50 33Q72 9 90 41Q123 44 96 91L87 60H32Z',
                'M20 88Q8 25 61 25Q114 31 100 90L75 63L67 77L43 58Z',
              ][i % 3]
            }
            fill={ink}
          />
          {[46, 74].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="78" r={i % 2 ? 11 : 3} fill={ink} />
              {i % 2 === 1 && <path stroke={paper} d={'M' + (cx - 5) + ' 78l5 -6'} />}
            </g>
          ))}
          <path d="M51 95Q60 104 69 95" stroke={ink} strokeWidth="2" fill="none" />
        </>
      ) : design === 'columns' ? (
        <>
          <g transform={'rotate(' + i * 45 + ' 60 80)'}>
            {series(14, (j) => (
              <ellipse
                key={j}
                cx="60"
                cy="80"
                rx={63 - j * 3}
                ry={44 - j * 2}
                transform={'rotate(' + j * (i % 2 ? 11 : 4) + ' 60 80)'}
                fill={j % 2 ? hot : light}
                stroke={ink}
                strokeWidth="1"
              />
            ))}
          </g>
          <text x="7" y="19" fontFamily="monospace" fontSize="13" fill={ink}>
            MP / {String(i + 1).padStart(2, '0')}
          </text>
          <path d="M7 150H113" stroke={ink} strokeWidth="3" />
        </>
      ) : design === 'arc' ? (
        <>
          <circle cx={x} cy="45" r="27" fill={light} />
          {series(10, (j) => (
            <path
              key={j}
              transform={'translate(' + (i % 2 ? j * 3 : -j * 3) + ' ' + j * 6 + ')'}
              fill={j % 2 ? hot : ink}
              d="M-20 180V91A67 67 0 0 1 114 91V180Z"
            />
          ))}
          <path d="M0 159L85 80L120 158Z" fill={paper} />
          {series(5, (j) => (
            <rect key={j} x={45 - j * 10} y={115 + j * 10} width="100" height="4" fill={light} />
          ))}
        </>
      ) : (
        <>
          <circle cx={x} cy={48 + (i % 3) * 12} r={19 + (i % 5) * 5} fill={light} />
          {series(4, (j) => (
            <path
              key={j}
              d={
                'M0 ' +
                (63 + j * 21) +
                ' Q' +
                x +
                ' ' +
                (i % 2 ? 19 + j * 26 : 118 + j * 9) +
                ' 128 ' +
                (52 + j * 27) +
                'V161H0Z'
              }
              fill={[hot, ink, light, ink][j]}
            />
          ))}
          {series(6, (j) => (
            <path
              key={j}
              stroke={light}
              opacity=".65"
              d={'M' + (x - j * 3) + ' ' + (128 + j * 4) + 'h' + j * 7}
            />
          ))}
          <path
            d="M26 36q6 -3 11 3q3 -7 10 -6M42 24q5 -3 9 1q4 -6 8 -5"
            fill="none"
            stroke={ink}
            strokeWidth="1.3"
          />
        </>
      )}
    </svg>
  );
}
