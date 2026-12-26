import { AUTH } from './auth';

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

const scenePage = (category, nav) => ([id, name, layout, brand, headline, body, button, background, primary, accent, [d, min, max, step], place]) => ({
  id, name, layout, category,
  text: { brand, nav, headline, body, button },
  controls: [
    color('background', 'Background', background), color('primary', 'Main color', primary), color('accent', 'Accent', accent),
    range('detail', 'Detail', d, min, max, step), ...common({ glow: 0.03, ...place }),
  ],
});

TEMPLATES.push(...PORTFOLIO.map(scenePage('Portfolio', 'Work, About, Contact')));

// 3D showcase pages, in the same column order as PORTFOLIO
const SHOWCASE = [
  ['galaxy', 'Spiral galaxy', 'split', 'Stellar', 'A galaxy in your browser', 'Thousands of stars turning in real time.', 'Explore', '#02030a', '#4361ee', '#ffd6a5', [9000, 2000, 16000, 500], { posX: 1.6, glow: 0.3 }],
  ['ocean', 'Particle ocean', 'centre', 'TIDE', 'Ride the signal', 'A live wave field built from points.', 'Dive in', '#01060d', '#1e4fd8', '#7ff6e8', [10000, 2500, 20000, 500], { posY: 0.3, glow: 0.2 }],
  ['blackhole', 'Event horizon', 'poster', 'Horizon', 'Past the point of return', 'An accretion disc of light in motion.', 'Enter', '#010102', '#c1121f', '#ffb703', [55, 20, 90, 5], { posY: 0.8, scale: 0.9, glow: 0.12 }],
  ['helix', 'Double helix', 'right', 'Genome Lab', 'The code of life', 'A rotating helix for science and health stories.', 'Read more', '#04080c', '#ff5d8f', '#4cc9f0', [30, 14, 48, 2], { posX: -1.6, scale: 0.9 }],
  ['crystals', 'Crystal cluster', 'minimal', 'Facet', 'Cut from light', 'Faceted gems that catch every angle.', 'View collection', '#07040d', '#7b5cff', '#4deeea', [34, 12, 70, 2], { posX: 1.3, glow: 0.1 }],
  ['tunnel', 'Neon tunnel', 'panel', 'Warp', 'Keep moving forward', 'An endless flight through neon rings.', 'Launch', '#03010a', '#ff2e9a', '#2de2e6', [34, 12, 60, 2], { glow: 0.06 }],
  ['liquid', 'Liquid metal', 'split', 'Fluxus', 'Shape without edges', 'A chrome form that never sits still.', 'Watch it flow', '#060608', '#aab4c8', '#ff7a3d', [96, 32, 140, 4], { posX: 1.6, scale: 0.85 }],
  ['planet', 'Ringed planet', 'right', 'Orbital', 'A new world awaits', 'A planet, its moon and a belt of rocks.', 'Start the tour', '#02040b', '#3f6fb5', '#e9c46a', [1600, 400, 3000, 100], { posX: -1.4, scale: 0.85 }],
  ['city', 'Night city', 'panel', 'Metro', 'The city never sleeps', 'A skyline with glowing rooftops.', 'See the map', '#030611', '#27345c', '#ffca3a', [144, 64, 324, 4], { posX: 1.4, glow: 0.03 }],
  ['morph', 'Morphing particles', 'split', 'Shift', 'One form to another', 'Points that flow from sphere to cube.', 'See it change', '#050507', '#f72585', '#4cc9f0', [3500, 1000, 8000, 500], { posX: 1.6, scale: 0.85, glow: 0.3 }],
];

TEMPLATES.push(...SHOWCASE.map(scenePage('3D showcase', 'Demo, Docs, Contact')));

