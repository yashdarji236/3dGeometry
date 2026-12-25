// GeoKit: The 3D Website Experience Studio
// 20 High-Craft ExperienceDefinitions across the 5 Main Experience Collections
// Informed by real-time Three.js capabilities (InstancedMesh, ShaderMaterial, Exploded Assemblies, Particle Systems)

function makeSchema(geometryType) {
  switch (geometryType) {
    case 'instancedShards':
      return [
        { key: 'shardCount', label: 'Instanced Shards', min: 150, max: 1600, step: 50, default: 900 },
        { key: 'orbitRadius', label: 'Constellation Radius', min: 1.4, max: 3.8, step: 0.1, default: 2.3 },
        { key: 'coreRadius', label: 'Reactor Core Size', min: 0.25, max: 0.9, step: 0.05, default: 0.48 },
      ];
    case 'botanicalWorld':
      return [
        { key: 'petalCount', label: 'Petal Layers', min: 6, max: 24, step: 2, default: 14 },
        { key: 'trailCount', label: 'Spline Trails', min: 4, max: 24, step: 2, default: 12 },
        { key: 'particleCount', label: 'Firefly Particles', min: 80, max: 600, step: 20, default: 260 },
      ];
    case 'orbitalTunnel':
      return [
        { key: 'ringCount', label: 'Tunnel Rings', min: 8, max: 36, step: 2, default: 20 },
        { key: 'tunnelRadius', label: 'Tunnel Radius', min: 0.9, max: 2.2, step: 0.1, default: 1.45 },
        { key: 'depthSpan', label: 'Tunnel Depth', min: 4, max: 14, step: 0.5, default: 9.0 },
      ];
    case 'duneEnvironment':
      return [
        { key: 'amp', label: 'Dune Height', min: 0.2, max: 1.4, step: 0.05, default: 0.65 },
        { key: 'freq', label: 'Ridge Frequency', min: 0.6, max: 3.0, step: 0.1, default: 1.35 },
        { key: 'vesselScale', label: 'Hero Vessel Scale', min: 0.5, max: 1.6, step: 0.05, default: 1.0 },
      ];
    case 'voxelTorus':
      return [
        { key: 'voxelCount', label: 'Instanced Voxels', min: 300, max: 2000, step: 50, default: 1200 },
        { key: 'radius', label: 'Torus Radius', min: 0.8, max: 1.8, step: 0.05, default: 1.2 },
        { key: 'twist', label: 'Swarm Twist', min: 0.5, max: 5.0, step: 0.1, default: 2.4 },
      ];
    case 'waveContours':
      return [
        { key: 'layers', label: 'Contour Layers', min: 3, max: 12, step: 1, default: 7 },
        { key: 'lobes', label: 'Wave Lobes', min: 3, max: 9, step: 1, default: 5 },
        { key: 'amp', label: 'Undulation', min: 0.08, max: 0.45, step: 0.02, default: 0.24 },
      ];
    case 'cellularVault':
      return [
        { key: 'ribCount', label: 'Architectural Ribs', min: 6, max: 24, step: 2, default: 14 },
        { key: 'twist', label: 'Vault Curvature', min: 0.2, max: 2.5, step: 0.1, default: 1.1 },
        { key: 'radius', label: 'Vault Span', min: 0.8, max: 1.8, step: 0.05, default: 1.3 },
      ];
    case 'mengerSponge':
      return [
        { key: 'level', label: 'Fractal Iterations', min: 1, max: 2, step: 1, default: 2 },
        { key: 'size', label: 'Bounding Size', min: 1.2, max: 2.4, step: 0.1, default: 1.85 },
      ];
    case 'explodedProduct':
      return [
        { key: 'explodeFactor', label: 'Explode Separation', min: 0, max: 1.8, step: 0.05, default: 0.85 },
        { key: 'bezelRadius', label: 'Bezel Diameter', min: 0.7, max: 1.4, step: 0.05, default: 1.05 },
        { key: 'ringSegments', label: 'Strap Links', min: 12, max: 36, step: 2, default: 24 },
      ];
    case 'acousticStage':
      return [
        { key: 'ringCount', label: 'Acoustic Rings', min: 3, max: 10, step: 1, default: 6 },
        { key: 'particleCount', label: 'Resonance Particles', min: 120, max: 800, step: 40, default: 420 },
        { key: 'pulseAmp', label: 'Wave Pulse', min: 0.05, max: 0.4, step: 0.02, default: 0.16 },
      ];
    case 'liquidShader':
    case 'shaderRipple':
      return [
        { key: 'distortion', label: 'Shader Distortion', min: 0.05, max: 0.8, step: 0.02, default: 0.28 },
        { key: 'noiseFreq', label: 'Noise Frequency', min: 1.0, max: 6.0, step: 0.2, default: 2.6 },
        { key: 'chromatic', label: 'Chromatic Shift', min: 0, max: 1.0, step: 0.05, default: 0.45 },
      ];
    case 'particleFlow':
      return [
        { key: 'particleCount', label: 'Flow Particles', min: 300, max: 2000, step: 100, default: 1200 },
        { key: 'radius', label: 'Field Radius', min: 1.0, max: 2.6, step: 0.1, default: 1.75 },
        { key: 'turbulence', label: 'Curl Turbulence', min: 0.2, max: 2.5, step: 0.1, default: 1.1 },
      ];
    default:
      return [
        { key: 'radius', label: 'Scale Radius', min: 0.6, max: 2.0, step: 0.05, default: 1.25 },
        { key: 'twist', label: 'Twist / Curvature', min: 0, max: 4.5, step: 0.1, default: 1.6 },
        { key: 'noiseIntensity', label: 'Noise Deformation', min: 0, max: 0.5, step: 0.02, default: 0 },
      ];
  }
}

