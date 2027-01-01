const { PI, cos, sin, sqrt } = Math;
const turn = 2 * PI;
const smooth = (x) => x * x * (3 - 2 * x);

// Shared point indices keep each seed on a continuous path through all three forms.
function point(shape, i, rand) {
  const u = rand(),
    a = turn * rand(),
    b = turn * rand(),
    h = 2 * u - 1,
    r = sqrt(1 - h * h),
    j = rand() - 0.5;
  switch (shape) {
    case 'sphere':
      return [r * cos(a), h, r * sin(a)];
    case 'cube': {
      const x = [h, (a / PI - 1) ** 3, 1];
      x[1] = Math.sign(x[1]) * (1 - Math.abs(x[1]));
      x[2] = i % 2 ? 1 : -1;
      return x.map((_, k) => 0.76 * x[(k + Math.floor(i / 2)) % 3]);
    }
    case 'bud':
      return [0.54 * r * cos(a), h, 0.54 * r * sin(a)];
    case 'flower': {
      const angle = ((i % 9) * turn) / 9,
        d = u ** 0.6,
        w = 0.31 * sin(d * PI) * cos(b);
      return [
        d * cos(angle) - w * sin(angle),
        d * sin(angle) + w * cos(angle),
        0.46 * sin(d * 4) + w * w * 2 + j * 0.055,
      ];
    }
    case 'ring':
      return [(1 + 0.18 * cos(b)) * cos(a), (1 + 0.18 * cos(b)) * sin(a), 0.18 * sin(b)];
    case 'wave':
      return [h * 1.35, 0.5 * sin(h * 6 + b * 0.56) * r + j * 0.06, (b / PI - 1) * 0.72];
    case 'helix':
      return [
        h * 1.22,
        0.45 * sin(h * 6 + (i % 2) * PI) + 0.08 * sin(b),
        0.45 * cos(h * 6 + (i % 2) * PI) + 0.08 * cos(b),
      ];
    case 'knot':
      return [
        0.36 * (sin(a) + 2 * sin(2 * a)) + 0.14 * cos(b),
        0.36 * (cos(a) - 2 * cos(2 * a)) + 0.14 * sin(b),
        -0.5 * sin(3 * a) + 0.12 * j,
      ];
    case 'arch':
      return [
        (0.83 + 0.23 * cos(b)) * cos(PI * u),
        0.6 - (0.83 + 0.23 * cos(b)) * sin(PI * u) * 1.58,
        0.4 * sin(b),
      ];
    case 'planet':
      return i % 3
        ? [0.68 * r * cos(a), 0.68 * h, 0.68 * r * sin(a)]
        : [(1 + 0.38 * j) * cos(a), 0.04 * sin(b), (1 + 0.38 * j) * sin(a)];
    case 'spiral':
      return [
        u * cos(9 * u + ((i % 3) * turn) / 3) + j * 0.15,
        u * sin(9 * u + ((i % 3) * turn) / 3) + j * 0.15,
        0.3 * r * cos(a),
      ];
  }
}

