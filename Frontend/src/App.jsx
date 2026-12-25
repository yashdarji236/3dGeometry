import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Play, Search, CheckCircle2, AlertCircle, Sliders, Code2, Sparkles, Layers } from 'lucide-react';
import Navbar from './components/Navbar';
import Hero3D from './components/Hero3D';
import ShapeCard from './components/ShapeCard';
import ExperienceDetail from './components/ExperienceDetail';
import ProductStudio from './components/ProductStudio';
import AuthModal from './components/AuthModal';
import { MotionStudioPage, LibraryPage, DocsPage, PricingPage } from './components/StudioPages';
import { fetchCategories, fetchComponents, fetchMe, toggleFavorite } from './api/client';

const FIVE_COLLECTIONS = [
  {
    num: '01',
    name: 'Interactive 3D Environments',
    desc: 'Immersive spatial worlds, instanced constellations, tunnels, and atmospheric terrains for hero sections.',
  },
  {
    num: '02',
    name: 'Procedural Art & Generative Design',
    desc: 'Toroidal voxel swarms, nested contour ribbons, cellular vaults, and recursive fractals.',
  },
  {
    num: '03',
    name: 'Advanced Motion Experiences',
    desc: 'Scroll-driven helices, real-time morphing cores, pointer-reactive monoliths, and kinetic wireframes.',
  },
  {
    num: '04',
    name: 'Premium 3D Product Experiences',
    desc: 'Exploded-view hardware assemblies, acoustic particle halos, and studio glass product stages.',
  },
  {
    num: '05',
    name: 'Experimental Web Visuals',
    desc: 'Custom GLSL liquid shaders, chromatic wave ripples, curl particle flows, and abstract portals.',
  },
];

const FAQS = [
  {
    q: 'How do I integrate a GeoKit experience into my React or Vite app?',
    a: 'Open any experience in the 3D Studio, customize its appearance, geometry, and motion, then export a complete React, React Three Fiber, or Vanilla Three.js component—or copy the deterministic AI coding-agent prompt.',
  },
  {
    q: 'Do exported components include Three.js cleanup and responsive resizing?',
    a: 'Yes. Every generated React and Vanilla Three.js export includes ResizeObserver/resize handling, AnimationFrame cancellation, geometry/material disposal, and prefers-reduced-motion checks.',
  },
  {
    q: 'What is included in the Free plan vs Pro?',
    a: 'The Free plan includes curated experiences across collections, real-time 3D customization, 5 saved presets, and Prompt/JSON exports. Pro unlocks all experiences, Pro material presets, React/R3F/Three.js code exports, binary .GLB export, and up to 200 presets.',
  },
];

