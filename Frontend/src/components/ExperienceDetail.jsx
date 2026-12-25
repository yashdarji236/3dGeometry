import React, { useState } from 'react';
import { ArrowLeft, Sliders, Bookmark, Code2, Cpu, Layers, CheckCircle2 } from 'lucide-react';
import ThreeViewport from './ThreeViewport';
import ShapeCard from './ShapeCard';
import { buildInitialConfig } from './ProductStudio';
import { savePreset } from '../api/client';
import { generateAgentPrompt, generateReactComponentCode } from '../engine/exportSystem';

export default function ExperienceDetail({
  shape,
  allShapes = [],
  user,
  onBack,
  onCustomize,
  onSelectRelated,
  onRequireAuth,
  onNotify,
}) {
  const [config] = useState(() => buildInitialConfig(shape));
  const [showCode, setShowCode] = useState(false);

  const related = allShapes.filter((s) => s.category === shape.category && s.slug !== shape.slug).slice(0, 3);

  const handleSave = async () => {
    if (!user) {
      onRequireAuth?.();
      return;
    }
    try {
      await savePreset({
        componentSlug: shape.slug,
        title: `${shape.name} (Saved)`,
        config,
        prompt: generateAgentPrompt(shape, config, 'Cursor'),
      });
      onNotify?.('Saved to My Library');
    } catch (err) {
      onNotify?.(err.message, 'error');
    }
  };

  return (
    <div style={{ maxWidth: '1440px', margin: '0 auto', padding: '24px 24px 64px' }}>
      <button
        onClick={onBack}
        className="btn-secondary"
        style={{ padding: '7px 14px', borderRadius: '8px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '6px', marginBottom: '18px' }}
      >
        <ArrowLeft size={14} /> Back to Explore
      </button>

      {/* Main Split Preview */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.45fr) minmax(320px, 1fr)', gap: '24px', alignItems: 'start' }}>
        <div style={{ height: '540px' }}>
          <ThreeViewport shape={shape} config={config} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ padding: '3px 9px', borderRadius: '4px', background: '#15181D', border: '1px solid #292E36', fontSize: '11px', color: '#C5F36A', fontWeight: 600 }}>
              {shape.category}
            </span>
            <span style={{ padding: '3px 9px', borderRadius: '4px', background: shape.subscriptionTier === 'pro' ? '#C5F36A' : '#1B1F25', color: shape.subscriptionTier === 'pro' ? '#090A0C' : '#9299A5', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>
              {shape.subscriptionTier}
            </span>
            <span style={{ fontSize: '12px', color: '#9299A5' }}>{shape.difficulty}</span>
          </div>

          <h1 style={{ fontSize: '32px', fontWeight: 700, letterSpacing: '-0.03em' }}>{shape.name}</h1>
          <p style={{ fontSize: '14px', color: '#9299A5', lineHeight: 1.6 }}>{shape.description}</p>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '4px' }}>
            <button
              onClick={() => onCustomize(shape)}
              className="btn-accent"
              style={{ padding: '11px 20px', borderRadius: '8px', fontSize: '13px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
            >
              <Sliders size={15} /> Customize in 3D Studio
            </button>
            <button
              onClick={() => setShowCode((v) => !v)}
              className="btn-secondary"
              style={{ padding: '11px 16px', borderRadius: '8px', fontSize: '13px', display: 'inline-flex', alignItems: 'center', gap: '7px' }}
            >
              <Code2 size={15} /> {showCode ? 'Hide Implementation' : 'View Implementation'}
            </button>
            <button
              onClick={handleSave}
              className="btn-secondary"
              style={{ padding: '11px 16px', borderRadius: '8px', fontSize: '13px', display: 'inline-flex', alignItems: 'center', gap: '7px' }}
            >
              <Bookmark size={15} /> Save to Library
            </button>
          </div>

          {/* Technical Metadata */}
          <div style={{ background: '#15181D', border: '1px solid #292E36', borderRadius: '10px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '6px' }}>
            <div>
              <div style={{ fontSize: '11px', color: '#C5F36A', fontWeight: 600, marginBottom: '4px' }}>VISUAL CONCEPT</div>
              <p style={{ fontSize: '13px', color: '#F4F5F6', lineHeight: 1.5 }}>{shape.visualConcept || shape.description}</p>
            </div>
            <div>
              <div style={{ fontSize: '11px', color: '#C5F36A', fontWeight: 600, marginBottom: '4px' }}>HOW IT WORKS</div>
              <p style={{ fontSize: '13px', color: '#9299A5', lineHeight: 1.5 }}>{shape.howItWorks || 'Procedural Three.js BufferGeometry construction with responsive ResizeObserver and resource disposal.'}</p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', borderTop: '1px solid #292E36', paddingTop: '12px', fontSize: '12px' }}>
              <div>
                <span style={{ color: '#9299A5' }}>Technology:</span>{' '}
                <span style={{ color: '#F4F5F6' }}>{shape.technology}</span>
              </div>
              <div>
                <span style={{ color: '#9299A5' }}>Exports:</span>{' '}
                <span style={{ color: '#F4F5F6' }}>{(shape.exportCapabilities || []).join(', ')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showCode && (
        <div style={{ marginTop: '24px', background: '#15181D', border: '1px solid #292E36', borderRadius: '10px', padding: '18px' }}>
          <div style={{ fontSize: '13px', fontWeight: 600, marginBottom: '10px', color: '#C5F36A' }}>
            React + Three.js Integration Preview
          </div>
          <pre className="font-mono-code" style={{ background: '#090A0C', padding: '14px', borderRadius: '8px', fontSize: '11px', overflowX: 'auto', color: '#E2E8F0' }}>
            {generateReactComponentCode(shape, config)}
          </pre>
        </div>
      )}

      {/* Related Experiences */}
      {related.length > 0 && (
        <section style={{ marginTop: '48px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '16px' }}>Related in {shape.category}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(265px, 1fr))', gap: '16px' }}>
            {related.map((item) => (
              <ShapeCard key={item.slug} shape={item} onSelect={onSelectRelated} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