// [name, collection, subCategory, geometryType, params, difficulty, tier, featured, visualConcept, howItWorks]
const RAW_EXPERIENCES = [
  // 01: INTERACTIVE 3D ENVIRONMENTS (4)
  [
    'Helios Constellation Reactor',
    'Interactive 3D Environments',
    'Spatial Particle Worlds',
    'instancedShards',
    { shardCount: 900, orbitRadius: 2.3, coreRadius: 0.48 },
    'Advanced',
    'pro',
    true,
    'An orbital WebGL reactor featuring 900+ instanced crystalline shards suspended around a luminous core and dual gimbal rings.',
    'Uses THREE.InstancedMesh to render hundreds of oriented shards in a single draw call while animating orbital phase per frame.',
  ],
  [
    'Botanical Particle Sanctuary',
    'Interactive 3D Environments',
    'Organic Ambient Worlds',
    'botanicalWorld',
    { petalCount: 14, trailCount: 12, particleCount: 260 },
    'Intermediate',
    'free',
    true,
    'A serene dark-studio botanical centerpiece surrounded by sweeping metallic spline trails and drifting firefly particles.',
    'Combines layered parametric petals, CatmullRomCurve3 tube trails, and a custom Points buffer with sinusoidal drift.',
  ],
  [
    'Infinite Orbital Tunnel',
    'Interactive 3D Environments',
    'Depth-Based Environments',
    'orbitalTunnel',
    { ringCount: 20, tunnelRadius: 1.45, depthSpan: 9.0 },
    'Beginner',
    'free',
    false,
    'A futuristic spatial depth tunnel of concentric geometric frames engineered for hero backgrounds and scroll-through sections.',
    'Positions spaced polygonal rings along the Z-axis and cycles their depth offset continuously for seamless infinite travel.',
  ],
  [
    'Golden Dune Horizon',
    'Interactive 3D Environments',
    'Atmospheric 3D Scenes',
    'duneEnvironment',
    { amp: 0.65, freq: 1.35, vesselScale: 1.0 },
    'Intermediate',
    'pro',
    true,
    'Warm procedural desert dunes cradling a floating glass-and-metal monolith stage with smooth zoom and pointer parallax.',
    'Generates a subdivided terrain plane displaced by multi-octave sine ridges paired with a reflective floating centerpiece.',
  ],

  // 02: PROCEDURAL ART & GENERATIVE DESIGN (4)
  [
    'Toroidal Voxel Swarm',
    'Procedural Art & Generative Design',
    'Generative Sculptures',
    'voxelTorus',
    { voxelCount: 1200, radius: 1.2, twist: 2.4 },
    'Advanced',
    'pro',
    true,
    'Thousands of instanced micro-cubes arranged along a twisted parametric torus with dual-tone metallic highlights.',
    'Samples a twisted toroidal manifold and assigns per-instance transforms and colors inside a single THREE.InstancedMesh.',
  ],
  [
    'Nested Wave Contours',
    'Procedural Art & Generative Design',
    'Parametric Ribbons',
    'waveContours',
    { layers: 7, lobes: 5, amp: 0.24 },
    'Intermediate',
    'free',
    true,
    'Multi-layered organic contour ribbons rippling inward with architectural depth and tactile matte-satin shading.',
    'Extrudes concentric harmonic splines with progressive phase offsets and subtle vertical elevation.',
  ],
  [
    'Parametric Cellular Vault',
    'Procedural Art & Generative Design',
    'Parametric Structures',
    'cellularVault',
    { ribCount: 14, twist: 1.1, radius: 1.3 },
    'Intermediate',
    'free',
    false,
    'Sculptural white-ivory interlocking ribs inspired by generative architecture and curved Voronoi shells.',
    'Sweeps rotated radial arch profiles along a helical twist axis to form self-supporting cellular bays.',
  ],
  [
    'Recursive Fractal Lattice',
    'Procedural Art & Generative Design',
    'Fractals',
    'mengerSponge',
    { level: 2, size: 1.85 },
    'Intermediate',
    'free',
    false,
    'A precision recursive Menger sponge lattice showcasing self-similar geometric subdivision in real time.',
    'Recursively subdivides a cubic volume into 20 sub-cells per iteration and merges the resulting geometry.',
  ],

  // 03: ADVANCED MOTION EXPERIENCES (4)
  [
    'Scroll-Driven Kinetic Helix',
    'Advanced Motion Experiences',
    'Scroll-Driven 3D',
    'dnaHelix',
    { radius: 0.82, turns: 2.6, height: 2.4, rungs: 14 },
    'Beginner',
    'free',
    true,
    'A dual-strand helical kinetic structure built to synchronize rotation and vertical travel with page scroll or timeline scrubbing.',
    'Constructs twin CatmullRomCurve3 helices joined by instanced cross-rungs, driven by scrollY or timeline progress.',
  ],
  [
    'Morphing Harmonic Core',
    'Advanced Motion Experiences',
    'Interactive Morphing',
    'sphericalHarmonic',
    { m1: 4, m2: 3, radius: 1.2, seg: 46 },
    'Intermediate',
    'pro',
    true,
    'A fluid spherical harmonic sculpture that continuously morphs its surface topology in response to motion and noise.',
    'Evaluates spherical harmonic basis functions over (theta, phi) and applies real-time vertex displacement per frame.',
  ],
  [
    'Mouse-Reactive Ribbon Array',
    'Advanced Motion Experiences',
    'Mouse-Reactive Motion',
    'twistedBox',
    { width: 1.1, height: 2.3, depth: 1.1, twist: 2.2, segY: 28 },
    'Beginner',
    'free',
    false,
    'A sleek twisted monolith that responds to pointer velocity with dynamic scaling and damped spring inertia.',
    'Twists a segmented prism along Y and modulates scale smoothly from pointer movement speed.',
  ],
  [
    'Dynamic Wireframe Gyroscope',
    'Advanced Motion Experiences',
    'Kinetic Wireframes',
    'gyroscope',
    { rings: 4, radius: 1.32, tube: 0.065 },
    'Beginner',
    'free',
    false,
    'Precision counter-rotating gimbal rings ideal for tech hero sections, loading states, and telemetry showcases.',
    'Nests tilted TorusGeometry rings with independent rotation axes and crisp metallic/wireframe rendering.',
  ],

  // 04: PREMIUM 3D PRODUCT EXPERIENCES (4)
  [
    'Exploded Chronometer Stage',
    'Premium 3D Product Experiences',
    'Exploded-View Showcases',
    'explodedProduct',
    { explodeFactor: 0.85, bezelRadius: 1.05, ringSegments: 24 },
    'Advanced',
    'pro',
    true,
    'A multi-part luxury hardware assembly with a real-time Explode Separation slider separating bezel, dial, core, crown, and strap.',
    'Groups precision mechanical sub-meshes and interpolates their axial Z-offsets via the timeline or Explode slider.',
  ],
  [
    'Acoustic Earbud Halo',
    'Premium 3D Product Experiences',
    'Interactive Product Stages',
    'acousticStage',
    { ringCount: 6, particleCount: 420, pulseAmp: 0.16 },
    'Intermediate',
    'pro',
    true,
    'A sleek matte-and-glass hardware pod suspended at the center of pulsing concentric acoustic particle waves.',
    'Surrounds a chamfered capsule assembly with radially expanding particle rings modulated by sinusoidal wave energy.',
  ],
  [
    'Glass Fragrance Vessel',
    'Premium 3D Product Experiences',
    'Product Material Stages',
    'glassVessel',
    { radius: 0.72, height: 1.65 },
    'Intermediate',
    'free',
    false,
    'A minimalist frosted-glass flacon and sculpted metallic cap rendered with studio rim lighting and zoom-on-hold.',
    'Combines LatheGeometry glass body, fluted cap, and high-specular studio lighting with transparent PBR shading.',
  ],
  [
    'Cinematic Monolith Pedestal',
    'Premium 3D Product Experiences',
    'Product Lighting Stages',
    'crystal',
    { sides: 6, height: 1.9, radius: 0.7, tip: 0.55 },
    'Beginner',
    'free',
    false,
    'A faceted crystal product centerpiece staged with soft studio shadows and configurable rim-light angles.',
    'Merges hexagonal prism and pyramidal caps with flat-shaded MeshStandardMaterial for crisp facet reflections.',
  ],

  // 05: EXPERIMENTAL WEB VISUALS (4)
  [
    'Liquid Shader Sphere',
    'Experimental Web Visuals',
    'WebGL Shader Experiments',
    'liquidShader',
    { distortion: 0.28, noiseFreq: 2.6, chromatic: 0.45 },
    'Advanced',
    'pro',
    true,
    'A custom GLSL vertex-and-fragment shader sphere with organic liquid surface ripples and iridescent chromatic highlights.',
    'Runs custom GLSL Simplex-style wave displacement in the vertex shader and Fresnel-based iridescent coloring in the fragment shader.',
  ],
  [
    'Chromatic Ripple Plane',
    'Experimental Web Visuals',
    'Interactive Displacement',
    'shaderRipple',
    { distortion: 0.32, noiseFreq: 3.0, chromatic: 0.5 },
    'Intermediate',
    'free',
    true,
    'An interactive WebGL shader surface that ripples and shifts chromatic spectrums as you orbit or move across it.',
    'Evaluates multi-wave radial interference in a custom GLSL ShaderMaterial with real-time uniform updates.',
  ],
  [
    'Attractor Particle Flow',
    'Experimental Web Visuals',
    'Particle Simulations',
    'particleFlow',
    { particleCount: 1200, radius: 1.75, turbulence: 1.1 },
    'Intermediate',
    'free',
    false,
    'A 1,200-particle 3D flow field swirling around a central attractor with adjustable curl turbulence.',
    'Updates a BufferGeometry Points system along a 3D trigonometric curl-attractor field at 60fps.',
  ],
  [
    'Trefoil Knot Portal',
    'Experimental Web Visuals',
    'Abstract Simulations',
    'torusKnot',
    { radius: 0.95, tube: 0.24, p: 2, q: 3, tubularSegments: 140, radialSegments: 18 },
    'Beginner',
    'free',
    false,
    'A continuous mathematical trefoil portal with high-segment tubular geometry and glowing emissive accents.',
    'Generates a high-resolution TorusKnotGeometry with customizable winding numbers (p, q) and PBR sheen.',
  ],
];

