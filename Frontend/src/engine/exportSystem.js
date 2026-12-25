import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { buildConfiguredMeshGroup } from './geometryFactory';

export function buildSpecJSON(shape, config) {
  const mergedParams = { ...(shape.params || {}), ...(config.geometryParams || {}) };
  return {
    name: shape.name,
    slug: shape.slug,
    category: shape.category,
    subCategory: shape.subCategory,
    difficulty: shape.difficulty,
    geometryType: shape.geometryType,
    parameters: mergedParams,
    appearance: {
      renderMode: config.renderMode,
      primaryColor: config.primaryColor,
      wireframeColor: config.wireframeColor,
      emissiveColor: config.emissiveColor,
      emissiveIntensity: config.emissiveIntensity,
      metalness: config.metalness,
      roughness: config.roughness,
      opacity: config.opacity,
      wireOpacity: config.wireOpacity,
      flatShading: config.flatShading,
      showVertices: config.showVertices,
    },
    motion: {
      autoMove: config.autoMove,
      autoPreset: config.autoPreset,
      rotSpeedX: config.rotSpeedX,
      rotSpeedY: config.rotSpeedY,
      rotSpeedZ: config.rotSpeedZ,
      floatAmplitude: config.floatAmplitude,
      floatFrequency: config.floatFrequency,
      morphIntensity: config.morphIntensity || 0,
      touchMove: config.touchMove,
      touchInertia: config.touchInertia,
      springBack: config.springBack,
      sizeOnMove: config.sizeOnMove,
      sizeSensitivity: config.sizeSensitivity,
      minScale: config.minScale,
      maxScale: config.maxScale,
      scrollInteraction: Boolean(config.scrollInteraction),
    },
    cameraAndLighting: {
      backgroundColor: config.backgroundColor,
      cameraDistance: config.cameraDistance ?? 4.8,
      cameraFov: config.cameraFov ?? 45,
      ambientIntensity: config.ambientIntensity ?? 0.55,
      directionalIntensity: config.directionalIntensity ?? 2.4,
      pointIntensity: config.pointIntensity ?? 1.4,
      shadows: Boolean(config.shadows),
      showGrid: Boolean(config.showGrid),
      showAxes: Boolean(config.showAxes),
    },
  };
}

export function generateAgentPrompt(shape, config, agent = 'Universal') {
  const spec = buildSpecJSON(shape, config);
  const agentHeader =
    agent === 'Cursor'
      ? 'You are implementing a production Three.js/React component inside Cursor.'
      : agent === 'Claude'
      ? 'Act as a senior Three.js creative developer. Output clean, modular TypeScript/React code.'
      : agent === 'Lovable / Bolt'
      ? 'Generate a complete Vite + React + Three.js interactive 3D component with zero placeholders.'
      : agent === 'v0'
      ? 'Create a self-contained React + Three.js client component with responsive canvas sizing.'
      : 'Build a production-grade interactive 3D geometric component.';

  return `${agentHeader}

COMPONENT: "${shape.name}" (${shape.category} — ${shape.subCategory || shape.geometryType})
DIFFICULTY: ${shape.difficulty} | TARGET FRAMEWORK: React + Three.js (or React Three Fiber)

1. PROCEDURAL GEOMETRY CONSTRUCTION
- Geometry Type: \`${shape.geometryType}\`
- Exact Parameters: \`${JSON.stringify(spec.parameters)}\`
- Detail / Subdivision Boost: ${config.detailBoost || 0}
- Noise Deformation: intensity=${spec.parameters.noiseIntensity || 0}, frequency=${spec.parameters.noiseFrequency || 2}

2. MATERIAL & RENDERING
- Render Mode: \`${spec.appearance.renderMode}\`
- Primary Color: \`${spec.appearance.primaryColor}\` | Wireframe Color: \`${spec.appearance.wireframeColor}\`
- Emissive: \`${spec.appearance.emissiveColor}\` (intensity: ${spec.appearance.emissiveIntensity})
- PBR: metalness=${spec.appearance.metalness}, roughness=${spec.appearance.roughness}, flatShading=${spec.appearance.flatShading}, opacity=${spec.appearance.opacity}

3. CAMERA, LIGHTING & ENVIRONMENT
- Background: \`${spec.cameraAndLighting.backgroundColor}\`
- PerspectiveCamera: FOV=${spec.cameraAndLighting.cameraFov}deg, distance=${spec.cameraAndLighting.cameraDistance}
- Lighting: Ambient=${spec.cameraAndLighting.ambientIntensity}, Directional=${spec.cameraAndLighting.directionalIntensity}, Point=${spec.cameraAndLighting.pointIntensity}, Shadows=${spec.cameraAndLighting.shadows}

4. MOTION, INTERACTION & ACCESSIBILITY
- Auto-Rotation: ${spec.motion.autoMove ? `Enabled (${spec.motion.autoPreset}, speed=[${spec.motion.rotSpeedX}, ${spec.motion.rotSpeedY}, ${spec.motion.rotSpeedZ}])` : 'Disabled'}
- Floating: amplitude=${spec.motion.floatAmplitude}, frequency=${spec.motion.floatFrequency}
- Pointer/Touch Orbit: ${spec.motion.touchMove ? `Enabled (inertia=${spec.motion.touchInertia}, springBack=${spec.motion.springBack})` : 'Disabled'}
- Velocity Size-on-Move: ${spec.motion.sizeOnMove ? `scale = clamp(1 + velocity * ${spec.motion.sizeSensitivity}, ${spec.motion.minScale}, ${spec.motion.maxScale})` : 'Disabled'}
- Scroll Interaction: ${spec.motion.scrollInteraction ? 'Sync rotation & elevation to window.scrollY' : 'Disabled'}
- Performance & A11y: Dispose geometry/materials on unmount, cap pixelRatio at 2, respect \`prefers-reduced-motion: reduce\`, include aria-label on canvas container, and resize cleanly via ResizeObserver.

5. DETERMINISTIC CONFIGURATION SNAPSHOT
\`\`\`json
${JSON.stringify(spec, null, 2)}
\`\`\``;
}