export default function App() {
  const [page, setPage] = useState('home');
  const [shapes, setShapes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [tierFilter, setTierFilter] = useState('all');

  const [detailShape, setDetailShape] = useState(null);
  const [studioShape, setStudioShape] = useState(null);
  const [studioPresetConfig, setStudioPresetConfig] = useState(null);

  const [user, setUser] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const searchRef = useRef(null);

  const notify = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2800);
  };

  const refreshUser = async () => {
    const token = localStorage.getItem('geokit_token');
    if (!token) return;
    try {
      const res = await fetchMe();
      setUser(res.user);
    } catch {
      localStorage.removeItem('geokit_token');
      setUser(null);
    }
  };

  useEffect(() => {
    refreshUser();
    let cancelled = false;
    async function load() {
      try {
        setLoading(true);
        const [compRes, catRes] = await Promise.all([fetchComponents(), fetchCategories()]);
        if (cancelled) return;
        setShapes(compRes.items || []);
        setCategories(catRes.categories || []);
        setError('');
      } catch (err) {
        if (!cancelled) setError(err.message || 'Could not reach Backend API on port 5000');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleOpenDetail = (shape) => {
    setDetailShape(shape);
    setPage('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenStudio = (shape, presetConfig = null) => {
    setStudioShape(shape);
    setStudioPresetConfig(presetConfig);
    setPage('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (target) => {
    if (target === 'studio' && !studioShape && shapes.length > 0) {
      setStudioShape(shapes[0]);
      setStudioPresetConfig(null);
    }
    setPage(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFavorite = async (slug) => {
    if (!user) {
      setAuthOpen(true);
      return;
    }
    try {
      const res = await toggleFavorite(slug);
      setUser((prev) => (prev ? { ...prev, favorites: res.favorites } : prev));
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const filteredShapes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return shapes.filter((s) => {
      if (categoryFilter !== 'All' && s.category !== categoryFilter) return false;
      if (difficultyFilter !== 'all' && s.difficulty !== difficultyFilter) return false;
      if (tierFilter !== 'all' && s.subscriptionTier !== tierFilter) return false;
      if (q) {
        const hay = `${s.name} ${s.category} ${s.subCategory || ''} ${s.geometryType} ${(s.tags || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [shapes, search, categoryFilter, difficultyFilter, tierFilter]);

  const featuredShapes = useMemo(() => shapes.filter((s) => s.featured).slice(0, 8), [shapes]);

  return (
    <div style={{ minHeight: '100vh', background: '#090A0C', color: '#F4F5F6' }}>
      <Navbar
        currentPage={page}
        onNavigate={handleNavigate}
        user={user}
        onOpenAuth={() => setAuthOpen(true)}
        onLogout={() => {
          localStorage.removeItem('geokit_token');
          setUser(null);
          notify('Signed out');
        }}
        onFocusSearch={() => {
          setPage('explore');
          setTimeout(() => searchRef.current?.focus(), 120);
        }}
      />

      {toast && (
        <div
          role="status"
          style={{
            position: 'fixed',
            bottom: '22px',
            right: '22px',
            zIndex: 120,
            padding: '10px 16px',
            borderRadius: '8px',
            background: '#15181D',
            border: `1px solid ${toast.type === 'error' ? '#EF4444' : '#C5F36A'}`,
            color: '#F4F5F6',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 16px 36px rgba(0,0,0,0.6)',
          }}
        >
          {toast.type === 'error' ? <AlertCircle size={15} color="#EF4444" /> : <CheckCircle2 size={15} color="#C5F36A" />}
          <span>{toast.message}</span>
        </div>
      )}

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={(u) => {
          setUser(u);
          notify(`Welcome, ${u.name}`);
        }}
      />

      {/* HOMEPAGE */}
      {page === 'home' && (
        <main>
          {/* 1. Hero Experience */}
          <section style={{ borderBottom: '1px solid #292E36', padding: '44px 24px 36px' }}>
            <div style={{ maxWidth: '1440px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', alignItems: 'center', gap: '32px' }}>
              <div>
                <div style={{ display: 'inline-flex', padding: '5px 12px', borderRadius: '6px', background: '#15181D', border: '1px solid #292E36', fontSize: '12px', color: '#C5F36A', marginBottom: '18px' }}>
                  GeoKit • The 3D Website Experience Studio
                </div>
                <h1 style={{ fontSize: 'clamp(36px, 4.8vw, 56px)', fontWeight: 700, letterSpacing: '-0.03em', lineHeight: 1.06 }}>
                  Websites Deserve More Than Ordinary <span style={{ color: '#C5F36A' }}>Visuals.</span>
                </h1>
                <p style={{ color: '#9299A5', fontSize: '16px', lineHeight: 1.6, maxWidth: '520px', margin: '16px 0 26px' }}>
                  Start with five carefully curated 3D visual directions inspired by the reference artwork. Open a template, customize it, and bring the result into your website.
                </p>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  <button onClick={() => handleNavigate('explore')} className="btn-accent" style={{ padding: '12px 22px', borderRadius: '8px', fontSize: '14px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                    Explore Templates <ArrowRight size={15} />
                  </button>
                  <button onClick={() => handleNavigate('studio')} className="btn-secondary" style={{ padding: '12px 22px', borderRadius: '8px', fontSize: '14px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                    <Play size={14} /> Open 3D Studio
                  </button>
                </div>
              </div>
              <Hero3D />
            </div>
          </section>

          {/* 2. Featured Templates */}
          <section style={{ maxWidth: '1440px', margin: '0 auto', padding: '44px 24px 24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '18px' }}>
              <div>
                <h2 style={{ fontSize: '24px', fontWeight: 700 }}>Featured Templates</h2>
                <p style={{ color: '#9299A5', fontSize: '13px', marginTop: '4px' }}>
                  Five image-led visual templates. Choose a direction, inspect the reference, then customize the 3D scene.
                </p>
              </div>
              <button onClick={() => handleNavigate('explore')} style={{ background: 'none', border: 'none', color: '#C5F36A', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
                Explore all ({shapes.length}) →
              </button>
            </div>
            {loading ? (
              <div style={{ padding: '40px 0', color: '#9299A5' }}>Loading reference templates...</div>
            ) : error ? (
              <div style={{ padding: '20px', borderRadius: '8px', background: 'rgba(239,68,68,0.1)', color: '#FCA5A5' }}>{error}</div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(265px, 1fr))', gap: '16px' }}>
                {featuredShapes.map((s) => (
                  <ShapeCard key={s.slug} shape={s} onSelect={handleOpenDetail} isFavorite={user?.favorites?.includes(s.slug)} onToggleFavorite={handleToggleFavorite} />
                ))}
              </div>
            )}
          </section>

          {/* 3. Explore 5 Collections */}
          <section style={{ maxWidth: '1440px', margin: '0 auto', padding: '36px 24px' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '18px' }}>Reference Template Collection</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '14px' }}>
              {FIVE_COLLECTIONS.map((col) => (
                <div
                  key={col.name}
                  className="geokit-card"
                  onClick={() => {
                    setCategoryFilter(col.name);
                    setPage('explore');
                  }}
                  style={{ borderRadius: '10px', padding: '18px', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '8px' }}
                >
                  <span className="font-mono-code" style={{ fontSize: '11px', color: '#C5F36A', fontWeight: 700 }}>
                    COLLECTION {col.num}
                  </span>
                  <h3 style={{ fontSize: '16px', fontWeight: 600 }}>{col.name}</h3>
                  <p style={{ fontSize: '12px', color: '#9299A5', lineHeight: 1.5 }}>{col.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 4. How GeoKit Works & Export Value */}
          <section style={{ background: '#101216', borderTop: '1px solid #292E36', borderBottom: '1px solid #292E36', padding: '44px 24px' }}>
            <div style={{ maxWidth: '1440px', margin: '0 auto' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '20px' }}>How GeoKit Works</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
                {[
                  { icon: Layers, title: '1. Discover Experiences', text: 'Browse Five curated reference-inspired 3D visual templates.' },
                  { icon: Sliders, title: '2. Customize in 3D Studio', text: 'Tune PBR materials, dynamic geometry parameters, lighting, layers, and timeline motion.' },
                  { icon: Sparkles, title: '3. Generate AI Prompts', text: 'Export deterministic prompts tailored for Cursor, Claude Code, Codex, and Antigravity.' },
                  { icon: Code2, title: '4. Export Production Code', text: 'Download React, React Three Fiber, Vanilla Three.js, JSON, or binary .GLB files.' },
                ].map((step) => {
                  const Icon = step.icon;
                  return (
                    <div key={step.title} style={{ background: '#15181D', border: '1px solid #292E36', borderRadius: '10px', padding: '18px' }}>
                      <Icon size={18} color="#C5F36A" style={{ marginBottom: '10px' }} />
                      <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '6px' }}>{step.title}</h3>
                      <p style={{ fontSize: '13px', color: '#9299A5', lineHeight: 1.5 }}>{step.text}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 5. FAQ */}
          <section style={{ maxWidth: '1040px', margin: '0 auto', padding: '48px 24px' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '18px' }}>Frequently Asked Questions</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {FAQS.map((f) => (
                <div key={f.q} style={{ background: '#15181D', border: '1px solid #292E36', borderRadius: '10px', padding: '16px 18px' }}>
                  <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '6px' }}>{f.q}</h3>
                  <p style={{ fontSize: '13px', color: '#9299A5', lineHeight: 1.55 }}>{f.a}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Footer */}
          <footer style={{ borderTop: '1px solid #292E36', padding: '24px', textAlign: 'center', fontSize: '12px', color: '#9299A5' }}>
            GeoKit — The 3D Website Experience Studio • Built with React, Three.js, Express &amp; MongoDB
          </footer>
        </main>
      )}

      {/* EXPLORE & COLLECTIONS */}
      {(page === 'explore' || page === 'collections') && (
        <main style={{ maxWidth: '1440px', margin: '0 auto', padding: '28px 24px 64px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
            <div>
              <h1 style={{ fontSize: '28px', fontWeight: 700 }}>
                {page === 'collections' ? 'Reference Templates' : 'Explore Reference Templates'}
              </h1>
              <p style={{ color: '#9299A5', fontSize: '13px', marginTop: '4px' }}>
                {filteredShapes.length} reference-inspired visual templates ready to customize and export.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <div style={{ position: 'relative', width: '240px' }}>
                <Search size={14} color="#9299A5" style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  ref={searchRef}
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search experiences..."
                  style={{ width: '100%', padding: '8px 12px 8px 32px', borderRadius: '8px', background: '#101216', border: '1px solid #292E36', color: '#F4F5F6', fontSize: '12px' }}
                />
              </div>

              <select value={difficultyFilter} onChange={(e) => setDifficultyFilter(e.target.value)} style={{ padding: '8px 10px', borderRadius: '8px', background: '#101216', border: '1px solid #292E36', color: '#F4F5F6', fontSize: '12px' }}>
                <option value="all">All Difficulties</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>

              <select value={tierFilter} onChange={(e) => setTierFilter(e.target.value)} style={{ padding: '8px 10px', borderRadius: '8px', background: '#101216', border: '1px solid #292E36', color: '#F4F5F6', fontSize: '12px' }}>
                <option value="all">All Tiers</option>
                <option value="free">Free</option>
                <option value="pro">Pro</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }}>
            <button
              onClick={() => setCategoryFilter('All')}
              style={{
                padding: '7px 14px',
                borderRadius: '8px',
                border: categoryFilter === 'All' ? '1px solid #C5F36A' : '1px solid #292E36',
                background: categoryFilter === 'All' ? 'rgba(197,243,106,0.14)' : '#15181D',
                color: categoryFilter === 'All' ? '#C5F36A' : '#9299A5',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              All ({shapes.length})
            </button>
            {FIVE_COLLECTIONS.map((col) => {
              const count = categories.find((c) => c.name === col.name)?.count || 0;
              const active = categoryFilter === col.name;
              return (
                <button
                  key={col.name}
                  onClick={() => setCategoryFilter(col.name)}
                  style={{
                    padding: '7px 14px',
                    borderRadius: '8px',
                    border: active ? '1px solid #C5F36A' : '1px solid #292E36',
                    background: active ? 'rgba(197,243,106,0.14)' : '#15181D',
                    color: active ? '#C5F36A' : '#9299A5',
                    fontSize: '12px',
                    fontWeight: 500,
                    cursor: 'pointer',
                  }}
                >
                  {col.name} ({count})
                </button>
              );
            })}
          </div>

          {filteredShapes.length === 0 ? (
            <div style={{ padding: '60px', textAlign: 'center', background: '#15181D', border: '1px solid #292E36', borderRadius: '10px', color: '#9299A5' }}>
              No templates match your filters.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(265px, 1fr))', gap: '16px' }}>
              {filteredShapes.map((s) => (
                <ShapeCard key={s.slug} shape={s} onSelect={handleOpenDetail} isFavorite={user?.favorites?.includes(s.slug)} onToggleFavorite={handleToggleFavorite} />
              ))}
            </div>
          )}
        </main>
      )}

      {/* EXPERIENCE DETAIL PAGE */}
      {page === 'detail' && detailShape && (
        <ExperienceDetail
          shape={detailShape}
          allShapes={shapes}
          user={user}
          onBack={() => setPage('explore')}
          onCustomize={handleOpenStudio}
          onSelectRelated={handleOpenDetail}
          onRequireAuth={() => setAuthOpen(true)}
          onNotify={notify}
        />
      )}

      {/* 3D CUSTOMIZATION STUDIO */}
      {page === 'studio' && studioShape && (
        <ProductStudio
          key={`${studioShape.slug}-${studioPresetConfig ? 'preset' : 'default'}`}
          shape={studioShape}
          initialConfig={studioPresetConfig}
          user={user}
          onBack={() => setPage('explore')}
          onRequireAuth={() => setAuthOpen(true)}
          onRequireUpgrade={() => {
            notify('GeoKit Pro required for this feature', 'error');
            setPage('pricing');
          }}
          onNotify={notify}
        />
      )}

      {page === 'motion' && <MotionStudioPage shapes={shapes} onNotify={notify} />}
      {page === 'library' && (
        <LibraryPage
          user={user}
          shapes={shapes}
          onOpenPreset={handleOpenStudio}
          onRequireAuth={() => setAuthOpen(true)}
          onNotify={notify}
        />
      )}
      {page === 'docs' && <DocsPage />}
      {page === 'pricing' && (
        <PricingPage
          user={user}
          onRequireAuth={() => setAuthOpen(true)}
          onNotify={notify}
          onRefreshUser={refreshUser}
        />
      )}
    </div>
  );
}
