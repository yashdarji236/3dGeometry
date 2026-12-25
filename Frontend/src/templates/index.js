// One entry per template: page text, then controls for the 3D object inside it.
// To add a control, add a row here and read `v.<key>` in three/scenes/<id>.js.
const color = (key, label, value) => ({ key, label, value, type: 'color' });
const range = (key, label, value, min, max, step = 0.05, live = false) =>
  ({ key, label, value, min, max, step, live, type: 'range' });

// Shared by every template. `live` values apply without rebuilding the scene.
const common = ({ scale = 1, posX = 0, posY = 0, glow = 0.25 } = {}) => [
  range('scale', 'Size', scale, 0.4, 1.8, 0.05, true),
  range('posX', 'Move left or right', posX, -4, 4, 0.1, true),
  range('posY', 'Move up or down', posY, -3, 3, 0.1, true),
  range('speed', 'Motion speed', 1, 0, 3, 0.1, true),
  range('glow', 'Glow', glow, 0, 1.5),
];

export const TEMPLATES = [
  {
    id: 'earbuds', name: 'Wireless audio launch', layout: 'split',
    text: {
      brand: 'Orbit One', nav: 'Sound, Menu', headline: 'Sound without boundaries',
      body: 'Hear every layer, from the lowest hum to the last echo.', button: 'Explore the specs',
    },
    controls: [
      color('background', 'Background', '#06131f'), color('shell', 'Case', '#1b3550'),
      color('accent', 'Light', '#4fb8ff'), range('roughness', 'Case roughness', 0.22, 0, 1),
      range('lid', 'Lid opening', 1.5, 0, 2.2, 0.05, true), range('lift', 'Earbud height', 0.5, -0.5, 1, 0.05, true),
      range('rings', 'Sound rings', 5, 0, 8, 1), ...common({ scale: 0.9, posX: 0.7 }),
    ],
  },
  {
    id: 'dune', name: 'Fragrance in the dunes', layout: 'centre',
    text: {
      brand: 'SOLEN', nav: 'Shop, About', headline: 'Golden Hour',
      body: 'A warm scent of amber, citrus and sun on sand.', button: 'Read more',
    },
    controls: [
      color('background', 'Sky top', '#7fa3b5'), color('horizon', 'Sky horizon', '#f3d9b0'),
      color('sand', 'Sand', '#b8620f'), color('liquid', 'Perfume', '#e0a84a'), color('cap', 'Cap', '#c9ced3'),
      range('roughness', 'Glass frost', 0.04, 0, 0.6, 0.01), range('duneHeight', 'Dune height', 5, 0, 8, 0.1),
      ...common({ scale: 0.8, posY: 0.5, glow: 0 }),
    ],
  },
  {
    id: 'reactor', name: 'Shard reactor showcase', layout: 'panel',
    text: {
      brand: 'Helios', nav: 'Demo, Docs', headline: 'Constellation reactor',
      body: 'A live WebGL scene with instanced shards, orbit rings and bloom. Drag to turn the core.', button: 'View the build',
    },
    controls: [
      color('background', 'Background', '#020617'), color('core', 'Core', '#3b5bdb'),
      color('accent', 'Shards and rings', '#1e6bff'), range('shards', 'Shard count', 700, 50, 1600, 50),
      range('shardSize', 'Shard size', 1, 0.3, 2), range('rings', 'Rings', 2, 0, 5, 1),
      ...common({ posX: 1.2, glow: 0.8 }),
    ],
  },
  {
    id: 'watch', name: 'Exploded watch view', layout: 'framed',
    text: {
      brand: 'Meridian', nav: 'Back', headline: 'Inside the Meridian',
      body: 'Slide to take it apart.', button: 'Reserve yours',
    },
    controls: [
      color('background', 'Background', '#030304'), color('case', 'Case and bracelet', '#b8bec6'),
      color('dial', 'Dial', '#15171c'), color('accent', 'Markers and movement', '#c98a5b'),
      range('roughness', 'Steel roughness', 0.18, 0, 1), range('explode', 'Take apart', 0.8, 0, 1.2, 0.01, true),
      ...common({ scale: 0.65, posY: 0.55, glow: 0.1 }),
    ],
  },
  {
    id: 'bloom', name: 'Creative portfolio bloom', layout: 'minimal',
    text: {
      brand: 'Your Name', nav: 'Projects, About', headline: 'Creative developer',
      body: 'Interactive work for brands, studios and curious people.', button: 'See projects',
    },
    controls: [
      color('background', 'Background', '#050505'), color('strand', 'Strands', '#8d949c'),
      color('flower', 'Flower', '#8fb87a'), color('accent', 'Bud and sparks', '#d9c58c'),
      range('strands', 'Strand count', 150, 30, 450, 10), range('petals', 'Petals per ring', 18, 10, 28, 1),
      ...common({ glow: 0.05 }),
    ],
  },
];

