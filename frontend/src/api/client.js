import { handleLocalRequest } from './localStore.js';

const TOKEN_KEY = 'workvia_token';
const API_BASE_KEY = 'workvia_api_base';
const DEFAULT_NATIVE_API = 'http://10.10.39.166:4000/api';

export function getApiBase() {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(API_BASE_KEY);
    if (saved) return saved;
    if (window.Capacitor?.isNativePlatform?.()) {
      return import.meta.env.VITE_API_BASE || DEFAULT_NATIVE_API;
    }
  }
  return import.meta.env.VITE_API_BASE || '/api';
}

export function setApiBase(url) {
  const cleaned = (url || '').trim().replace(/\/+$/, '');
  if (!cleaned) {
    localStorage.removeItem(API_BASE_KEY);
  } else {
    const normalized = cleaned.endsWith('/api') ? cleaned : `${cleaned}/api`;
    localStorage.setItem(API_BASE_KEY, normalized);
  }
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  let response;
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2500);
    response = await fetch(`${getApiBase()}${path}`, {
      ...options,
      headers,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
  } catch {
    // Offline / standalone fallback so the APK works anytime even without a reachable server
    return handleLocalRequest(path, options, token);
  }

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && token && !path.startsWith('/auth/login')) {
      setToken(null);
      window.dispatchEvent(
        new CustomEvent('workvia:session-expired', {
          detail: data.error || 'Your session has expired. Please sign in again.',
        })
      );
    }
    throw new Error(data.error || 'Request failed');
  }
  return data;
}

export const api = {
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  forgotPassword: (email) =>
    request('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  verifyResetCode: (email, code) =>
    request('/auth/verify-reset-code', { method: 'POST', body: JSON.stringify({ email, code }) }),
  resetPassword: (email, code, newPassword) =>
    request('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email, code, newPassword }),
    }),
  me: () => request('/auth/me'),
  listUsers: () => request('/auth/users'),
  listWorkspaces: () => request('/workspaces'),
  createWorkspace: (payload) => request('/workspaces', { method: 'POST', body: JSON.stringify(payload) }),
  listProjects: (workspaceId) =>
    request(`/projects${workspaceId ? `?workspaceId=${workspaceId}` : ''}`),
  createProject: (payload) => request('/projects', { method: 'POST', body: JSON.stringify(payload) }),
  listTasks: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') query.set(key, String(val));
    });
    const qs = query.toString();
    return request(`/tasks${qs ? `?${qs}` : ''}`);
  },
  getTask: (id) => request(`/tasks/${id}`),
  createTask: (payload) => request('/tasks', { method: 'POST', body: JSON.stringify(payload) }),
  updateTask: (id, payload) => request(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteTask: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),
  addComment: (taskId, body) =>
    request(`/tasks/${taskId}/comments`, { method: 'POST', body: JSON.stringify({ body }) }),
  listActivities: (category) =>
    request(`/activities${category ? `?category=${encodeURIComponent(category)}` : ''}`),
  listOrganizers: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') query.set(k, String(v));
    });
    const qs = query.toString();
    return request(`/organizers${qs ? `?${qs}` : ''}`);
  },
  createOrganizer: (payload) => request('/organizers', { method: 'POST', body: JSON.stringify(payload) }),
  updateOrganizer: (id, payload) =>
    request(`/organizers/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteOrganizer: (id) => request(`/organizers/${id}`, { method: 'DELETE' }),
  listWorkshops: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') query.set(k, String(v));
    });
    const qs = query.toString();
    return request(`/workshops${qs ? `?${qs}` : ''}`);
  },
  createWorkshop: (payload) => request('/workshops', { method: 'POST', body: JSON.stringify(payload) }),
  updateWorkshop: (id, payload) =>
    request(`/workshops/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteWorkshop: (id) => request(`/workshops/${id}`, { method: 'DELETE' }),
  listCommunityNeeds: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') query.set(k, String(v));
    });
    const qs = query.toString();
    return request(`/community-needs${qs ? `?${qs}` : ''}`);
  },
  createCommunityNeed: (payload) =>
    request('/community-needs', { method: 'POST', body: JSON.stringify(payload) }),
  updateCommunityNeed: (id, payload) =>
    request(`/community-needs/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteCommunityNeed: (id) => request(`/community-needs/${id}`, { method: 'DELETE' }),
};