function getGeometrySnippet(shape, params) {
  const r = params.radius || 1.35;
  switch (shape.geometryType) {
    case 'torusKnot':
      return `new THREE.TorusKnotGeometry(${params.radius || 0.92}, ${params.tube || 0.2}, ${params.tubularSegments || 140}, ${params.radialSegments || 16}, ${params.p || 2}, ${params.q || 3})`;
    case 'torus':
      return `new THREE.TorusGeometry(${params.radius || 1.15}, ${params.tube || 0.4}, ${params.radialSegments || 24}, ${params.tubularSegments || 64})`;
    case 'tetrahedron':
      return `new THREE.TetrahedronGeometry(${r}, ${params.detail || 0})`;
    case 'octahedron':
      return `new THREE.OctahedronGeometry(${r}, ${params.detail || 0})`;
    case 'dodecahedron':
      return `new THREE.DodecahedronGeometry(${r}, ${params.detail || 0})`;
    case 'box':
      return `new THREE.BoxGeometry(${params.width || 1.75}, ${params.height || 1.75}, ${params.depth || 1.75}, 4, 4, 4)`;
    default:
      return `new THREE.IcosahedronGeometry(${r}, ${params.detail ?? 1})`;
  }
}

export function generateReactComponentCode(shape, config) {
  const spec = buildSpecJSON(shape, config);
  const compName = shape.name.replace(/[^a-zA-Z0-9]/g, '') + 'Scene';
  const geoExpr = getGeometrySnippet(shape, spec.parameters);

  return `// Dependencies: npm install three
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export default function ${compName}() {
  const containerRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('${spec.cameraAndLighting.backgroundColor}');

    const camera = new THREE.PerspectiveCamera(${spec.cameraAndLighting.cameraFov}, el.clientWidth / el.clientHeight, 0.1, 100);
    camera.position.set(0, 0.4, ${spec.cameraAndLighting.cameraDistance});

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = ${1 - (spec.motion.touchInertia || 0.92)};

    const ambient = new THREE.AmbientLight('#ffffff', ${spec.cameraAndLighting.ambientIntensity});
    const dirLight = new THREE.DirectionalLight('#ffffff', ${spec.cameraAndLighting.directionalIntensity});
    dirLight.position.set(4, 6, 5);
    scene.add(ambient, dirLight);

    const geometry = ${geoExpr};
    const material = new THREE.MeshStandardMaterial({
      color: '${spec.appearance.primaryColor}',
      emissive: '${spec.appearance.emissiveColor}',
      emissiveIntensity: ${spec.appearance.emissiveIntensity},
      metalness: ${spec.appearance.metalness},
      roughness: ${spec.appearance.roughness},
      flatShading: ${spec.appearance.flatShading},
      wireframe: ${spec.appearance.renderMode === 'wireframe'},
      transparent: ${spec.appearance.opacity < 1},
      opacity: ${spec.appearance.opacity},
    });
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const onResize = () => {
      if (!el) return;
      camera.aspect = el.clientWidth / el.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
    };
    window.addEventListener('resize', onResize);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clock = new THREE.Clock();
    let rafId;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      if (${spec.motion.autoMove} && !reducedMotion) {
        mesh.rotation.x += ${spec.motion.rotSpeedX};
        mesh.rotation.y += ${spec.motion.rotSpeedY};
        mesh.position.y = Math.sin(t * ${spec.motion.floatFrequency}) * ${spec.motion.floatAmplitude};
      }
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={containerRef} aria-label="${shape.name} 3D Canvas" style={{ width: '100%', height: '500px' }} />;
}`;
}

