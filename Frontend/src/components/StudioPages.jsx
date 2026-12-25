import React, { useEffect, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Copy,
  Trash2,
  FolderPlus,
  Heart,
  Check,
  Edit3,
  ExternalLink,
  Layers,
} from 'lucide-react';
import ThreeViewport from './ThreeViewport';
import { buildInitialConfig } from './ProductStudio';
import {
  fetchPresets,
  fetchProjects,
  createProject,
  updatePreset,
  duplicatePreset,
  deletePreset,
  createCheckoutSession,
  cancelSubscription,
} from '../api/client';

export function MotionStudioPage({ shapes, onNotify }) {
  const [selectedSlug, setSelectedSlug] = useState(shapes[0]?.slug || '');
  const shape = shapes.find((s) => s.slug === selectedSlug) || shapes[0];
  const [speedMultiplier, setSpeedMultiplier] = useState(1.0);
  const [morph, setMorph] = useState(0.12);
  const [floatAmp, setFloatAmp] = useState(0.18);
  const [scrollSync, setScrollSync] = useState(false);
  const [codeTab, setCodeTab] = useState('GSAP');

  if (!shape) return null;

  const config = {
    ...buildInitialConfig(shape),
    rotSpeedX: 0.004 * speedMultiplier,
    rotSpeedY: 0.01 * speedMultiplier,
    floatAmplitude: floatAmp,
    morphIntensity: morph,
    scrollInteraction: scrollSync,
  };

  const gsapSnippet = `// npm install gsap three
import gsap from 'gsap';

gsap.to(mesh.rotation, {
  y: Math.PI * 2,
  duration: ${(4 / speedMultiplier).toFixed(2)},
  repeat: -1,
  ease: 'none',
});

gsap.to(mesh.position, {
  y: ${floatAmp},
  duration: 1.6,
  yoyo: true,
  repeat: -1,
  ease: 'sine.inOut',
});`;

  const r3fSnippet = `// npm install @react-three/fiber
useFrame(({ clock }) => {
  const t = clock.getElapsedTime();
  meshRef.current.rotation.y += ${(0.01 * speedMultiplier).toFixed(4)};
  meshRef.current.position.y = Math.sin(t * 1.4) * ${floatAmp};
});`;

  return (
    <div style={{ maxWidth: '1440px', margin: '0 auto', padding: '24px' }}>
      <div style={{ marginBottom: '18px' }}>
        <h1 style={{ fontSize: '26px', fontWeight: 700 }}>Motion Studio</h1>
        <p style={{ color: '#9299A5', fontSize: '13px', marginTop: '4px' }}>
          Experiment with real-time rotation, floating kinematics, vertex morphing, and copy GSAP or R3F code.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.55fr) minmax(320px, 1fr)', gap: '18px' }}>
        <div style={{ height: '560px' }}>
          <ThreeViewport shape={shape} config={config} />
        </div>

        <div
          style={{
            background: '#15181D',
            border: '1px solid #292E36',
            borderRadius: '10px',
            padding: '18px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <div>
            <label style={{ fontSize: '12px', color: '#9299A5', display: 'block', marginBottom: '6px' }}>
              Active Geometry
            </label>
            <select
              value={shape.slug}
              onChange={(e) => setSelectedSlug(e.target.value)}
              style={{
                width: '100%',
                padding: '9px 10px',
                borderRadius: '8px',
                background: '#101216',
                border: '1px solid #292E36',
                color: '#F4F5F6',
                fontSize: '13px',
              }}
            >
              {shapes.slice(0, 40).map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.name} ({s.category})
                </option>
              ))}
            </select>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
              <span style={{ color: '#9299A5' }}>Speed Multiplier</span>
              <span className="font-mono-code" style={{ color: '#C5F36A' }}>{speedMultiplier.toFixed(1)}x</span>
            </div>
            <input type="range" min={0} max={3} step={0.1} value={speedMultiplier} onChange={(e) => setSpeedMultiplier(parseFloat(e.target.value))} />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
              <span style={{ color: '#9299A5' }}>Float Intensity</span>
              <span className="font-mono-code" style={{ color: '#C5F36A' }}>{floatAmp.toFixed(2)}</span>
            </div>
            <input type="range" min={0} max={0.5} step={0.02} value={floatAmp} onChange={(e) => setFloatAmp(parseFloat(e.target.value))} />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
              <span style={{ color: '#9299A5' }}>Morph / Noise Deformation</span>
              <span className="font-mono-code" style={{ color: '#C5F36A' }}>{morph.toFixed(2)}</span>
            </div>
            <input type="range" min={0} max={0.4} step={0.02} value={morph} onChange={(e) => setMorph(parseFloat(e.target.value))} />
          </div>

          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', color: '#F4F5F6' }}>
            <span>Scroll-Based Rotation</span>
            <input type="checkbox" checked={scrollSync} onChange={(e) => setScrollSync(e.target.checked)} style={{ accentColor: '#C5F36A' }} />
          </label>

          <div style={{ display: 'flex', gap: '6px' }}>
            {['GSAP', 'R3F'].map((t) => (
              <button
                key={t}
                onClick={() => setCodeTab(t)}
                style={{
                  flex: 1,
                  padding: '7px',
                  borderRadius: '6px',
                  border: codeTab === t ? '1px solid #C5F36A' : '1px solid #292E36',
                  background: codeTab === t ? 'rgba(197,243,106,0.14)' : '#101216',
                  color: codeTab === t ? '#C5F36A' : '#9299A5',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {t} Snippet
              </button>
            ))}
          </div>

          <pre
            className="font-mono-code"
            style={{
              padding: '12px',
              borderRadius: '8px',
              background: '#090A0C',
              border: '1px solid #292E36',
              color: '#E2E8F0',
              fontSize: '11px',
              overflowX: 'auto',
            }}
          >
            {codeTab === 'GSAP' ? gsapSnippet : r3fSnippet}
          </pre>

          <button
            onClick={async () => {
              await navigator.clipboard.writeText(codeTab === 'GSAP' ? gsapSnippet : r3fSnippet);
              onNotify?.(`${codeTab} motion snippet copied`);
            }}
            className="btn-accent"
            style={{ padding: '9px', borderRadius: '8px', fontSize: '12px' }}
          >
            Copy {codeTab} Motion Code
          </button>
        </div>
      </div>
    </div>
  );
}

