import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Heart, Lock, ArrowUpRight } from 'lucide-react';
import { getShapePreviewData, renderShapeToCanvas2D } from '../engine/cardRenderer';

export default function ShapeCard({ shape, onSelect, isFavorite = false, onToggleFavorite }) {
  const canvasRef = useRef(null);
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);

  const animRef = useRef({
    rotX: 0.42,
    rotY: (shape.id * 0.57) % (Math.PI * 2),
    velX: 0,
    velY: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
    movedPx: 0,
  });

  const stats = useMemo(() => getShapePreviewData(shape).stats, [shape]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = 250;
    const h = 170;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let rafId;
    const draw = () => {
      const st = animRef.current;
      if (st.dragging || hovered || Math.abs(st.velX) > 0.0005 || Math.abs(st.velY) > 0.0005) {
        st.rotY += st.velY + (hovered && !st.dragging ? 0.014 : 0);
        st.rotX += st.velX + (hovered && !st.dragging ? 0.004 : 0);
        if (!st.dragging) {
          st.velX *= 0.92;
          st.velY *= 0.92;
        }
        renderShapeToCanvas2D(ctx, w, h, shape, st.rotX, st.rotY, 'solid');
        rafId = requestAnimationFrame(draw);
      } else {
        renderShapeToCanvas2D(ctx, w, h, shape, st.rotX, st.rotY, 'solid');
      }
    };

    draw();
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [shape, hovered, dragging]);

  const onPointerDown = (e) => {
    e.stopPropagation();
    const st = animRef.current;
    st.dragging = true;
    st.lastX = e.clientX;
    st.lastY = e.clientY;
    st.movedPx = 0;
    setDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e) => {
    const st = animRef.current;
    if (!st.dragging) return;
    const dx = e.clientX - st.lastX;
    const dy = e.clientY - st.lastY;
    st.lastX = e.clientX;
    st.lastY = e.clientY;
    st.movedPx += Math.hypot(dx, dy);
    st.velY = dx * 0.015;
    st.velX = dy * 0.015;
  };

  const onPointerUp = (e) => {
    const st = animRef.current;
    if (!st.dragging) return;
    st.dragging = false;
    setDragging(false);
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    if (st.movedPx < 6) {
      onSelect(shape);
    }
  };

  const isPro = shape.subscriptionTier === 'pro';

  return (
    <div
      className="geokit-card"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        borderRadius: '10px',
        padding: '14px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        position: 'relative',
      }}
    >
      {/* Top Row: Tier Badge + Favorite */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span
          style={{
            padding: '2px 8px',
            borderRadius: '4px',
            fontSize: '10px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            background: isPro ? '#C5F36A' : '#1B1F25',
            color: isPro ? '#090A0C' : '#9299A5',
            border: isPro ? 'none' : '1px solid #292E36',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          {isPro && <Lock size={10} />}
          {isPro ? 'Pro' : 'Free'}
        </span>

        {onToggleFavorite && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(shape.slug);
            }}
            aria-label="Toggle favorite"
            style={{
              background: 'transparent',
              border: 'none',
              color: isFavorite ? '#C5F36A' : '#9299A5',
              cursor: 'pointer',
              padding: '2px',
            }}
          >
            <Heart size={14} fill={isFavorite ? '#C5F36A' : 'none'} />
          </button>
        )}
      </div>

      {/* Interactive Movable 3D Preview */}
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        style={{
          height: '170px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: dragging ? 'grabbing' : 'grab',
          touchAction: 'none',
          userSelect: 'none',
        }}
      >
        {shape.referenceImage ? (
          <img
            src={shape.referenceImage}
            alt={`${shape.name} 3D reference preview`}
            loading="lazy"
            draggable="false"
            style={{
              width: '100%',
              height: '170px',
              objectFit: 'cover',
              borderRadius: '7px',
              border: '1px solid #292E36',
              transition: 'transform 0.25s ease',
              transform: hovered ? 'scale(1.025)' : 'scale(1)',
            }}
          />
        ) : (
          <canvas
            ref={canvasRef}
            style={{
              width: '250px',
              height: '170px',
              transition: 'transform 0.2s ease',
              transform: dragging ? 'scale(1.08)' : hovered ? 'scale(1.04)' : 'scale(1)',
            }}
          />
        )}
      </div>

      {/* Card Footer */}
      <div
        onClick={() => onSelect(shape)}
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
          cursor: 'pointer',
          borderTop: '1px solid #292E36',
          paddingTop: '10px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
          <h3
            style={{
              fontSize: '14px',
              fontWeight: 600,
              color: '#F4F5F6',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {shape.name}
          </h3>
          <ArrowUpRight size={14} color={hovered ? '#C5F36A' : '#9299A5'} />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '11px', color: '#9299A5' }}>
          <span>{shape.category}</span>
          <span>{shape.difficulty}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '10px', color: '#71717a' }}>
          <span>{shape.technology || 'Three.js / WebGL'}</span>
          <span className="font-mono-code">V{stats.V} · F{stats.F}</span>
        </div>
      </div>
    </div>
  );
}
