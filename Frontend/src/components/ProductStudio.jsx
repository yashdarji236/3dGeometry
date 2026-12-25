import React, { useEffect, useMemo, useState } from 'react';
import {
  Palette,
  Sliders,
  Move,
  Camera,
  Terminal,
  Copy,
  Check,
  Download,
  Bookmark,
  RotateCcw,
  Undo2,
  Redo2,
  Eye,
  EyeOff,
  Play,
  Pause,
  Lock,
  ArrowLeft,
  RefreshCw,
} from 'lucide-react';
import ThreeViewport from './ThreeViewport';
import { MATERIAL_PRESETS } from '../engine/materialPresets';
import {
  buildSpecJSON,
  generateAgentPrompt,
  generateReactComponentCode,
  generateR3FCode,
  generateVanillaThreeCode,
  exportShapeToGLB,
} from '../engine/exportSystem';
import { savePreset } from '../api/client';

export function buildInitialConfig(shape, initialOverride = null) {
  if (initialOverride) return { ...initialOverride };
  return {
    renderMode: shape.defaultRenderMode || 'solid',
    scaleX: 1,
    scaleY: 1,
    scaleZ: 1,
    detailBoost: 0,
    geometryParams: { ...(shape.params || {}) },
    primaryColor: shape.defaultColors?.primary || '#C5F36A',
    wireframeColor: shape.defaultColors?.wireframe || '#F4F5F6',
    emissiveColor: shape.defaultColors?.emissive || '#10B981',
    emissiveIntensity: 0.18,
    metalness: 0.42,
    roughness: 0.24,
    opacity: 1,
    wireOpacity: 0.55,
    flatShading: false,
    showVertices: false,
    backgroundColor: '#090A0C',
    cameraDistance: 4.8,
    cameraFov: 45,
    ambientIntensity: 0.6,
    directionalIntensity: 2.4,
    pointIntensity: 1.4,
    shadows: false,
    showGrid: true,
    showAxes: false,
    autoMove: true,
    autoPreset: 'orbitSpin',
    rotSpeedX: 0.003,
    rotSpeedY: 0.008,
    rotSpeedZ: 0.001,
    floatAmplitude: 0.12,
    floatFrequency: 1.4,
    morphIntensity: 0,
    touchMove: true,
    touchInertia: 0.92,
    springBack: false,
    sizeOnMove: true,
    sizeSensitivity: 0.22,
    minScale: 0.82,
    maxScale: 1.35,
    scrollInteraction: false,
  };
}

function SliderRow({ label, value, min, max, step = 0.01, suffix = '', onChange }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
        <span style={{ color: '#9299A5' }}>{label}</span>
        <span className="font-mono-code" style={{ color: '#C5F36A' }}>
          {typeof value === 'number' ? Number(value).toFixed(step >= 1 ? 0 : step >= 0.1 ? 1 : 2) : value}
          {suffix}
        </span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(parseFloat(e.target.value))} />
    </div>
  );
}

function ToggleRow({ label, checked, onChange }) {
  return (
    <label
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '8px 10px',
        borderRadius: '6px',
        background: '#101216',
        border: '1px solid #292E36',
        fontSize: '12px',
        color: '#F4F5F6',
        cursor: 'pointer',
      }}
    >
      <span>{label}</span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        style={{ width: '14px', height: '14px', accentColor: '#C5F36A', cursor: 'pointer' }}
      />
    </label>
  );
}