export function LibraryPage({ user, shapes, onOpenPreset, onRequireAuth, onNotify }) {
  const [presets, setPresets] = useState([]);
  const [projects, setProjects] = useState([]);
  const [activeProject, setActiveProject] = useState('all');
  const [newProjName, setNewProjName] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [preRes, projRes] = await Promise.all([
        fetchPresets({ projectId: activeProject }),
        fetchProjects(),
      ]);
      setPresets(preRes.items || []);
      setProjects(projRes.items || []);
    } catch (err) {
      onNotify?.(err.message || 'Failed to load library', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user, activeProject]);

  if (!user) {
    return (
      <div style={{ maxWidth: '720px', margin: '80px auto', padding: '32px', textAlign: 'center', background: '#15181D', border: '1px solid #292E36', borderRadius: '10px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 700 }}>Sign in to access your Personal Library</h2>
        <p style={{ color: '#9299A5', fontSize: '13px', margin: '10px 0 20px' }}>
          Save customized 3D presets, organize creations into projects, and reopen them anytime.
        </p>
        <button onClick={onRequireAuth} className="btn-accent" style={{ padding: '10px 20px', borderRadius: '8px', fontSize: '13px' }}>
          Sign In / Create Account
        </button>
      </div>
    );
  }

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!newProjName.trim()) return;
    try {
      await createProject({ name: newProjName.trim() });
      setNewProjName('');
      onNotify?.('Project created');
      loadData();
    } catch (err) {
      onNotify?.(err.message, 'error');
    }
  };

  const handleRename = async (preset) => {
    const next = window.prompt('Rename preset:', preset.title);
    if (!next || !next.trim()) return;
    await updatePreset(preset._id, { title: next.trim() });
    onNotify?.('Preset renamed');
    loadData();
  };

  const handleDelete = async (preset) => {
    if (!window.confirm(`Delete "${preset.title}"?`)) return;
    await deletePreset(preset._id);
    onNotify?.('Preset deleted');
    loadData();
  };

  return (
    <div style={{ maxWidth: '1440px', margin: '0 auto', padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', marginBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 700 }}>Personal 3D Library</h1>
          <p style={{ color: '#9299A5', fontSize: '13px', marginTop: '4px' }}>
            Manage saved presets, favorites, and project folders ({presets.length} saved).
          </p>
        </div>

        <form onSubmit={handleCreateProject} style={{ display: 'flex', gap: '8px' }}>
          <input
            type="text"
            placeholder="New project name..."
            value={newProjName}
            onChange={(e) => setNewProjName(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '8px', background: '#101216', border: '1px solid #292E36', color: '#F4F5F6', fontSize: '12px' }}
          />
          <button type="submit" className="btn-secondary" style={{ padding: '8px 12px', borderRadius: '8px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <FolderPlus size={14} /> Add Project
          </button>
        </form>
      </div>

      {/* Project Filter Pills */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '18px', flexWrap: 'wrap' }}>
        <button
          onClick={() => setActiveProject('all')}
          style={{
            padding: '6px 12px',
            borderRadius: '6px',
            border: activeProject === 'all' ? '1px solid #C5F36A' : '1px solid #292E36',
            background: activeProject === 'all' ? 'rgba(197,243,106,0.14)' : '#15181D',
            color: activeProject === 'all' ? '#C5F36A' : '#9299A5',
            fontSize: '12px',
            cursor: 'pointer',
          }}
        >
          All Presets
        </button>
        {projects.map((p) => (
          <button
            key={p._id}
            onClick={() => setActiveProject(p._id)}
            style={{
              padding: '6px 12px',
              borderRadius: '6px',
              border: activeProject === p._id ? '1px solid #C5F36A' : '1px solid #292E36',
              background: activeProject === p._id ? 'rgba(197,243,106,0.14)' : '#15181D',
              color: activeProject === p._id ? '#C5F36A' : '#9299A5',
              fontSize: '12px',
              cursor: 'pointer',
            }}
          >
            {p.name}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ color: '#9299A5', padding: '40px 0' }}>Loading presets...</div>
      ) : presets.length === 0 ? (
        <div style={{ padding: '48px', textAlign: 'center', background: '#15181D', border: '1px solid #292E36', borderRadius: '10px', color: '#9299A5' }}>
          No saved presets yet. Open any geometry in the Studio and click "Save Preset".
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '14px' }}>
          {presets.map((preset) => {
            const shape = shapes.find((s) => s.slug === preset.componentSlug);
            return (
              <div key={preset._id} style={{ background: '#15181D', border: '1px solid #292E36', borderRadius: '10px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '14px', fontWeight: 600, color: '#F4F5F6' }}>{preset.title}</span>
                  <button
                    onClick={async () => {
                      await updatePreset(preset._id, { isFavorite: !preset.isFavorite });
                      loadData();
                    }}
                    style={{ background: 'none', border: 'none', color: preset.isFavorite ? '#C5F36A' : '#9299A5', cursor: 'pointer' }}
                  >
                    <Heart size={14} fill={preset.isFavorite ? '#C5F36A' : 'none'} />
                  </button>
                </div>
                <div style={{ fontSize: '12px', color: '#9299A5' }}>
                  Base: {shape?.name || preset.componentSlug} • Mode: {preset.config?.renderMode || 'solid'}
                </div>
                <div style={{ display: 'flex', gap: '6px', marginTop: '4px' }}>
                  <button
                    onClick={() => shape && onOpenPreset(shape, preset.config)}
                    className="btn-accent"
                    style={{ flex: 1, padding: '7px', borderRadius: '6px', fontSize: '11px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}
                  >
                    <ExternalLink size={12} /> Open
                  </button>
                  <button
                    onClick={() => handleRename(preset)}
                    className="btn-secondary"
                    title="Rename"
                    style={{ padding: '7px 9px', borderRadius: '6px' }}
                  >
                    <Edit3 size={12} />
                  </button>
                  <button
                    onClick={async () => {
                      await duplicatePreset(preset._id);
                      onNotify?.('Preset duplicated');
                      loadData();
                    }}
                    className="btn-secondary"
                    title="Duplicate"
                    style={{ padding: '7px 9px', borderRadius: '6px' }}
                  >
                    <Copy size={12} />
                  </button>
                  <button
                    onClick={() => handleDelete(preset)}
                    className="btn-secondary"
                    title="Delete"
                    style={{ padding: '7px 9px', borderRadius: '6px', color: '#FCA5A5' }}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function DocsPage() {
  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', padding: '32px 24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <h1 style={{ fontSize: '30px', fontWeight: 700 }}>GeoKit Documentation</h1>
      <p style={{ color: '#9299A5', fontSize: '14px', lineHeight: 1.6 }}>
        GeoKit is a schema-driven procedural 3D geometry platform built for Three.js, React Three Fiber, and AI-assisted development workflows.
      </p>

      {[
        {
          title: '1. GeometryDefinition Architecture',
          body: 'Every component is defined by a typed GeometryDefinition containing geometryType, defaultParameters, supportedParameters schema, materialConfiguration, animationConfiguration, exportCapabilities, and subscriptionTier.',
        },
        {
          title: '2. Real-Time Parameter & Noise Pipeline',
          body: 'Adjusting any parameter in the Geometry tab regenerates the underlying Three.js BufferGeometry and recalculates live vertex, edge, and face counts. Noise deformation displaces vertices along procedural sine-lattice fields.',
        },
        {
          title: '3. Export & AI Prompt Studio',
          body: 'Export customized scenes directly as React components, React Three Fiber (R3F) modules, Vanilla Three.js scripts, JSON specs, binary .glb models (via GLTFExporter), or deterministic AI agent prompts.',
        },
      ].map((sec) => (
        <div key={sec.title} style={{ background: '#15181D', border: '1px solid #292E36', borderRadius: '10px', padding: '20px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 600, color: '#C5F36A', marginBottom: '8px' }}>{sec.title}</h2>
          <p style={{ fontSize: '13px', color: '#F4F5F6', lineHeight: 1.6 }}>{sec.body}</p>
        </div>
      ))}
    </div>
  );
}

export function PricingPage({ user, onRequireAuth, onNotify, onRefreshUser }) {
  const isPro = user?.subscription?.tier === 'pro';

  const handleUpgrade = async () => {
    if (!user) {
      onRequireAuth?.();
      return;
    }
    try {
      await createCheckoutSession();
    } catch (err) {
      onNotify?.(err.message, 'error');
    }
  };

  const handleCancel = async () => {
    try {
      await cancelSubscription();
      await onRefreshUser?.();
      onNotify?.('Subscription updated');
    } catch (err) {
      onNotify?.(err.message, 'error');
    }
  };

  return (
    <div style={{ maxWidth: '1040px', margin: '0 auto', padding: '40px 24px' }}>
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <h1 style={{ fontSize: '34px', fontWeight: 700 }}>Simple, Transparent Pricing</h1>
        <p style={{ color: '#9299A5', fontSize: '14px', marginTop: '8px' }}>
          Start exploring and customizing procedural 3D geometry for free. Upgrade when you need Pro exports and full collections.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        {/* Free */}
        <div style={{ background: '#15181D', border: '1px solid #292E36', borderRadius: '12px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ fontSize: '16px', fontWeight: 600 }}>Free</div>
          <div style={{ fontSize: '34px', fontWeight: 700 }}>$0 <span style={{ fontSize: '13px', color: '#9299A5', fontWeight: 400 }}>/ month</span></div>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: '#9299A5' }}>
            <li>✓ Browse selected free geometries</li>
            <li>✓ Real-time 3D viewport &amp; basic materials</li>
            <li>✓ Up to 5 saved presets</li>
            <li>✓ Prompt &amp; JSON exports</li>
          </ul>
          <div style={{ marginTop: 'auto', fontSize: '12px', color: '#C5F36A', fontWeight: 600 }}>
            {!isPro ? 'Current Plan' : 'Included'}
          </div>
        </div>

        {/* Pro */}
        <div style={{ background: '#15181D', border: '1px solid #C5F36A', borderRadius: '12px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '16px', fontWeight: 600 }}>Pro Studio</span>
            <span style={{ padding: '2px 8px', borderRadius: '4px', background: '#C5F36A', color: '#090A0C', fontSize: '10px', fontWeight: 700 }}>RECOMMENDED</span>
          </div>
          <div style={{ fontSize: '34px', fontWeight: 700 }}>$19 <span style={{ fontSize: '13px', color: '#9299A5', fontWeight: 400 }}>/ month</span></div>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: '#F4F5F6' }}>
            <li>✓ Full 6-collection geometry library</li>
            <li>✓ All 10 Pro material presets (Holographic, Crystal, etc.)</li>
            <li>✓ React, R3F, Vanilla Three.js &amp; binary .GLB export</li>
            <li>✓ Up to 200 saved presets &amp; projects</li>
            <li>✓ Backend-verified entitlements</li>
          </ul>
          {isPro ? (
            <button onClick={handleCancel} className="btn-secondary" style={{ marginTop: 'auto', padding: '10px', borderRadius: '8px', fontSize: '13px' }}>
              Cancel Pro Subscription
            </button>
          ) : (
            <button onClick={handleUpgrade} className="btn-accent" style={{ marginTop: 'auto', padding: '10px', borderRadius: '8px', fontSize: '13px' }}>
              Upgrade to Pro
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
