// GeoKit: first five reference-inspired 3D visual templates.
// The catalog intentionally starts small: each item is a complete visual direction,
// not a basic primitive. Reference images are visual inspiration/preview artwork.
const COLLECTION = 'Reference-Inspired 3D Templates';

function makeSchema(type) {
  const schemas = {
    botanicalWorld: [
      { key: 'petalCount', label: 'Petal Layers', min: 6, max: 24, step: 2, default: 14 },
      { key: 'trailCount', label: 'Spline Trails', min: 4, max: 24, step: 2, default: 12 },
      { key: 'particleCount', label: 'Floating Particles', min: 80, max: 600, step: 20, default: 260 },
    ],
    duneEnvironment: [
      { key: 'amp', label: 'Terrain Height', min: 0.2, max: 1.4, step: 0.05, default: 0.65 },
      { key: 'freq', label: 'Ridge Frequency', min: 0.6, max: 3, step: 0.1, default: 1.35 },
      { key: 'vesselScale', label: 'Centerpiece Scale', min: 0.5, max: 1.6, step: 0.05, default: 1 },
    ],
    explodedProduct: [
      { key: 'explodeFactor', label: 'Explode Separation', min: 0, max: 1.8, step: 0.05, default: 0.85 },
      { key: 'bezelRadius', label: 'Product Scale', min: 0.7, max: 1.4, step: 0.05, default: 1.05 },
      { key: 'ringSegments', label: 'Detail Segments', min: 12, max: 36, step: 2, default: 24 },
    ],
    voxelTorus: [
      { key: 'voxelCount', label: 'Particle Instances', min: 300, max: 2000, step: 50, default: 1200 },
      { key: 'radius', label: 'Field Radius', min: 0.8, max: 1.8, step: 0.05, default: 1.2 },
      { key: 'twist', label: 'Flow Twist', min: 0.5, max: 5, step: 0.1, default: 2.4 },
    ],
    waveContours: [
      { key: 'layers', label: 'Contour Layers', min: 3, max: 12, step: 1, default: 7 },
      { key: 'lobes', label: 'Wave Lobes', min: 3, max: 9, step: 1, default: 5 },
      { key: 'amp', label: 'Surface Undulation', min: 0.08, max: 0.45, step: 0.02, default: 0.24 },
    ],
  };
  return schemas[type] || [];
}