// Exploded-view product pages:
// id, name, brand, headline, button, shell, accent, background, frame, size
const EXPLODED = [
  ['lens', 'Camera lens teardown', 'Aperture', 'Every element, in focus', 'See the optics', '#565d68', '#e0663c', '#040405', '#8f8a86', 0.72],
  ['headphones', 'Headphone layers', 'Halden', 'Built around your ears', 'Hear it first', '#9aa4b5', '#e8975a', '#06070b', '#7d8494', 0.68],
  ['phone', 'Smartphone anatomy', 'Nova', 'Thin outside, dense inside', 'Pre-order', '#6c73a8', '#4fd1c5', '#030309', '#8b88a3', 0.72],
  ['speaker', 'Speaker driver stack', 'Basso', 'Where the low end lives', 'Listen now', '#4c5a54', '#d8b26a', '#030504', '#848f86', 0.65],
  ['pen', 'Fountain pen', 'Quill & Co', 'Assembled by hand', 'Choose a nib', '#27407a', '#e2b866', '#05060a', '#a2947f', 0.65],
  ['keyswitch', 'Mechanical key switch', 'Clack', 'The anatomy of a click', 'Shop switches', '#8f93a0', '#ff4f6d', '#07060a', '#9b8d99', 0.65],
  ['grinder', 'Coffee grinder', 'Burr House', 'Ground with intent', 'Order yours', '#8a5a3c', '#d9a15f', '#070504', '#a08c7a', 0.6],
  ['bulb', 'Smart light bulb', 'Lumen', 'Light, layer by layer', 'Explore colors', '#b9bec9', '#ffb347', '#050403', '#958b7d', 0.62],
  ['wheel', 'Performance wheel', 'Apex', 'Engineered for the corner', 'Configure', '#aab0ba', '#e23b32', '#050505', '#8c8c90', 0.65],
  ['drone', 'Camera drone', 'Skyline', 'Ready to lift off', 'Meet the drone', '#c9cdd4', '#3d8bff', '#03060c', '#8392a6', 0.6],
];

TEMPLATES.push(...EXPLODED.map(([id, name, brand, headline, button, shell, accent, background, frame, scale]) => ({
  id, name, layout: 'framed', frame,
  text: { brand, nav: 'Back', headline, body: 'Slide to take it apart.', button },
  controls: [
    color('background', 'Background', background), color('shell', 'Body', shell), color('accent', 'Accent parts', accent),
    range('roughness', 'Body roughness', 0.22, 0, 1), range('explode', 'Take apart', 0.8, 0, 1.2, 0.01, true),
    ...common({ scale, posY: 0.35, glow: ['phone', 'keyswitch'].includes(id) ? 0.02 : 0.12 }),
  ],
})));