export function mountScene(canvas, template, v, mini, progress) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const kind = template.experience;
  let seed = 12;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const count = mini ? 3700 : 10500;
  const clouds = template.sequence
    .split(' ')
    .map((shape) => Array.from({ length: count }, (_, i) => point(shape, i, random)));
  const stars = Array.from({ length: 320 }, () => [random(), random(), random()]);
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  let frame,
    start,
    visible = true;
  function draw(time) {
    frame = 0;
    if (!visible || !canvas.width) return;
    start ??= time;
    const still = media.matches || mini;
    const s = still ? 0 : (time - start) / 1000;
    const p = progress.current;
    const intro = still ? 1 : smooth(Math.min(1, s / 1.55 + p));
    const from = clouds[p > 0 ? 1 : 0],
      to = clouds[p > 0 ? 2 : 1],
      m = p > 0 ? smooth(p) : intro;
    const w = canvas.width,
      h = canvas.height;
    const small = w / h < 1;
    const [cx, cy, scale] = small
      ? [0.5, 0.31, 0.32]
      : {
          petal: [0.735, 0.514 + 0.14 * p, 0.35 - 0.115 * p],
          pulse: [0.751, 0.49 + 0.1 * p, 0.243 + 0.02 * p],
          dune: [0.49, 0.469, 0.269],
          lunar: [0.5 + 0.05 * p, 0.36 + 0.08 * p, 0.26],
        }[kind];
    // Each field moves through a different focal plane at the crossover.
    const bridge = sin(Math.PI * p);
    const thrust = { petal: 0.4, pulse: 0.15, dune: 0.8, lunar: 0.54 }[kind];
    const unit = (1 + bridge * thrust) * (small ? w : Math.min(w / 1.4, h)) * scale * v.zoom;
    const x0 = w * (cx + (small ? 0 : kind === 'petal' ? 0.365 : kind === 'pulse' ? 0.397 : 0) * -p),
      y0 = h * (cy - (small ? 0 : 0.03) * p);
    const light = kind === 'petal' || kind === 'dune';
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = light ? 'source-over' : 'lighter';
    ctx.fillStyle = v.ink;
    for (const [x, y, k] of stars) {
      ctx.globalAlpha = k * 0.4;
      ctx.fillRect(w * x, h * y, 1.3, 1.3);
    }
    ctx.save();
    ctx.translate(x0, y0);
    ctx.rotate({ lunar: -0.31, petal: -0.19, dune: 0.24, pulse: -0.12 }[kind]);
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, unit * 1.56);
    glow.addColorStop(0, v.accent);
    glow.addColorStop(1, v.accent + '00');
    ctx.globalAlpha = 0.19;
    ctx.fillStyle = glow;
    ctx.fillRect(-2 * unit, -2 * unit, 4 * unit, 4 * unit);
    if (kind === 'lunar') {
      ctx.strokeStyle = v.accent;
      for (let k = 1; k <= 9; k++) {
        ctx.globalAlpha = 0.35 - k * 0.029;
        ctx.lineWidth = unit * 0.005;
        ctx.beginPath();
        ctx.ellipse(0, 0, unit * k * 0.36, unit * k * 0.215, 0, 0, turn);
        ctx.stroke();
      }
    }
    const clock = s * v.speed;
    const angle =
      (kind === 'dune' ? 0.52 + clock * 0.31 : 0.38 * sin(clock * 0.67)) +
      p * turn * { petal: 0.5, pulse: -1, dune: 1.25, lunar: -0.5 }[kind];
    const C = cos(angle),
      S = sin(angle),
      pitch = 0.19 + 0.09 * sin(clock * 0.56) + bridge * thrust,
      A = cos(pitch),
      B = sin(pitch);
    const size = Math.max(1, unit * (mini ? 0.013 : 0.0076));
    for (let i = 0; i < count; i++) {
      const a = from[i],
        b = to[i],
        x = a[0] + (b[0] - a[0]) * m,
        y = a[1] + (b[1] - a[1]) * m,
        z = a[2] + (b[2] - a[2]) * m;
      const depth = z * C - x * S,
        projected = unit / (1 - 0.15 * (depth * A + y * B));
      const px = projected * (x * C + z * S),
        py = projected * (y * A - depth * B);
      if (i === 0) ctx.fillStyle = v.accent;
      if (i === count * 0.8) ctx.fillStyle = v.highlight;
      ctx.globalAlpha = Math.min(0.99, 0.53 + 0.28 * depth + 0.14 * sin(i + clock * 2));
      const radius = size * Math.max(0.45, 1 + depth * 0.32);
      if (kind === 'pulse') ctx.fillRect(px, py, radius * (1 + bridge * 6), radius * 0.75);
      else if (kind === 'dune') ctx.fillRect(px, py, radius, radius * (1 + bridge * 5));
      else {
        ctx.beginPath();
        ctx.arc(px, py, radius * 0.63, 0, turn);
        ctx.fill();
      }
      if (i % 11 === 0) {
        ctx.globalAlpha = 0.08;
        ctx.fillRect(px - size, py - size, 3 * size, 3 * size);
      }
    }
    ctx.restore();
    if (!still && (v.speed || intro < 1)) schedule();
  }
  function schedule() {
    if (!frame && visible) frame = requestAnimationFrame(draw);
  }
  const resize = new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio, 1.6);
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    schedule();
  });
  resize.observe(canvas);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  });
  observer.observe(canvas);
  media.addEventListener('change', schedule);

  const root = canvas.closest('.p-page');
  root.addEventListener('scroll', schedule);
  return () => {
    resize.disconnect();
    observer.disconnect();
    cancelAnimationFrame(frame);
    media.removeEventListener('change', schedule);
    root.removeEventListener('scroll', schedule);
  };
}