export default function ProductStudio({
  shape,
  initialConfig = null,
  user,
  onBack,
  onRequireAuth,
  onRequireUpgrade,
  onNotify,
}) {
  const [config, setConfig] = useState(() => buildInitialConfig(shape, initialConfig));
  const [history, setHistory] = useState(() => [buildInitialConfig(shape, initialConfig)]);
  const [histIdx, setHistIdx] = useState(0);

  const [layers, setLayers] = useState([]);
  const [hiddenLayers, setHiddenLayers] = useState({});
  const [cameraPreset, setCameraPreset] = useState('Hero');
  const [timeline, setTimeline] = useState({ playing: true, progress: 0, loop: true });

  const [activeTab, setActiveTab] = useState('appearance');
  const [exportFormat, setExportFormat] = useState('Prompt');
  const [agentPreset, setAgentPreset] = useState('Cursor');
  const [editedPrompt, setEditedPrompt] = useState('');
  const [promptHistory, setPromptHistory] = useState([]);

  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);

  const isProUser = user?.subscription?.tier === 'pro';

  const commitConfig = (updater) => {
    setConfig((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      const sliced = history.slice(0, histIdx + 1);
      const nextHist = [...sliced, next].slice(-25);
      setHistory(nextHist);
      setHistIdx(nextHist.length - 1);
      return next;
    });
  };

  const update = (key, val) => commitConfig((prev) => ({ ...prev, [key]: val }));
  const updateGeoParam = (key, val) =>
    commitConfig((prev) => ({
      ...prev,
      geometryParams: { ...(prev.geometryParams || {}), [key]: val },
    }));

  const handleUndo = () => {
    if (histIdx <= 0) return;
    const prevIdx = histIdx - 1;
    setHistIdx(prevIdx);
    setConfig(history[prevIdx]);
  };

  const handleRedo = () => {
    if (histIdx >= history.length - 1) return;
    const nextIdx = histIdx + 1;
    setHistIdx(nextIdx);
    setConfig(history[nextIdx]);
  };

  const generatedPrompt = useMemo(() => generateAgentPrompt(shape, config, agentPreset), [shape, config, agentPreset]);

  useEffect(() => {
    setEditedPrompt(generatedPrompt);
  }, [generatedPrompt]);

  const exportOutput = useMemo(() => {
    switch (exportFormat) {
      case 'React':
        return generateReactComponentCode(shape, config);
      case 'R3F':
        return generateR3FCode(shape, config);
      case 'Three.js':
        return generateVanillaThreeCode(shape, config);
      case 'JSON':
        return JSON.stringify(buildSpecJSON(shape, config), null, 2);
      case 'Prompt':
      default:
        return editedPrompt || generatedPrompt;
    }
  }, [shape, config, exportFormat, editedPrompt, generatedPrompt]);

  const handleCopyExport = async () => {
    if (['React', 'R3F', 'Three.js'].includes(exportFormat) && !isProUser) {
      onRequireUpgrade?.();
      return;
    }
    await navigator.clipboard.writeText(exportOutput);
    if (exportFormat === 'Prompt') {
      setPromptHistory((prev) => [{ time: new Date().toLocaleTimeString(), agent: agentPreset, text: exportOutput }, ...prev.slice(0, 6)]);
    }
    setCopied(true);
    onNotify?.(`${exportFormat} copied to clipboard`);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadFile = async () => {
    if (exportFormat === 'GLB') {
      if (!isProUser) {
        onRequireUpgrade?.();
        return;
      }
      await exportShapeToGLB(shape, config);
      onNotify?.(`Exported ${shape.slug}.glb`);
      return;
    }
    if (['React', 'R3F', 'Three.js'].includes(exportFormat) && !isProUser) {
      onRequireUpgrade?.();
      return;
    }
    const ext = exportFormat === 'JSON' ? 'json' : exportFormat === 'Prompt' ? 'txt' : 'jsx';
    const blob = new Blob([exportOutput], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${shape.slug}-${exportFormat.toLowerCase()}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify?.(`Downloaded ${shape.slug}-${exportFormat.toLowerCase()}.${ext}`);
  };

  const handleSavePreset = async () => {
    if (!user) {
      onRequireAuth?.();
      return;
    }
    setSaving(true);
    try {
      await savePreset({
        componentSlug: shape.slug,
        title: `${shape.name} (${config.renderMode})`,
        config,
        prompt: editedPrompt || generatedPrompt,
      });
      onNotify?.('Saved to My Library');
    } catch (err) {
      if (err.code === 'PRO_REQUIRED') onRequireUpgrade?.();
      else onNotify?.(err.message || 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'geometry', label: 'Geometry', icon: Sliders },
    { id: 'motion', label: 'Motion', icon: Move },
    { id: 'camera', label: 'Camera', icon: Camera },
    { id: 'export', label: 'Prompt & Export', icon: Terminal },
  ];

  return (
    <div style={{ maxWidth: '1520px', margin: '0 auto', padding: '14px 20px 28px' }}>
      {/* Studio Top Toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
          marginBottom: '12px',
          padding: '10px 14px',
          background: '#101216',
          border: '1px solid #292E36',
          borderRadius: '10px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={onBack}
            className="btn-secondary"
            style={{ padding: '6px 10px', borderRadius: '6px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
          >
            <ArrowLeft size={13} /> Back
          </button>
          <div>
            <div style={{ fontSize: '15px', fontWeight: 700, color: '#F4F5F6' }}>{shape.name}</div>
            <div style={{ fontSize: '11px', color: '#9299A5' }}>{shape.category} • {shape.technology}</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          <button onClick={handleUndo} disabled={histIdx <= 0} title="Undo" className="btn-secondary" style={{ padding: '7px 9px', borderRadius: '6px' }}>
            <Undo2 size={13} />
          </button>
          <button onClick={handleRedo} disabled={histIdx >= history.length - 1} title="Redo" className="btn-secondary" style={{ padding: '7px 9px', borderRadius: '6px' }}>
            <Redo2 size={13} />
          </button>
          <button
            onClick={() => commitConfig(buildInitialConfig(shape))}
            className="btn-secondary"
            style={{ padding: '7px 11px', borderRadius: '6px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
          >
            <RotateCcw size={12} /> Reset
          </button>
          <button
            onClick={handleSavePreset}
            disabled={saving}
            className="btn-secondary"
            style={{ padding: '7px 11px', borderRadius: '6px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
          >
            <Bookmark size={12} /> {saving ? 'Saving...' : 'Save'}
          </button>
          <button
            onClick={() => {
              setActiveTab('export');
              handleCopyExport();
            }}
            className="btn-accent"
            style={{ padding: '7px 14px', borderRadius: '6px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
          >
            {copied ? <Check size={13} /> : <Copy size={13} />}
            {copied ? 'Copied' : 'Export'}
          </button>
        </div>
      </div>

      {/* 3-Column Studio Workspace: Left Hierarchy | Center Viewport + Timeline | Right Inspector */}
      <div style={{ display: 'grid', gridTemplateColumns: '220px minmax(0, 1fr) 340px', gap: '12px', alignItems: 'stretch' }}>
        {/* LEFT PANEL: Scene Hierarchy / Layers & Camera Presets */}
        <aside
          style={{
            background: '#15181D',
            border: '1px solid #292E36',
            borderRadius: '10px',
            padding: '12px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            maxHeight: '610px',
            overflowY: 'auto',
          }}
        >
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#9299A5', textTransform: 'uppercase', marginBottom: '8px' }}>
              Scene Hierarchy
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {layers.map((layerName) => {
                const hidden = Boolean(hiddenLayers[layerName]);
                return (
                  <div
                    key={layerName}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '6px 8px',
                      borderRadius: '6px',
                      background: '#101216',
                      border: '1px solid #292E36',
                      fontSize: '11px',
                      color: hidden ? '#71717a' : '#F4F5F6',
                    }}
                  >
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{layerName}</span>
                    <button
                      onClick={() => setHiddenLayers((prev) => ({ ...prev, [layerName]: !prev[layerName] }))}
                      aria-label={`Toggle ${layerName} visibility`}
                      style={{ background: 'none', border: 'none', color: hidden ? '#71717a' : '#C5F36A', cursor: 'pointer' }}
                    >
                      {hidden ? <EyeOff size={12} /> : <Eye size={12} />}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#9299A5', textTransform: 'uppercase', marginBottom: '8px' }}>
              Camera Presets
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
              {['Hero', 'Isometric', 'Top', 'Front'].map((p) => (
                <button
                  key={p}
                  onClick={() => setCameraPreset(p)}
                  className="btn-secondary"
                  style={{
                    padding: '6px',
                    borderRadius: '6px',
                    fontSize: '11px',
                    borderColor: cameraPreset === p ? '#C5F36A' : '#292E36',
                  }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* CENTER: Viewport + Bottom Animation Timeline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ height: '545px' }}>
            <ThreeViewport
              shape={shape}
              config={config}
              hiddenLayers={hiddenLayers}
              timelineState={timeline}
              cameraPreset={cameraPreset}
              onLayersDiscovered={setLayers}
              onToggleConfig={update}
            />
          </div>

          {/* Bottom Timeline Scrubber */}
          <div
            style={{
              background: '#15181D',
              border: '1px solid #292E36',
              borderRadius: '10px',
              padding: '8px 14px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <button
              onClick={() => setTimeline((t) => ({ ...t, playing: !t.playing }))}
              className="btn-accent"
              style={{ width: '28px', height: '28px', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              {timeline.playing ? <Pause size={12} /> : <Play size={12} />}
            </button>
            <span style={{ fontSize: '11px', color: '#9299A5', whiteSpace: 'nowrap' }}>Timeline</span>
            <input
              type="range"
              min={0}
              max={100}
              value={timeline.progress}
              onChange={(e) => setTimeline({ playing: false, progress: parseInt(e.target.value, 10), loop: timeline.loop })}
            />
            <span className="font-mono-code" style={{ fontSize: '11px', color: '#C5F36A', minWidth: '34px' }}>
              {timeline.progress}%
            </span>
          </div>
        </div>

        {/* RIGHT PANEL: 5-Tab Customization & Prompt Studio */}
        <aside
          style={{
            background: '#15181D',
            border: '1px solid #292E36',
            borderRadius: '10px',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            maxHeight: '610px',
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', borderBottom: '1px solid #292E36', background: '#101216' }}>
            {tabs.map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  style={{
                    padding: '10px 4px',
                    border: 'none',
                    borderBottom: active ? '2px solid #C5F36A' : '2px solid transparent',
                    background: active ? '#15181D' : 'transparent',
                    color: active ? '#F4F5F6' : '#9299A5',
                    fontSize: '10px',
                    fontWeight: 600,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '4px',
                    cursor: 'pointer',
                  }}
                >
                  <Icon size={13} />
                  <span>{t.label.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>

          <div style={{ padding: '14px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {activeTab === 'appearance' && (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
                  {['solid', 'wireframe', 'hybrid'].map((mode) => (
                    <button
                      key={mode}
                      onClick={() => update('renderMode', mode)}
                      style={{
                        padding: '7px',
                        borderRadius: '6px',
                        border: config.renderMode === mode ? '1px solid #C5F36A' : '1px solid #292E36',
                        background: config.renderMode === mode ? 'rgba(197,243,106,0.14)' : '#101216',
                        color: config.renderMode === mode ? '#C5F36A' : '#9299A5',
                        fontSize: '11px',
                        fontWeight: 600,
                        textTransform: 'capitalize',
                        cursor: 'pointer',
                      }}
                    >
                      {mode}
                    </button>
                  ))}
                </div>

                <div>
                  <div style={{ fontSize: '11px', color: '#9299A5', marginBottom: '6px', fontWeight: 600 }}>Material Presets</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '5px' }}>
                    {MATERIAL_PRESETS.map((preset) => {
                      const locked = preset.tier === 'pro' && !isProUser;
                      return (
                        <button
                          key={preset.id}
                          onClick={() => {
                            if (locked) {
                              onRequireUpgrade?.();
                              return;
                            }
                            commitConfig((prev) => ({ ...prev, ...preset.values }));
                          }}
                          style={{
                            padding: '6px 8px',
                            borderRadius: '6px',
                            background: '#101216',
                            border: '1px solid #292E36',
                            color: '#F4F5F6',
                            fontSize: '11px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            cursor: 'pointer',
                          }}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                            <span style={{ width: '9px', height: '9px', borderRadius: '50%', background: preset.values.primaryColor }} />
                            {preset.name}
                          </span>
                          {locked && <Lock size={10} color="#C5F36A" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '6px' }}>
                  {[
                    ['primaryColor', 'Base Color'],
                    ['wireframeColor', 'Wireframe'],
                    ['emissiveColor', 'Emissive'],
                    ['backgroundColor', 'Background'],
                  ].map(([k, lbl]) => (
                    <label
                      key={k}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '6px 8px',
                        borderRadius: '6px',
                        background: '#101216',
                        border: '1px solid #292E36',
                        fontSize: '11px',
                        color: '#9299A5',
                      }}
                    >
                      <span>{lbl}</span>
                      <input type="color" value={config[k]} onChange={(e) => update(k, e.target.value)} style={{ width: '22px', height: '18px', border: 'none', background: 'transparent' }} />
                    </label>
                  ))}
                </div>

                <SliderRow label="Metalness" value={config.metalness} min={0} max={1} step={0.05} onChange={(v) => update('metalness', v)} />
                <SliderRow label="Roughness" value={config.roughness} min={0} max={1} step={0.05} onChange={(v) => update('roughness', v)} />
                <SliderRow label="Emissive Intensity" value={config.emissiveIntensity} min={0} max={1.5} step={0.05} onChange={(v) => update('emissiveIntensity', v)} />
                <SliderRow label="Opacity" value={config.opacity} min={0.1} max={1} step={0.05} onChange={(v) => update('opacity', v)} />
                <ToggleRow label="Flat Faceted Shading" checked={config.flatShading} onChange={(v) => update('flatShading', v)} />
                <ToggleRow label="Show Vertex Points" checked={config.showVertices} onChange={(v) => update('showVertices', v)} />
              </>
            )}

            {activeTab === 'geometry' && (
              <>
                <div style={{ fontSize: '11px', color: '#9299A5', fontWeight: 600 }}>
                  Dynamic Schema ({shape.geometryType})
                </div>
                {(shape.supportedParameters || []).map((param) => {
                  const val = config.geometryParams?.[param.key] ?? shape.params?.[param.key] ?? param.default;
                  return (
                    <SliderRow
                      key={param.key}
                      label={param.label}
                      value={val}
                      min={param.min}
                      max={param.max}
                      step={param.step}
                      onChange={(v) => updateGeoParam(param.key, v)}
                    />
                  );
                })}
                <SliderRow
                  label="Uniform Scale"
                  value={config.scaleX}
                  min={0.4}
                  max={2.2}
                  step={0.05}
                  suffix="x"
                  onChange={(v) => commitConfig((prev) => ({ ...prev, scaleX: v, scaleY: v, scaleZ: v }))}
                />
                <SliderRow label="Detail Boost" value={config.detailBoost} min={0} max={3} step={1} onChange={(v) => update('detailBoost', v)} />
              </>
            )}

            {activeTab === 'motion' && (
              <>
                <ToggleRow label="Auto Rotation & Float" checked={config.autoMove} onChange={(v) => update('autoMove', v)} />
                <SliderRow label="Rotation Speed X" value={config.rotSpeedX} min={0} max={0.04} step={0.001} onChange={(v) => update('rotSpeedX', v)} />
                <SliderRow label="Rotation Speed Y" value={config.rotSpeedY} min={0} max={0.04} step={0.001} onChange={(v) => update('rotSpeedY', v)} />
                <SliderRow label="Float Intensity" value={config.floatAmplitude} min={0} max={0.6} step={0.02} onChange={(v) => update('floatAmplitude', v)} />
                <SliderRow label="Morph / Noise" value={config.morphIntensity} min={0} max={0.45} step={0.02} onChange={(v) => update('morphIntensity', v)} />
                <ToggleRow label="Mouse / Orbit Interaction" checked={config.touchMove} onChange={(v) => update('touchMove', v)} />
                <ToggleRow label="Velocity Size-on-Move" checked={config.sizeOnMove} onChange={(v) => update('sizeOnMove', v)} />
                <ToggleRow label="Scroll-Driven Rotation" checked={config.scrollInteraction} onChange={(v) => update('scrollInteraction', v)} />
              </>
            )}

            {activeTab === 'camera' && (
              <>
                <SliderRow label="Camera Distance" value={config.cameraDistance} min={2.5} max={9.0} step={0.1} onChange={(v) => update('cameraDistance', v)} />
                <SliderRow label="Field of View" value={config.cameraFov} min={25} max={85} step={1} suffix="°" onChange={(v) => update('cameraFov', v)} />
                <SliderRow label="Ambient Light" value={config.ambientIntensity} min={0} max={1.5} step={0.05} onChange={(v) => update('ambientIntensity', v)} />
                <SliderRow label="Directional Light" value={config.directionalIntensity} min={0} max={4.0} step={0.1} onChange={(v) => update('directionalIntensity', v)} />
                <SliderRow label="Point Light" value={config.pointIntensity} min={0} max={3.5} step={0.1} onChange={(v) => update('pointIntensity', v)} />
                <ToggleRow label="Shadows" checked={config.shadows} onChange={(v) => update('shadows', v)} />
                <ToggleRow label="Floor Grid" checked={config.showGrid} onChange={(v) => update('showGrid', v)} />
                <ToggleRow label="Axis Helper" checked={config.showAxes} onChange={(v) => update('showAxes', v)} />
              </>
            )}

            {activeTab === 'export' && (
              <>
                <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                  {['Prompt', 'React', 'R3F', 'Three.js', 'JSON', 'GLB'].map((fmt) => {
                    const locked = ['React', 'R3F', 'Three.js', 'GLB'].includes(fmt) && !isProUser;
                    return (
                      <button
                        key={fmt}
                        onClick={() => setExportFormat(fmt)}
                        style={{
                          padding: '5px 9px',
                          borderRadius: '6px',
                          border: exportFormat === fmt ? '1px solid #C5F36A' : '1px solid #292E36',
                          background: exportFormat === fmt ? 'rgba(197,243,106,0.14)' : '#101216',
                          color: exportFormat === fmt ? '#C5F36A' : '#9299A5',
                          fontSize: '11px',
                          fontWeight: 600,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          cursor: 'pointer',
                        }}
                      >
                        {fmt}
                        {locked && <Lock size={9} />}
                      </button>
                    );
                  })}
                </div>

                {exportFormat === 'Prompt' && (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
                      <select
                        value={agentPreset}
                        onChange={(e) => setAgentPreset(e.target.value)}
                        style={{ flex: 1, padding: '6px 8px', borderRadius: '6px', background: '#101216', border: '1px solid #292E36', color: '#F4F5F6', fontSize: '11px' }}
                      >
                        {['Codex', 'Antigravity', 'Cursor', 'Claude Code', 'General AI Agent'].map((a) => (
                          <option key={a} value={a}>{a}</option>
                        ))}
                      </select>
                      <button
                        onClick={() => setEditedPrompt(generatedPrompt)}
                        title="Regenerate prompt"
                        className="btn-secondary"
                        style={{ padding: '6px 8px', borderRadius: '6px', fontSize: '11px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                      >
                        <RefreshCw size={11} /> Sync
                      </button>
                    </div>
                    <textarea
                      value={editedPrompt}
                      onChange={(e) => setEditedPrompt(e.target.value)}
                      rows={11}
                      className="font-mono-code"
                      style={{
                        width: '100%',
                        padding: '10px',
                        borderRadius: '6px',
                        background: '#090A0C',
                        border: '1px solid #292E36',
                        color: '#E2E8F0',
                        fontSize: '10px',
                        lineHeight: 1.5,
                        resize: 'vertical',
                      }}
                    />
                  </>
                )}

                {exportFormat !== 'Prompt' && exportFormat !== 'GLB' && (
                  <pre
                    className="font-mono-code"
                    style={{
                      padding: '10px',
                      borderRadius: '6px',
                      background: '#090A0C',
                      border: '1px solid #292E36',
                      color: '#E2E8F0',
                      fontSize: '10px',
                      lineHeight: 1.45,
                      whiteSpace: 'pre-wrap',
                      maxHeight: '260px',
                      overflowY: 'auto',
                    }}
                  >
                    {exportOutput}
                  </pre>
                )}

                {exportFormat === 'GLB' && (
                  <div style={{ padding: '18px', borderRadius: '8px', background: '#101216', border: '1px solid #292E36', textAlign: 'center', fontSize: '12px', color: '#9299A5' }}>
                    Export binary <span className="font-mono-code" style={{ color: '#F4F5F6' }}>.glb</span> 3D model using Three.js GLTFExporter.
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: exportFormat === 'GLB' ? '1fr' : '1fr 1fr', gap: '6px' }}>
                  {exportFormat !== 'GLB' && (
                    <button onClick={handleCopyExport} className="btn-accent" style={{ padding: '8px', borderRadius: '6px', fontSize: '11px' }}>
                      {copied ? 'Copied!' : `Copy ${exportFormat}`}
                    </button>
                  )}
                  <button
                    onClick={handleDownloadFile}
                    className="btn-secondary"
                    style={{ padding: '8px', borderRadius: '6px', fontSize: '11px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}
                  >
                    <Download size={12} /> Download
                  </button>
                </div>

                {promptHistory.length > 0 && exportFormat === 'Prompt' && (
                  <div style={{ fontSize: '11px', color: '#9299A5', marginTop: '4px' }}>
                    Recent Prompts: {promptHistory.map((h, i) => `${h.agent} (${h.time})`).slice(0, 2).join(', ')}
                  </div>
                )}
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
