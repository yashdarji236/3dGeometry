export function generateDeterministicPrompt(shape, config) {
  const spec = {
    component: shape.name,
    slug: shape.slug,
    category: shape.category,
    geometryType: shape.geometryType,
    geometryParams: shape.params,
    renderMode: config.renderMode,
    transform: {
      scaleX: config.scaleX,
      scaleY: config.scaleY,
      scaleZ: config.scaleZ,
      detailBoost: config.detailBoost,
    },
    material: {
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
    scene: {
      backgroundColor: config.backgroundColor,
      lightingPreset: config.lightingPreset,
      cameraFov: config.cameraFov,
      showGrid: config.showGrid,
    },
    motion: {
      autoMove: config.autoMove,
      autoPreset: config.autoPreset,
      rotSpeedX: config.rotSpeedX,
      rotSpeedY: config.rotSpeedY,
      rotSpeedZ: config.rotSpeedZ,
      floatAmplitude: config.floatAmplitude,
      floatFrequency: config.floatFrequency,
      touchMove: config.touchMove,
      touchInertia: config.touchInertia,
      springBack: config.springBack,
      sizeOnMove: config.sizeOnMove,
      sizeSensitivity: config.sizeSensitivity,
      minScale: config.minScale,
      maxScale: config.maxScale,
    },
  };

  return `Create an interactive Three.js 3D geometric component that reproduces "${shape.name}" (${shape.category}) with 100% visual, material, and motion fidelity.

1. GEOMETRY & RENDER MODE
- Geometry Type: \`${shape.geometryType}\`
- Exact Geometry Parameters: \`${JSON.stringify(shape.params)}\`
- Detail Boost: \`${config.detailBoost}\`
- Base Scale: [${config.scaleX}, ${config.scaleY}, ${config.scaleZ}]
- Render Mode: \`${config.renderMode}\` (${
    config.renderMode === 'solid'
      ? 'lit MeshStandardMaterial solid mesh'
      : config.renderMode === 'wireframe'
      ? 'crisp MeshBasicMaterial wireframe mesh'
      : 'MeshStandardMaterial solid core + slightly scaled (1.003x) MeshBasicMaterial wireframe overlay'
  })
- Vertex Dots: ${config.showVertices ? 'Enabled (PointsMaterial size 0.045)' : 'Disabled'}

2. MATERIAL, COLORS & LIGHTING
- Primary Color: \`${config.primaryColor}\` | Wireframe Color: \`${config.wireframeColor}\`
- Emissive Color: \`${config.emissiveColor}\` (intensity: ${config.emissiveIntensity})
- Metalness: ${config.metalness} | Roughness: ${config.roughness} | Flat Shading: ${config.flatShading}
- Opacity: ${config.opacity} | Wireframe Overlay Opacity: ${config.wireOpacity}
- Background: \`${config.backgroundColor}\` | Lighting Preset: \`${config.lightingPreset}\`
- Camera FOV: ${config.cameraFov}° | Studio Grid: ${config.showGrid ? 'Visible' : 'Hidden'}

3. INTERACTIVE MOTION & SIZE-ON-MOVE PHYSICS
- Auto Move: ${config.autoMove ? `Enabled (preset: "${config.autoPreset}", rotSpeed: [${config.rotSpeedX}, ${config.rotSpeedY}, ${config.rotSpeedZ}], floatAmplitude: ${config.floatAmplitude}, floatFrequency: ${config.floatFrequency})` : 'Disabled'}
- Touchable Drag / Orbit: ${config.touchMove ? `Enabled (inertia damping: ${config.touchInertia}, springBackToOrigin: ${config.springBack})` : 'Disabled'}
- Size Change Due to Move: ${
    config.sizeOnMove
      ? `Enabled — compute dynamic scale factor every frame from pointer/motion velocity \`v\`: \`dynamicFactor = clamp(1 + v * ${config.sizeSensitivity}, ${config.minScale}, ${config.maxScale})\`, smoothly lerped (0.12) and multiplied onto base scale [${config.scaleX}, ${config.scaleY}, ${config.scaleZ}].`
      : 'Disabled (fixed base scale)'
  }

4. EXACT DETERMINISTIC CONFIG JSON (USE THESE EXACT VALUES)
\`\`\`json
${JSON.stringify(spec, null, 2)}
\`\`\``;
}