const RAW_TEMPLATES = [
  {
    id: 1,
    name: 'Organic Contour Labyrinth',
    slug: 'organic-contour-labyrinth',
    geometryType: 'waveContours',
    subCategory: 'Parametric Organic Sculpture',
    description: 'A layered, flowing topographic sculpture with deep contour lines, smooth organic ridges and a premium dark-studio finish.',
    howItWorks: 'Builds stacked harmonic contour geometry with independent depth and phase offsets. Use it as an abstract hero visual or a full-screen generative art scene.',
    params: { layers: 7, lobes: 5, amp: 0.24 },
    referenceImage: 'https://raw.githubusercontent.com/yashdarji236/3dGeometry/main/ref/6XYAGiX6Fxq5RXbi8Y6hz_vOwX7bThBbm_Xq-NRj6xR6dfA2XvetayhrVodLyd7FKIowAOWnK4sL74wAQSeQFr863C4YDnZe8Qki0gBiQ2ccKYXQOLxsip9XZVF3cJKj5p2XCmjRLJDAxSGy82xS9uk0307PknyZ8q11YxSNx8I.jpg',
    difficulty: 'Advanced', subscriptionTier: 'free', featured: true,
    defaultColors: { primary: '#1F8A63', wireframe: '#D7F5E8', emissive: '#0B6B4B', background: '#050807' },
    tags: ['organic', 'contour', 'labyrinth', 'parametric'],
  },
  {
    id: 2,
    name: 'Botanical Particle Sanctuary',
    slug: 'botanical-particle-sanctuary',
    geometryType: 'botanicalWorld',
    subCategory: 'Generative Botanical Environment',
    description: 'A sculptural botanical centerpiece surrounded by delicate metallic trails and a drifting field of luminous particles.',
    howItWorks: 'Combines layered petal meshes, Catmull-Rom spline trails and a lightweight animated particle field for an atmospheric environment.',
    params: { petalCount: 14, trailCount: 12, particleCount: 260 },
    referenceImage: 'https://raw.githubusercontent.com/yashdarji236/3dGeometry/main/ref/KUC9yzseyv49kaaYElxGPKhAqqincGaERvSYQR5TMLxRz7d763GRkNIszqxWpIZMmj8LJx6Wx-EHomdQJKqrE-ynBSsvx1NlIPsqDneCAXojqyfmeKvG9J0SHU47801zRF5sqt-Og6jYrXZoAYCrl21R7WmVIdOBklSpUin0Ha8.jpg',
    difficulty: 'Intermediate', subscriptionTier: 'free', featured: true,
    defaultColors: { primary: '#A7F3D0', wireframe: '#F0FDF4', emissive: '#10B981', background: '#07110E' },
    tags: ['botanical', 'organic', 'particles', 'ambient'],
  },
  {
    id: 3,
    name: 'Exploded Chronometer Showcase',
    slug: 'exploded-chronometer-showcase',
    geometryType: 'explodedProduct',
    subCategory: 'Exploded Product Visualization',
    description: 'A premium mechanical product presentation with separated precision layers, metallic surfaces and a dramatic studio composition.',
    howItWorks: 'Builds a grouped product assembly and exposes an explode-separation parameter so individual layers can be inspected in the 3D studio.',
    params: { explodeFactor: 0.85, bezelRadius: 1.05, ringSegments: 24 },
    referenceImage: 'https://raw.githubusercontent.com/yashdarji236/3dGeometry/main/ref/QXs_Cfov4oNfB1Xg7es_0CZYwkDVUlfTDGwS1dJuRRpZUP1FCWbRJq3lQ77PS6Rli33f_JtAV92eBRFD8IuBFTsVgTMCX8rELIwHkI_LaaEz8qX-NCuqebY9PVMIoVEmzyILU3-MARdFw-iq9uGgPOBAtJli2Tgwxmv7jaMfTm4.jpg',
    difficulty: 'Advanced', subscriptionTier: 'pro', featured: true,
    defaultColors: { primary: '#D6B77A', wireframe: '#F5EAD4', emissive: '#9B7139', background: '#090909' },
    tags: ['product', 'exploded', 'mechanical', 'showcase'],
  },
  {
    id: 4,
    name: 'Helios Crystal Particle Field',
    slug: 'helios-crystal-particle-field',
    geometryType: 'instancedShards',
    subCategory: 'Instanced Particle Sculpture',
    description: 'A dense constellation of crystalline shards orbiting a luminous core with layered spatial depth and cool emissive highlights.',
    howItWorks: 'Uses Three.js InstancedMesh to render a large shard field efficiently, with animated orbital rings and a central reactor.',
    params: { shardCount: 900, orbitRadius: 2.3, coreRadius: 0.48 },
    referenceImage: 'https://raw.githubusercontent.com/yashdarji236/3dGeometry/main/ref/R_IEAoRolscrt12doIg4R_ZVQkDBqQ04bYG_62SK0oKZ6c2cfdfZaAInqxzM0WvFpnXWNPmfJUUO1c5imQgjJH72nLDc8S8tCqMTiuDZha3KDstEHI3F-Lc5QErefoKLdIXEoFiAE2KpqfJpKmve35F2XBW5_xaoCG27Asvh0i8.jpg',
    difficulty: 'Advanced', subscriptionTier: 'pro', featured: true,
    defaultColors: { primary: '#67E8F9', wireframe: '#E0F2FE', emissive: '#06B6D4', background: '#050A12' },
    tags: ['crystal', 'particles', 'instancing', 'reactor'],
  },
  {
    id: 5,
    name: 'Porcelain Cellular Architecture',
    slug: 'porcelain-cellular-architecture',
    geometryType: 'cellularVault',
    subCategory: 'Parametric Architectural Form',
    description: 'An ivory architectural shell formed from interlocking curved ribs, perforated negative space and soft sculptural lighting.',
    howItWorks: 'Sweeps repeated radial profiles along a controlled curvature to create a ribbed parametric structure with adjustable span and twist.',
    params: { ribCount: 14, twist: 1.1, radius: 1.3 },
    referenceImage: 'https://raw.githubusercontent.com/yashdarji236/3dGeometry/main/ref/jT3iTpPAgF-efNAXhzkw-8FEzwPefP3vH-0BN39bAzKtmf_S7YxRa12jjoS9UhxPOr_wOOmRXXnvp-LYhkVSIo6zayJlAnWD-uUlzZ528Pe3bPtFlrYIdFNaNhQ-m8m8bWy5ZFVmDRfdEma0zq4aHWXxCLoHseozw_s3XC8OS_Y.jpg',
    difficulty: 'Intermediate', subscriptionTier: 'free', featured: true,
    defaultColors: { primary: '#E9E2D2', wireframe: '#FFFFFF', emissive: '#B9A98A', background: '#11100E' },
    tags: ['architecture', 'cellular', 'porcelain', 'parametric'],
  },
];

const shapesCatalog = RAW_TEMPLATES.map((item) => ({
  ...item,
  category: COLLECTION,
  technology: item.geometryType === 'instancedShards' || item.geometryType === 'voxelTorus'
    ? 'Three.js + InstancedMesh'
    : 'Three.js / WebGL',
  visualConcept: item.description,
  exportCapabilities: ['React', 'R3F', 'Three.js', 'Prompt', 'JSON', 'GLB'],
  defaultRenderMode: 'solid',
  supportedParameters: makeSchema(item.geometryType),
  defaultMotion: {
    autoMove: true, autoPreset: 'orbitSpin',
    rotSpeedX: 0.003, rotSpeedY: 0.008, rotSpeedZ: 0.001,
    floatAmplitude: 0.12, floatFrequency: 1.4,
    touchMove: true, touchInertia: 0.92, springBack: false,
    sizeOnMove: true, sizeSensitivity: 0.22, minScale: 0.82, maxScale: 1.35,
  },
}));

module.exports = { shapesCatalog };
