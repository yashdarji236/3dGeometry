const API_BASE =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? 'http://localhost:3000/api' : 'https://threedgeometry.onrender.com/api');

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

// Auth
export function registerUser(payload) {
  return apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(payload) });
}

export function loginUser(payload) {
  return apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(payload) });
}

export function fetchMe() {
  return apiRequest('/auth/me', { cache: 'no-store', signal: AbortSignal.timeout(15000) });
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

export async function exportBundle(id, format) {
  const res = await fetch(API_BASE + '/exports/' + encodeURIComponent(id) + '/' + format, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw Error((await res.json().catch(() => ({}))).error || 'Export unavailable.');
  if (res.headers.get('content-type')?.includes('text/html')) throw Error('Connect the export API first.');
  return format === 'html' ? res.json() : new Uint8Array(await res.arrayBuffer());
}

const flowKey = 'tilzo-google-flow';
function base64url(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '');
}

export async function loginGoogle() {
  const url = new URL(API_BASE, location.origin);
  url.pathname = url.pathname.replace(/\/api\/?$/, '') + '/auth/google';
  if (!crypto.subtle) throw new Error('Open Tilzo Labs on HTTPS or localhost to sign in.');
  const verifier = base64url(crypto.getRandomValues(new Uint8Array(32)));
  const challenge = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  url.searchParams.set('challenge', base64url(challenge));
  sessionStorage.setItem(flowKey, JSON.stringify({ verifier, template: location.hash }));
  location.assign(url.href);
}

const errors = {
  canceled: 'Google sign-in was canceled.',
  configuration: 'Google sign-in is not configured.',
  database: import.meta.env.DEV
    ? 'Google sign-in needs Cloudflare D1. Check /api/health on the backend and the API terminal for details.'
    : 'The account database is unavailable. Try again later.',
  expired: 'Sign-in expired. Please try again.',
  conflict: 'This email already has an account. Use your original sign-in method.',
  unverified: 'Google could not verify this account.',
};

// Run once before mounting React so Strict Mode cannot redeem the ticket twice.
export async function finishGoogleLogin() {
  if (!location.hash.startsWith('#google=')) return '';
  const ticket = location.hash.slice(8);
  history.replaceState(null, '', location.pathname + location.search);
  try {
    const flow = JSON.parse(sessionStorage.getItem(flowKey));
    sessionStorage.removeItem(flowKey);
    if (!flow?.verifier) return 'Start sign-in again from the same Tilzo Labs address and tab.';
    if (/^#[a-zA-Z0-9_-]+$/.test(flow.template))
      history.replaceState(null, '', location.pathname + location.search + flow.template);
    if (!/^[A-Za-z0-9_-]{43}$/.test(ticket))
      return Object.hasOwn(errors, ticket) ? errors[ticket] : 'Google sign-in failed. Please try again.';
    const { token } = await apiRequest('/auth/google/exchange', {
      method: 'POST',
      body: JSON.stringify({ ticket, verifier: flow.verifier }),
    });
    if (!token) return 'Google sign-in failed. Please try again.';
    localStorage.setItem('geokit_token', token);
    return '';
  } catch (err) {
    return err.message || 'Google sign-in failed. Please try again.';
  }
}

export const fetchStore=()=>apiRequest('/store');
export const sendReview=data=>apiRequest('/review',data?{method:'PUT',body:JSON.stringify(data)}:{method:'DELETE'});
export function record(id,action){
 if(navigator.doNotTrack==='1'||navigator.globalPrivacyControl)return;
 fetch(API_BASE+'/events',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,action}),credentials:'omit',referrerPolicy:'no-referrer',keepalive:true}).catch(()=>{});
}

const signupKey='tilzo-email-signup';
export function rememberSignup({browser,email}) {
  localStorage.setItem(signupKey,JSON.stringify({browser,email,template:location.hash,resendAt:Date.now()+60000,expires:Date.now()+1800000}));
}
export function pendingSignup(){
  try{
    const pending=JSON.parse(localStorage.getItem(signupKey));
    if(pending?.expires>Date.now())return pending;
    localStorage.removeItem(signupKey);
  }catch { /* Private browsing can block storage. */ }
  return null;
}
export const resendEmail=browser=>apiRequest('/auth/resend',{method:'POST',body:JSON.stringify({browser})});

export async function verifyEmail(ticket,password){
  const pending=pendingSignup();
  const result=await apiRequest('/auth/verify-email',{
    method:'POST',body:JSON.stringify({ticket,browser:pending?.browser,password}),signal:AbortSignal.timeout(15000)
  });
  if(!result.token||!result.user) throw new Error('Could not sign in. Try signing in with your password.');
  localStorage.setItem('geokit_token',result.token);
  if(pending?.email===result.user.email){
    localStorage.removeItem(signupKey);
    if(/^#[a-zA-Z0-9_-]+$/.test(pending.template))
      history.replaceState(null,'',location.pathname+pending.template);
  }
  return result.user;
}
