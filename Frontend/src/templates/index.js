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

export const defaultsFor = (t) => ({
  ...t.text,
  ...Object.fromEntries(t.controls.map((c) => [c.key, c.value])),
});

export const buildKeyFor = (t, v) =>
  t.controls.filter((c) => !c.live).map((c) => v[c.key]).join('|');