// Product launch pages. These have no detail slider.
const LAUNCH = [
  ['smartwatch', 'Smartwatch launch', 'split', 'Pulse', 'Time, reimagined', 'Health, focus and messages on your wrist.', 'Pre-order now', '#05070d', '#aab3c5', '#ff5a36', { posX: 1.6 }],
  ['can', 'Sparkling drink launch', 'right', 'FIZZ', 'Taste the bright side', 'Real fruit, light bubbles, nothing extra.', 'Find a store', '#1a0614', '#ff3d7f', '#ffd23f', { posX: -1.5 }],
  ['sunglasses', 'Eyewear drop', 'poster', 'Sol', 'See summer differently', 'Light frames with tinted lenses.', 'Shop the drop', '#120c08', '#2b2b30', '#e8a23a', { posY: 0.7, scale: 0.9 }],
  ['serum', 'Skincare serum', 'split', 'Dewlab', 'Glow, bottled', 'A daily serum for calm, hydrated skin.', 'Try it today', '#10201c', '#d8f3dc', '#74c69d', { posX: 1.6, scale: 0.85 }],
  ['headset', 'VR headset reveal', 'centre', 'VANTA', 'Step inside', 'A headset made for long, comfortable sessions.', 'Join the waitlist', '#070414', '#d5d8e6', '#8b5cf6', { posY: 0.6, scale: 0.85 }],
  ['controller', 'Game controller', 'minimal', 'Rumble', 'Take control', 'Precise sticks and a shape that fits.', 'Order yours', '#030a12', '#e7ecf2', '#00d1ff', { posX: 1.3, scale: 0.85 }],
  ['smartspeaker', 'Smart speaker', 'right', 'Echoic', 'Fill the room', 'Rich sound from a compact speaker.', 'Hear it', '#0c0a09', '#8d8178', '#ffb86b', { posX: -1.5 }],
  ['lamp', 'Designer desk lamp', 'split', 'Lumo', 'Light where you need it', 'A desk lamp with a warm, focused beam.', 'Buy the lamp', '#0e1116', '#3d5a80', '#ee9b5a', { posX: 1.7 }],
  ['bottle', 'Insulated bottle', 'panel', 'Ridge', 'Cold all day', 'Steel bottle for trails, desks and commutes.', 'Pick a color', '#06140f', '#2f7d5b', '#f4a261', { posX: 1.2, scale: 0.85 }],
  ['lipstick', 'Lipstick collection', 'right', 'Rouge', 'Your new signature', 'A soft matte shade with lasting color.', 'Shop shades', '#14060a', '#c9a46a', '#c81d4e', { posX: -1.5 }],
];

TEMPLATES.push(...LAUNCH.map(([id, name, layout, brand, headline, body, button, background, primary, accent, place]) => ({
  id, name, layout, category: 'Product launch',
  text: { brand, nav: 'Features, Specs, Buy', headline, body, button },
  controls: [
    color('background', 'Background', background), color('primary', 'Product color', primary), color('accent', 'Accent', accent),
    ...common({ glow: 0.03, ...place }),
  ],
})));

// Motion heroes: full-screen animated background with a floating menu bar.
// id, name, brand, headline, description, button, background, primary, accent, angle
const FLOW = [
  ['silk', 'Silk light streams', 'Veyra', 'Think in light. Ship in days.', 'An AI workspace that turns rough ideas into finished design.', 'Start free', '#010205', '#0e7bd6', '#ff7a1a', -34],
  ['aurora', 'Aurora curtains', 'Northline', 'Calm data. Clear calls.', 'Analytics that tells your team what changed and why.', 'See it live', '#01060a', '#21f2a0', '#7b4dff', 0],
  ['ink', 'Liquid ink', 'Inkwell', 'Write freely. Publish boldly.', 'A writing studio for teams who care about every word.', 'Open the studio', '#05030a', '#e0338a', '#3a66ff', 0],
  ['beams', 'Stage light beams', 'Lumora', 'Put your work in the spotlight.', 'Host launches and premieres that feel like an event.', 'Book a tour', '#030207', '#ffb347', '#ff4d6d', 0],
  ['contour', 'Contour map', 'Terrain', 'Map the unknown. Move first.', 'Location intelligence for planners and field teams.', 'Request access', '#030705', '#2fbf71', '#d9f99d', 0],
  ['nebula', 'Deep nebula', 'Orrery', 'Big questions. Fast answers.', 'A research assistant that reads alongside you.', 'Ask anything', '#020208', '#6d5dfc', '#ff6bd6', 0],
  ['ripple', 'Sound ripples', 'Resona', 'Every voice. Every room.', 'Studio-quality meetings from any microphone.', 'Try it today', '#02070c', '#27d3ff', '#3355ff', 0],
  ['neon', 'Neon ribbons', 'Cadence', 'Keep the flow. Skip the busywork.', 'Automations that connect the tools you already use.', 'Build a flow', '#07030c', '#ff2e88', '#22d3ee', -18],
  ['orbs', 'Soft colour orbs', 'Bloomly', 'Feel better. A little every day.', 'Gentle routines and reminders for a steadier week.', 'Get the app', '#0b0710', '#ff8a5b', '#8b7bff', 0],
  ['horizon', 'Digital horizon', 'Gridworks', 'Build further. Scale quietly.', 'Cloud infrastructure that stays out of your way.', 'Deploy now', '#03020b', '#7c3aed', '#06b6d4', 0],
];

