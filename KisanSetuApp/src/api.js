// Central API configuration
// Change BASE_URL to your deployed Render URL before building the APK.
// For local testing, use your machine's IP (not localhost) so the Android emulator can reach it.

export const BASE_URL = 'https://kisan-setu.onrender.com'; // ← update after deploy

// Helper: build auth headers from a stored token
export function authHeaders(token) {
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

// ── AUTH ──────────────────────────────────────────────────────────────────

export async function apiSignup(name, phone_no, email, password) {
  const res = await fetch(`${BASE_URL}/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, phone_no, email, password }),
  });
  return res.json();
}

export async function apiLogin(phone_no, password) {
  const res = await fetch(`${BASE_URL}/api/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone_no, password }),
  });
  return res.json();
}

// ── PROFILE ───────────────────────────────────────────────────────────────

export async function apiGetProfile(token) {
  const res = await fetch(`${BASE_URL}/api/profile`, {
    headers: authHeaders(token),
  });
  return res.json();
}

export async function apiSaveProfile(token, profile) {
  const res = await fetch(`${BASE_URL}/api/profile`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(profile),
  });
  return res.json();
}

// ── CROP TRACKER ─────────────────────────────────────────────────────────

export async function apiGetCrops(token) {
  const res = await fetch(`${BASE_URL}/api/crops`, {
    headers: authHeaders(token),
  });
  return res.json();
}

export async function apiAddCrop(token, crop) {
  const res = await fetch(`${BASE_URL}/api/crops`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(crop),
  });
  return res.json();
}

export async function apiUpdateCrop(token, id, updates) {
  const res = await fetch(`${BASE_URL}/api/crops/${id}`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify(updates),
  });
  return res.json();
}

export async function apiDeleteCrop(token, id) {
  const res = await fetch(`${BASE_URL}/api/crops/${id}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  return res.json();
}

// ── MARKETPLACE ──────────────────────────────────────────────────────────

export async function apiGetMarket(state = '', district = '', crop = '') {
  const params = new URLSearchParams();
  if (state)    params.set('state',    state);
  if (district) params.set('district', district);
  if (crop)     params.set('crop',     crop);
  const res = await fetch(`${BASE_URL}/api/marketplace?${params}`);
  return res.json();
}

export async function apiGetLocations() {
  const res = await fetch(`${BASE_URL}/api/locations`);
  return res.json();
}