// Portfolio pages:
// id, name, layout, brand, headline, description, button, background, primary, accent, [detail, min, max, step], extra placement
const PORTFOLIO = [
  ['ribbons', 'Visual designer ribbons', 'split', 'Mira Shah', 'Design that moves', 'Brand identity and art direction for thoughtful teams.', 'View my work', '#050705', '#3f7a45', '#d9e6a8', [22, 8, 36, 1], { posX: 1.6, scale: 0.85 }],
  ['lattice', 'Architect studio', 'poster', 'Studio Arc', 'Spaces shaped by light', 'Architecture and interiors, from first sketch to handover.', 'See projects', '#08080a', '#e8e1d5', '#b9a58a', [60, 25, 100, 5], { posY: 0.2, scale: 0.85 }],
  ['knot', '3D artist particles', 'right', 'Kenji Ito', '3D artist and animator', 'Simulation, motion and sculpture for screen and stage.', 'Watch the reel', '#020303', '#2bb3b1', '#ff5349', [130, 50, 200, 10], { posX: -1.5, scale: 0.85 }],
  ['cubes', 'Developer blocks', 'split', 'Dev Patel', 'I build for the web', 'Full-stack developer focused on fast, friendly products.', 'Browse code', '#070a14', '#4cc9f0', '#f72585', [45, 15, 100, 5], { posX: 1.6, scale: 0.85 }],
  ['frames', 'Photographer carousel', 'centre', 'LENA ROY', 'Stories in still frames', 'Portraits, travel and editorial photography.', 'Open gallery', '#0d0b0a', '#f1ece4', '#b5543a', [8, 4, 12, 1], { posY: 0.7, scale: 0.85 }],
  ['spectrum', 'Music producer', 'minimal', 'NOVAK', 'Producer and sound designer', 'Scores and sonic identities for film and games.', 'Play the latest', '#08030f', '#9d5cff', '#39e6c3', [96, 40, 160, 4], { posX: 1.9, posY: 0.3, scale: 0.75, glow: 0.25 }],
  ['voxels', 'Game developer island', 'right', 'Pixel Forge', 'Worlds worth exploring', 'Indie game developer crafting small, rich adventures.', 'Play a demo', '#0b1026', '#2f9e7e', '#ffd166', [196, 64, 400, 4], { posX: -1.5, scale: 0.85, glow: 0 }],
  ['network', 'Data scientist network', 'panel', 'Dr. Amara Okafor', 'Finding signal in noise', 'Machine learning research and data storytelling.', 'Read the research', '#030a10', '#3a86ff', '#7ef9ff', [90, 40, 160, 5], { posX: 1.3, glow: 0.2 }],
  ['gyro', 'Product engineer gyroscope', 'minimal', 'Arjun Mehta', 'Product engineer', 'Hardware and software, designed to work as one.', 'Case studies', '#0a0908', '#c9a46a', '#d7dbe2', [6, 3, 10, 1], { posX: 1.4 }],
  ['pages', 'Writer manuscript', 'split', 'Sara Bell', 'Words with a pulse', 'Writer and editor for magazines, books and brands.', 'Read samples', '#15121b', '#f4efe3', '#6d5a8c', [20, 8, 40, 1], { posX: 1.6, scale: 0.85 }],
];

TEMPLATES.push(...PORTFOLIO.map(([id, name, layout, brand, headline, body, button, background, primary, accent, [d, min, max, step], place]) => ({
  id, name, layout, category: 'Portfolio',
  text: { brand, nav: 'Work, About, Contact', headline, body, button },
  controls: [
    color('background', 'Background', background), color('primary', 'Main color', primary), color('accent', 'Accent', accent),
    range('detail', 'Detail', d, min, max, step), ...common({ glow: 0.03, ...place }),
  ],
})));

// Position, look and motion of the text block, shared by every template.
export const TEXT_CONTROLS = [
  ['Text placement', [
    range('textX', 'Move text left or right', 0, -60, 60, 1),
    range('textY', 'Move text up or down', 0, -60, 60, 1),
    range('textSize', 'Text size', 1, 0.6, 1.6, 0.05),
    color('textColor', 'Text color', '#ffffff'),
  ]],
  ['Text motion', [
    { key: 'textMotion', label: 'Animation', value: 'none', type: 'select', options: [['none', 'None'], ['fade', 'Fade in'], ['rise', 'Slide up'], ['float', 'Float'], ['pulse', 'Pulse']] },
    range('textSpeed', 'Text motion speed', 1, 0.2, 3, 0.1),
  ]],
];

export const defaultsFor = (t) => ({
  ...t.text,
  ...Object.fromEntries([...t.controls, ...TEXT_CONTROLS.flatMap(([, list]) => list)].map((c) => [c.key, c.value])),
});

export const buildKeyFor = (t, v) =>
  t.controls.filter((c) => !c.live).map((c) => v[c.key]).join('|');