TEMPLATES.push(...FLOW.map(([id, name, brand, headline, body, button, background, primary, accent, angle]) => ({
  id, name, layout: 'hero', category: 'Motion hero',
  text: { brand, nav: 'Home, Features, Pricing, About', headline, body, button },
  controls: [
    color('background', 'Background', background), color('primary', 'First light', primary), color('accent', 'Second light', accent),
    range('detail', 'Pattern detail', 1, 0.5, 2, 0.05), range('angle', 'Pattern angle', angle, -90, 90, 1, true),
    ...common({ glow: 0.1 }),
  ],
})));

// Creator landing pages: moving photo and video cards around a headline.
// id, name, brand, badge, headline, description, button, note, background, accent, text color
const MEDIA = [
  ['arc', 'Curved video strip', 'Reelix', 'Join 8,000 happy creators', 'Turn viewers into fans with short video', 'Our creators script, film and edit clips that move your business forward.', 'Get started', 'Grow your brand', '#f7f2e9', '#ff6f5e', '#141210'],
  ['fan', 'Fanned photo deck', 'Keepsake', 'New: shared albums', 'Every memory, dealt beautifully', 'Collect the best shots from your crew and share them as one deck.', 'Make your first deck', 'hover-worthy', '#2a1233', '#e8589a', '#fbeef6'],
  ['columns', 'Scrolling portfolio wall', 'Studio Mosaic', 'Booking for spring', 'Content that keeps scrolling minds still', 'Photography and film for food, travel and lifestyle brands.', 'See the work', 'fresh weekly', '#e6f4ec', '#14795a', '#0f2a20'],
  ['orbit', 'Creator orbit', 'CircleUp', '120 countries', 'Your people are already here', 'Meet creators, swap ideas and launch campaigns together.', 'Find creators', 'say hi!', '#2438e8', '#ff9d2e', '#ffffff'],
  ['wall', 'Tilted film wall', 'CUTLINE', 'Editors on demand', 'Raw footage in. Stories out.', 'Send your clips today and get a finished cut back fast.', 'Upload footage', 'no contracts', '#0b0b0c', '#f5d90a', '#ffffff'],
];

TEMPLATES.push(...MEDIA.map(([id, name, brand, badge, headline, body, button, note, background, accent, ink]) => ({
  id, name, layout: 'media', category: 'Creator', ink,
  text: { brand, nav: 'Brands, Creators, Pricing, Contact', badge, headline, body, button, note, media: '' },
  controls: [
    color('background', 'Background', background), color('accent', 'Accent', accent),
    ...common().filter((c) => c.key !== 'glow'),
  ],
})));

TEMPLATES.push(...AUTH);

// Position, look and motion of the text block, shared by every template.
export const TEXT_CONTROLS = [
  ['Text placement', [
    range('textX', 'Move text left or right', 0, -60, 60, 1),
    range('textY', 'Move text up or down', 0, -60, 60, 1),
    range('textSize', 'Text size', 1, 0.6, 1.6, 0.05),
    color('textColor', 'Text color', '#ffffff'),
  ]],
  ['Text motion', [
    { key: 'textMotion', label: 'Animation', value: 'none', type: 'select', options: [['none', 'None'], ['fade', 'Fade in'], ['rise', 'Slide up'], ['float', 'Float'], ['pulse', 'Pulse'], ['letters', 'Letter-by-letter reveal'], ['words', 'Word-by-word reveal'], ['typewriter', 'Typewriter'], ['scramble', 'Text scramble'], ['decode', 'Random character decoding'], ['blur', 'Blur to focus'], ['zoom', 'Fade in with scale'], ['split', 'Split-text reveal'], ['rotate', 'Rotating loading words'], ['counter', 'Percentage counter']] },
    range('textSpeed', 'Text motion speed', 1, 0.2, 3, 0.1),
    range('textDelay', 'Delay between letters or words', 1, 0.2, 3, 0.1),
    { key: 'loadingWords', label: 'Rotating words (comma separated)', value: 'Loading, Rendering, Polishing, Ready', type: 'text' },
  ]],
];

export const defaultsFor = (t) => ({
  ...t.text,
  ...Object.fromEntries([...t.controls, ...TEXT_CONTROLS.flatMap(([, list]) => list)].map((c) => [c.key, c.value])),
  ...(t.ink && { textColor: t.ink }),
});

export const buildKeyFor = (t, v) =>
  t.controls.filter((c) => !c.live).map((c) => v[c.key]).join('|');
