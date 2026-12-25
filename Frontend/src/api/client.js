const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function getAuthHeaders() {
  const token = localStorage.getItem('geokit_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function apiRequest(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || 'Request failed');
    err.status = res.status;
    err.code = data.code;
    throw err;
  }
  return data;
}

// Catalog
export function fetchComponents({ search = '', category = 'All', difficulty = 'all', tier = 'all', featured = 'all' } = {}) {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (category && category !== 'All') params.set('category', category);
  if (difficulty && difficulty !== 'all') params.set('difficulty', difficulty);
  if (tier && tier !== 'all') params.set('tier', tier);
  if (featured && featured !== 'all') params.set('featured', featured);
  return apiRequest(`/components?${params.toString()}`);
}

export function fetchCategories() {
  return apiRequest('/categories');
}

export function fetchComponentBySlug(slug) {
  return apiRequest(`/components/${slug}`);
}

// Auth
export function registerUser(payload) {
  return apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(payload) });
}

export function loginUser(payload) {
  return apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(payload) });
}

export function fetchMe() {
  return apiRequest('/auth/me');
}

export function toggleFavorite(slug) {
  return apiRequest(`/auth/favorites/${slug}`, { method: 'POST' });
}

// Projects & Presets
export function fetchProjects() {
  return apiRequest('/projects');
}

export function createProject(payload) {
  return apiRequest('/projects', { method: 'POST', body: JSON.stringify(payload) });
}

export function fetchPresets({ slug = '', projectId = 'all' } = {}) {
  const params = new URLSearchParams();
  if (slug) params.set('slug', slug);
  if (projectId && projectId !== 'all') params.set('projectId', projectId);
  return apiRequest(`/presets?${params.toString()}`);
}

export function savePreset(payload) {
  return apiRequest('/presets', { method: 'POST', body: JSON.stringify(payload) });
}

export function updatePreset(id, payload) {
  return apiRequest(`/presets/${id}`, { method: 'PATCH', body: JSON.stringify(payload) });
}

export function duplicatePreset(id) {
  return apiRequest(`/presets/${id}/duplicate`, { method: 'POST' });
}

export function deletePreset(id) {
  return apiRequest(`/presets/${id}`, { method: 'DELETE' });
}

// Billing
export function fetchBillingStatus() {
  return apiRequest('/billing/status');
}

export function createCheckoutSession() {
  return apiRequest('/billing/checkout', { method: 'POST' });
}

export function cancelSubscription() {
  return apiRequest('/billing/cancel', { method: 'POST' });
}
