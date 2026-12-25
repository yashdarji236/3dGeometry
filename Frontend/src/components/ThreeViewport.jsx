import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RotateCcw, Maximize2, Play, Pause, Grid, Compass } from 'lucide-react';
import { buildExperienceScene } from '../engine/experienceFactory';

export default function ThreeViewport({
  shape,
  config,
  hiddenLayers = {},
  timelineState = { playing: true, progress: 0, loop: true },
  cameraPreset = null,
  onLayersDiscovered,
  onToggleConfig,
}) {
  const wrapperRef = useRef(null);
  const mountRef = useRef(null);
  const configRef = useRef(config);
  configRef.current = config;

  const hiddenRef = useRef(hiddenLayers);
  hiddenRef.current = hiddenLayers;

  const timelineRef = useRef(timelineState);
  timelineRef.current = timelineState;

  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  pausedRef.current = paused;

  const [telemetry, setTelemetry] = useState({
    fps: 60,
    drawCalls: 1,
    vertices: 0,
    faces: 0,
    scale: '1.00x',
  });

  const controlsRef = useRef(null);
  const cameraRef = useRef(null);
  const groupRef = useRef(null);

  // Apply layer visibility dynamically
  useEffect(() => {
    if (!groupRef.current) return;
    groupRef.current.children.forEach((child, idx) => {
      const id = child.name || `Layer ${idx + 1}`;
      child.visible = !hiddenLayers[id];
    });
  }, [hiddenLayers]);

  // Apply camera presets
  useEffect(() => {
    if (!cameraPreset || !cameraRef.current || !controlsRef.current) return;
    const d = configRef.current.cameraDistance || 4.8;
    if (cameraPreset === 'Top') cameraRef.current.position.set(0, d, 0.01);
    else if (cameraPreset === 'Front') cameraRef.current.position.set(0, 0, d);
    else if (cameraPreset === 'Isometric') cameraRef.current.position.set(d * 0.7, d * 0.6, d * 0.7);
    else cameraRef.current.position.set(0, 0.5, d);
    controlsRef.current.target.set(0, 0, 0);
    controlsRef.current.update();
  }, [cameraPreset]);

  const handleResetCamera = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(0, 0.5, configRef.current.cameraDistance || 4.8);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  };

  const handleFullscreen = () => {
    if (!wrapperRef.current) return;
    if (!document.fullscreenElement) wrapperRef.current.requestFullscreen?.();
    else document.exitFullscreen?.();
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 540;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(configRef.current.backgroundColor || '#090A0C');

    const camera = new THREE.PerspectiveCamera(configRef.current.cameraFov || 45, width / height, 0.1, 100);
    camera.position.set(0, 0.5, configRef.current.cameraDistance || 4.8);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = Boolean(configRef.current.shadows);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 1 - (configRef.current.touchInertia ?? 0.92);
    controls.enableZoom = true;
    controls.enablePan = true;
    controls.enableRotate = configRef.current.touchMove ?? true;
    controlsRef.current = controls;

    const ambient = new THREE.AmbientLight('#ffffff', configRef.current.ambientIntensity ?? 0.6);
    const dirLight = new THREE.DirectionalLight('#F4F5F6', configRef.current.directionalIntensity ?? 2.4);
    dirLight.position.set(4, 6, 5);
    dirLight.castShadow = Boolean(configRef.current.shadows);
    const pointLight = new THREE.PointLight('#C5F36A', configRef.current.pointIntensity ?? 1.4, 20);
    pointLight.position.set(-4, -2, 3);
    scene.add(ambient, dirLight, pointLight);

    if (configRef.current.showGrid) {
      const grid = new THREE.GridHelper(12, 24, '#292E36', '#15181D');
      grid.position.y = -1.9;
      scene.add(grid);
    }

    if (configRef.current.showAxes) {
      scene.add(new THREE.AxesHelper(2.2));
    }

    const { group, stats, updateFn } = buildExperienceScene(shape, configRef.current);
    groupRef.current = group;
    scene.add(group);

    // Report discovered layers to Studio Left Panel
    const layers = group.children.map((child, idx) => child.name || `Layer ${idx + 1}`);
    onLayersDiscovered?.(layers);
    group.children.forEach((child, idx) => {
      const id = child.name || `Layer ${idx + 1}`;
      child.visible = !hiddenRef.current[id];
    });

    setTelemetry((prev) => ({
      ...prev,
      drawCalls: stats.drawCalls,
      vertices: stats.vertexCount,
      faces: stats.faceCount,
    }));

    let pointerSpeed = 0;
    let lastPX = 0;
    let lastPY = 0;
    const onPointerMove = (e) => {
      const dx = e.clientX - lastPX;
      const dy = e.clientY - lastPY;
      lastPX = e.clientX;
      lastPY = e.clientY;
      pointerSpeed = Math.min(2.5, Math.hypot(dx, dy) * 0.04);
    };
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clock = new THREE.Clock();
    let rafId;
    let dynamicScale = 1;
    let frameCount = 0;
    let lastFpsTime = performance.now();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const c = configRef.current;
      const tl = timelineRef.current;
      const isActive = !pausedRef.current && tl.playing !== false && !reducedMotion;
      const t = isActive ? clock.getElapsedTime() : (tl.progress / 100) * 6.28;

      if (isActive && c.autoMove) {
        const amp = c.floatAmplitude ?? 0.12;
        const freq = c.floatFrequency ?? 1.4;
        group.rotation.x += c.rotSpeedX ?? 0.003;
        group.rotation.y += c.rotSpeedY ?? 0.008;
        group.rotation.z += c.rotSpeedZ ?? 0.001;
        group.position.y = Math.sin(t * freq) * amp;
      } else if (!isActive && tl.progress > 0) {
        group.rotation.y = (tl.progress / 100) * Math.PI * 2;
      }

      if (updateFn) updateFn(t, c);

      pointerSpeed *= 0.9;
      let targetFactor = 1;
      if (c.sizeOnMove) {
        const minS = c.minScale ?? 0.82;
        const maxS = c.maxScale ?? 1.35;
        const sens = c.sizeSensitivity ?? 0.22;
        targetFactor = Math.max(minS, Math.min(maxS, 1 + pointerSpeed * sens));
      }
      dynamicScale += (targetFactor - dynamicScale) * 0.12;

      group.scale.set(
        (c.scaleX ?? 1) * dynamicScale,
        (c.scaleY ?? 1) * dynamicScale,
        (c.scaleZ ?? 1) * dynamicScale
      );

      controls.enableRotate = c.touchMove ?? true;
      controls.update();
      renderer.render(scene, camera);

      frameCount += 1;
      const now = performance.now();
      if (now - lastFpsTime >= 600) {
        const fps = Math.round((frameCount * 1000) / (now - lastFpsTime));
        frameCount = 0;
        lastFpsTime = now;
        setTelemetry((prev) => ({ ...prev, fps, scale: `${dynamicScale.toFixed(2)}x` }));
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      controls.dispose();
      group.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
    };
  }, [
    shape,
    config.renderMode,
    config.primaryColor,
    config.wireframeColor,
    config.emissiveColor,
    config.emissiveIntensity,
    config.metalness,
    config.roughness,
    config.opacity,
    config.flatShading,
    config.showVertices,
    config.detailBoost,
    config.geometryParams,
    config.backgroundColor,
    config.cameraFov,
    config.cameraDistance,
    config.ambientIntensity,
    config.directionalIntensity,
    config.pointIntensity,
    config.shadows,
    config.showGrid,
    config.showAxes,
  ]);

  return (
    <div
      ref={wrapperRef}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: '520px',
        borderRadius: '10px',
        overflow: 'hidden',
        border: '1px solid #292E36',
        background: config.backgroundColor || '#090A0C',
      }}
    >
      <div
        ref={mountRef}
        aria-label={`${shape.name} interactive 3D viewport`}
        style={{ width: '100%', height: '100%', minHeight: '520px' }}
      />

      {/* Telemetry HUD (inspired by ref/Helios) */}
      <div
        style={{
          position: 'absolute',
          top: '12px',
          left: '12px',
          display: 'flex',
          gap: '6px',
          flexWrap: 'wrap',
          pointerEvents: 'none',
        }}
      >
        {[
          `${telemetry.fps} FPS`,
          `Calls: ${telemetry.drawCalls}`,
          `V: ${telemetry.vertices.toLocaleString()}`,
          `F: ${telemetry.faces.toLocaleString()}`,
          `Scale: ${telemetry.scale}`,
        ].map((item) => (
          <span
            key={item}
            className="font-mono-code"
            style={{
              padding: '4px 8px',
              borderRadius: '6px',
              background: 'rgba(16, 18, 22, 0.86)',
              border: '1px solid #292E36',
              fontSize: '10px',
              color: '#F4F5F6',
            }}
          >
            {item}
          </span>
        ))}
      </div>

      {/* Toolbar */}
      <div style={{ position: 'absolute', top: '12px', right: '12px', display: 'flex', gap: '6px' }}>
        <button
          onClick={() => setPaused((p) => !p)}
          title={paused ? 'Play' : 'Pause'}
          className="btn-secondary"
          style={{ width: '30px', height: '30px', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          {paused ? <Play size={12} /> : <Pause size={12} />}
        </button>
        <button
          onClick={() => onToggleConfig?.('showGrid', !config.showGrid)}
          title="Grid"
          className="btn-secondary"
          style={{
            width: '30px',
            height: '30px',
            borderRadius: '6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderColor: config.showGrid ? '#C5F36A' : '#292E36',
          }}
        >
          <Grid size={12} />
        </button>
        <button
          onClick={() => onToggleConfig?.('showAxes', !config.showAxes)}
          title="Axes"
          className="btn-secondary"
          style={{
            width: '30px',
            height: '30px',
            borderRadius: '6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderColor: config.showAxes ? '#C5F36A' : '#292E36',
          }}
        >
          <Compass size={12} />
        </button>
        <button
          onClick={handleResetCamera}
          title="Reset Camera"
          className="btn-secondary"
          style={{ width: '30px', height: '30px', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <RotateCcw size={12} />
        </button>
        <button
          onClick={handleFullscreen}
          title="Fullscreen"
          className="btn-secondary"
          style={{ width: '30px', height: '30px', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <Maximize2 size={12} />
        </button>
      </div>
    </div>
  );
}