const DEFAULT_COLORS = [
  { primary: '#C5F36A', wireframe: '#F4F5F6', emissive: '#10B981', background: '#090A0C' },
  { primary: '#67E8F9', wireframe: '#F4F5F6', emissive: '#06B6D4', background: '#090A0C' },
  { primary: '#E2E8F0', wireframe: '#C5F36A', emissive: '#8B5CF6', background: '#090A0C' },
  { primary: '#FCD34D', wireframe: '#F4F5F6', emissive: '#D97706', background: '#090A0C' },
  { primary: '#34D399', wireframe: '#F4F5F6', emissive: '#059669', background: '#090A0C' },
];

const shapesCatalog = RAW_EXPERIENCES.map(
  ([name, category, subCategory, geometryType, params, difficulty, subscriptionTier, featured, visualConcept, howItWorks], index) => {
    const id = index + 1;
    const palette = DEFAULT_COLORS[index % DEFAULT_COLORS.length];
    return {
      id,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
      name,
      category,
      subCategory,
      geometryType,
      description: visualConcept,
      visualConcept,
      howItWorks,
      difficulty,
      subscriptionTier,
      technology: geometryType.includes('Shader') ? 'Three.js + GLSL Shaders' : geometryType.includes('instanced') || geometryType === 'voxelTorus' ? 'Three.js + InstancedMesh' : 'Three.js / WebGL2',
      featured,
      defaultRenderMode: 'solid',
      params,
      supportedParameters: makeSchema(geometryType),
      exportCapabilities: ['React', 'R3F', 'Three.js', 'Prompt', 'JSON', 'GLB'],
      defaultColors: { ...palette },
      defaultMotion: {
        autoMove: true,
        autoPreset: 'orbitSpin',
        rotSpeedX: 0.003,
        rotSpeedY: 0.008,
        rotSpeedZ: 0.001,
        floatAmplitude: 0.12,
        floatFrequency: 1.4,
        touchMove: true,
        touchInertia: 0.92,
        springBack: false,
        sizeOnMove: true,
        sizeSensitivity: 0.22,
        minScale: 0.82,
        maxScale: 1.35,
      },
      tags: [
        category.toLowerCase().split(' ')[0],
        subCategory.toLowerCase().split(' ')[0],
        geometryType,
        difficulty.toLowerCase(),
        subscriptionTier,
      ],
    };
  }
);

module.exports = { shapesCatalog };
