import React, { useState } from 'react';
import { X } from 'lucide-react';
import { loginUser, registerUser } from '../api/client';

export default function AuthModal({ open, onClose, onSuccess }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res =
        mode === 'register'
          ? await registerUser({ name, email, password })
          : await loginUser({ email, password });
      localStorage.setItem('geokit_token', res.token);
      onSuccess(res.user);
      onClose();
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="GeoKit Account Authentication"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        background: 'rgba(9, 10, 12, 0.78)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '410px',
          background: '#15181D',
          border: '1px solid #292E36',
          borderRadius: '12px',
          padding: '24px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#F4F5F6' }}>
            {mode === 'login' ? 'Sign in to GeoKit' : 'Create GeoKit Account'}
          </h2>
          <button
            onClick={onClose}
            aria-label="Close modal"
            style={{ background: 'transparent', border: 'none', color: '#9299A5', cursor: 'pointer' }}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {mode === 'register' && (
            <input
              type="text"
              required
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                background: '#101216',
                border: '1px solid #292E36',
                color: '#F4F5F6',
                fontSize: '13px',
              }}
            />
          )}
          <input
            type="email"
            required
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{
              padding: '10px 12px',
              borderRadius: '8px',
              background: '#101216',
              border: '1px solid #292E36',
              color: '#F4F5F6',
              fontSize: '13px',
            }}
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Password (min 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{
              padding: '10px 12px',
              borderRadius: '8px',
              background: '#101216',
              border: '1px solid #292E36',
              color: '#F4F5F6',
              fontSize: '13px',
            }}
          />

          {error && (
            <div style={{ fontSize: '12px', color: '#FCA5A5', background: 'rgba(239,68,68,0.1)', padding: '8px 10px', borderRadius: '6px' }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-accent"
            style={{ padding: '10px', borderRadius: '8px', fontSize: '13px', marginTop: '4px' }}
          >
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div style={{ marginTop: '14px', textAlign: 'center', fontSize: '12px', color: '#9299A5' }}>
          {mode === 'login' ? (
            <>
              New to GeoKit?{' '}
              <button
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                style={{ background: 'none', border: 'none', color: '#C5F36A', cursor: 'pointer', fontWeight: 600 }}
              >
                Create account
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                style={{ background: 'none', border: 'none', color: '#C5F36A', cursor: 'pointer', fontWeight: 600 }}
              >
                Sign in
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
