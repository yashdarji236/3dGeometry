import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function Hero3D() {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 540;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.2, 5.4);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Warm Platinum + Lime Lighting (zero blue/purple)
    const ambient = new THREE.AmbientLight('#ffffff', 0.65);
    const keyLight = new THREE.DirectionalLight('#fafaf9', 2.6);
    keyLight.position.set(4, 5, 5);
    const rimLight = new THREE.DirectionalLight('#b8f158', 2.0);
    rimLight.position.set(-5, -2, 3);
    const warmLight = new THREE.PointLight('#fcd34d', 1.4, 12);
    warmLight.position.set(2, -3, 2);
    scene.add(ambient, keyLight, rimLight, warmLight);

    const root = new THREE.Group();
    scene.add(root);

    // Central glossy dark-platinum Torus (like the GeoKit hero sculpture)
    const torusGeo = new THREE.TorusGeometry(1.22, 0.42, 48, 96);
    const torusMat = new THREE.MeshStandardMaterial({
      color: '#d4d4d8',
      metalness: 0.78,
      roughness: 0.16,
    });
    const torus = new THREE.Mesh(torusGeo, torusMat);
    torus.rotation.set(0.55, -0.4, 0.25);
    root.add(torus);

    // Tilted crisp orbital rings
    const ringMat = new THREE.MeshBasicMaterial({ color: '#a1a1aa', transparent: true, opacity: 0.42 });
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.012, 8, 96), ringMat);
    ring1.rotation.set(1.15, 0.35, 0.1);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.01, 8, 96), ringMat);
    ring2.rotation.set(-0.85, 0.65, 0.2);
    root.add(ring1, ring2);

    // Glowing Lime-Green Orbiting Sphere
    const orbGeo = new THREE.SphereGeometry(0.24, 32, 32);
    const orbMat = new THREE.MeshStandardMaterial({
      color: '#b8f158',
      emissive: '#84cc16',
      emissiveIntensity: 0.65,
      roughness: 0.22,
      metalness: 0.2,
    });
    const orb = new THREE.Mesh(orbGeo, orbMat);
    orb.position.set(-1.35, -0.78, 0.65);
    root.add(orb);

    // Floating Dark Faceted Cube
    const cubeGeo = new THREE.BoxGeometry(0.38, 0.38, 0.38);
    const cubeMat = new THREE.MeshStandardMaterial({
      color: '#27272a',
      metalness: 0.65,
      roughness: 0.25,
    });
    const cube = new THREE.Mesh(cubeGeo, cubeMat);
    cube.position.set(-1.45, 1.35, -0.35);
    cube.rotation.set(0.6, 0.7, 0.2);
    root.add(cube);

    // Interactive pointer drag
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let velX = 0;
    let velY = 0;
    const dom = renderer.domElement;
    dom.style.touchAction = 'none';
    dom.style.cursor = 'grab';

    const onDown = (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      dom.style.cursor = 'grabbing';
    };
    const onMove = (e) => {
      if (!dragging) return;
      velY = (e.clientX - lastX) * 0.01;
      velX = (e.clientY - lastY) * 0.01;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onUp = () => {
      dragging = false;
      dom.style.cursor = 'grab';
    };

    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let rafId;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      root.rotation.y += 0.004 + velY;
      root.rotation.x += velX;
      velX *= 0.92;
      velY *= 0.92;

      torus.rotation.z += 0.002;
      orb.position.y = -0.75 + Math.sin(t * 1.6) * 0.14;
      cube.rotation.x += 0.008;
      cube.rotation.y += 0.01;
      cube.position.y = 1.32 + Math.cos(t * 1.3) * 0.1;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, []);

  return (
    <div style={{ position: 'relative', width: '100%', height: '420px' }}>
      <div ref={mountRef} style={{ width: '100%', height: '100%' }} />
      {/* Floating Interactive Badge like the GeoKit mockup */}
      <div
        style={{
          position: 'absolute',
          right: '16px',
          top: '56%',
          padding: '10px 14px',
          borderRadius: '12px',
          background: 'rgba(17, 18, 22, 0.85)',
          border: '1px solid rgba(255,255,255,0.1)',
          backdropFilter: 'blur(12px)',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
          pointerEvents: 'none',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#fafaf9', fontWeight: 500 }}>
          <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#b8f158' }} />
          Interactive
        </span>
        <span style={{ fontSize: '11px', color: '#a1a1aa' }}>3D Experience</span>
      </div>
    </div>
  );
}