export function generateR3FCode(shape, config) {
  const spec = buildSpecJSON(shape, config);
  const compName = shape.name.replace(/[^a-zA-Z0-9]/g, '') + 'R3F';

  return `// Dependencies: npm install three @react-three/fiber @react-three/drei
import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';

function GeometryMesh() {
  const meshRef = useRef();

  useFrame(({ clock }) => {
    if (!meshRef.current || !${spec.motion.autoMove}) return;
    const t = clock.getElapsedTime();
    meshRef.current.rotation.x += ${spec.motion.rotSpeedX};
    meshRef.current.rotation.y += ${spec.motion.rotSpeedY};
    meshRef.current.position.y = Math.sin(t * ${spec.motion.floatFrequency}) * ${spec.motion.floatAmplitude};
  });

  return (
    <mesh ref={meshRef} castShadow={${spec.cameraAndLighting.shadows}}>
      <icosahedronGeometry args={[${spec.parameters.radius || 1.35}, ${spec.parameters.detail ?? 1}]} />
      <meshStandardMaterial
        color="${spec.appearance.primaryColor}"
        emissive="${spec.appearance.emissiveColor}"
        emissiveIntensity={${spec.appearance.emissiveIntensity}}
        metalness={${spec.appearance.metalness}}
        roughness={${spec.appearance.roughness}}
        flatShading={${spec.appearance.flatShading}}
        wireframe={${spec.appearance.renderMode === 'wireframe'}}
        transparent={${spec.appearance.opacity < 1}}
        opacity={${spec.appearance.opacity}}
      />
    </mesh>
  );
}

export default function ${compName}() {
  return (
    <div style={{ width: '100%', height: '500px', background: '${spec.cameraAndLighting.backgroundColor}' }}>
      <Canvas camera={{ position: [0, 0.4, ${spec.cameraAndLighting.cameraDistance}], fov: ${spec.cameraAndLighting.cameraFov} }} shadows={${spec.cameraAndLighting.shadows}}>
        <color attach="background" args={['${spec.cameraAndLighting.backgroundColor}']} />
        <ambientLight intensity={${spec.cameraAndLighting.ambientIntensity}} />
        <directionalLight position={[4, 6, 5]} intensity={${spec.cameraAndLighting.directionalIntensity}} />
        <GeometryMesh />
        <OrbitControls enableDamping />
      </Canvas>
    </div>
  );
}`;
}

export function generateVanillaThreeCode(shape, config) {
  const spec = buildSpecJSON(shape, config);
  const geoExpr = getGeometrySnippet(shape, spec.parameters);

  return `// Dependencies: npm install three
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export function mountGeoKitScene(container) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('${spec.cameraAndLighting.backgroundColor}');

  const camera = new THREE.PerspectiveCamera(${spec.cameraAndLighting.cameraFov}, container.clientWidth / container.clientHeight, 0.1, 100);
  camera.position.set(0, 0.4, ${spec.cameraAndLighting.cameraDistance});

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;

  scene.add(new THREE.AmbientLight('#ffffff', ${spec.cameraAndLighting.ambientIntensity}));
  const dir = new THREE.DirectionalLight('#ffffff', ${spec.cameraAndLighting.directionalIntensity});
  dir.position.set(4, 6, 5);
  scene.add(dir);

  const geometry = ${geoExpr};
  const material = new THREE.MeshStandardMaterial({
    color: '${spec.appearance.primaryColor}',
    emissive: '${spec.appearance.emissiveColor}',
    emissiveIntensity: ${spec.appearance.emissiveIntensity},
    metalness: ${spec.appearance.metalness},
    roughness: ${spec.appearance.roughness},
    flatShading: ${spec.appearance.flatShading},
    wireframe: ${spec.appearance.renderMode === 'wireframe'},
  });
  const mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);

  const onResize = () => {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  };
  window.addEventListener('resize', onResize);

  let rafId;
  const clock = new THREE.Clock();
  const loop = () => {
    rafId = requestAnimationFrame(loop);
    const t = clock.getElapsedTime();
    if (${spec.motion.autoMove}) {
      mesh.rotation.x += ${spec.motion.rotSpeedX};
      mesh.rotation.y += ${spec.motion.rotSpeedY};
      mesh.position.y = Math.sin(t * ${spec.motion.floatFrequency}) * ${spec.motion.floatAmplitude};
    }
    controls.update();
    renderer.render(scene, camera);
  };
  loop();

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('resize', onResize);
    controls.dispose();
    geometry.dispose();
    material.dispose();
    renderer.dispose();
  };
}`;
}

export function exportShapeToGLB(shape, config) {
  return new Promise((resolve, reject) => {
    const { group, geometry } = buildConfiguredMeshGroup(shape, config);
    const exporter = new GLTFExporter();
    exporter.parse(
      group,
      (result) => {
        geometry.dispose();
        if (result instanceof ArrayBuffer) {
          const blob = new Blob([result], { type: 'model/gltf-binary' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${shape.slug}.glb`;
          a.click();
          URL.revokeObjectURL(url);
          resolve(true);
        } else {
          reject(new Error('GLB binary export failed'));
        }
      },
      (err) => {
        geometry.dispose();
        reject(err);
      },
      { binary: true }
    );
  });
}
