import React from 'react';
import { Search, User, LogOut, Menu, X } from 'lucide-react';

export default function Navbar({
  currentPage,
  onNavigate,
  user,
  onOpenAuth,
  onLogout,
  onFocusSearch,
}) {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const links = [
    { id: 'explore', label: 'Explore' },
    { id: 'collections', label: 'Collections' },
    { id: 'studio', label: 'Studio' },
    { id: 'motion', label: 'Motion' },
    { id: 'docs', label: 'Documentation' },
    { id: 'pricing', label: 'Pricing' },
  ];

  if (user) {
    links.push({ id: 'library', label: 'Library' });
  }

  return (
    <header className="geokit-nav sticky top-0 z-50 w-full">
      <div
        style={{
          maxWidth: '1440px',
          margin: '0 auto',
          padding: '12px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
        }}
      >
        {/* Left: GeoKit Logo + Animated Geometric Icon */}
        <button
          onClick={() => onNavigate('home')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            color: '#F4F5F6',
          }}
        >
          <svg
            className="animate-geo-icon"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <polygon points="12,2 21,7 21,17 12,22 3,17 3,7" stroke="#C5F36A" strokeWidth="1.8" />
            <polygon points="12,6 17,12 12,18 7,12" stroke="#F4F5F6" strokeWidth="1.3" />
          </svg>
          <span style={{ fontWeight: 700, fontSize: '16px', letterSpacing: '-0.02em' }}>GeoKit</span>
        </button>

        {/* Center Navigation */}
        <nav
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '22px',
            flexWrap: 'wrap',
          }}
        >
          {links.map((link) => {
            const active = currentPage === link.id;
            return (
              <button
                key={link.id}
                onClick={() => onNavigate(link.id)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  borderBottom: active ? '2px solid #C5F36A' : '2px solid transparent',
                  padding: '4px 0',
                  fontSize: '13px',
                  fontWeight: active ? 600 : 500,
                  color: active ? '#F4F5F6' : '#9299A5',
                  cursor: 'pointer',
                }}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Search, Account, Get Started */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={onFocusSearch}
            aria-label="Search geometry"
            title="Search geometry"
            className="btn-secondary"
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Search size={14} />
          </button>

          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                onClick={() => onNavigate('library')}
                className="btn-secondary"
                style={{
                  padding: '6px 12px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <User size={13} />
                <span>{user.name.split(' ')[0]}</span>
                <span
                  style={{
                    padding: '1px 6px',
                    borderRadius: '4px',
                    fontSize: '10px',
                    fontWeight: 700,
                    background: user.subscription?.tier === 'pro' ? '#C5F36A' : '#292E36',
                    color: user.subscription?.tier === 'pro' ? '#090A0C' : '#F4F5F6',
                    textTransform: 'uppercase',
                  }}
                >
                  {user.subscription?.tier || 'free'}
                </span>
              </button>
              <button
                onClick={onLogout}
                title="Sign out"
                aria-label="Sign out"
                className="btn-secondary"
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <LogOut size={14} />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="btn-secondary"
              style={{
                padding: '7px 14px',
                borderRadius: '8px',
                fontSize: '12px',
              }}
            >
              Sign in
            </button>
          )}

          <button
            onClick={() => onNavigate('explore')}
            className="btn-accent"
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              fontSize: '13px',
            }}
          >
            Get Started
          </button>

          <button
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            style={{
              display: 'none',
              background: 'transparent',
              border: 'none',
              color: '#F4F5F6',
              cursor: 'pointer',
            }}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>
    </header>
  );
}
