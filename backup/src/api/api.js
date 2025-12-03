// src/api.js

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Token management
const getDeviceToken = () => localStorage.getItem('deviceToken');
const setDeviceToken = (token) => localStorage.setItem('deviceToken', token);
const getAdminToken = () => localStorage.getItem('adminToken');
const setAdminToken = (token) => localStorage.setItem('adminToken', token);
const clearAdminToken = () => localStorage.removeItem('adminToken');

// Base fetch with auth
const fetchWithAuth = async (url, options = {}) => {
  const adminToken = getAdminToken();
  const deviceToken = getDeviceToken();
  const token = adminToken || deviceToken;
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${url}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return response.json();
};

// ============================================
// DEVICE API
// ============================================
export const deviceApi = {
  register: async (username = null) => {
    const data = await fetchWithAuth('/register', {
      method: 'POST',
      body: JSON.stringify({ username }),
    });
    setDeviceToken(data.token);
    return data;
  },

  claimDevice: async (username) => {
    return fetchWithAuth('/device/claim', {
      method: 'POST',
      body: JSON.stringify({ username }),
    });
  },

  getMyDevice: async () => {
    return fetchWithAuth('/device/me');
  },
};

// ============================================
// ADMIN API
// ============================================
export const adminApi = {
  setup: async (email, password, name) => {
    const data = await fetchWithAuth('/admin/setup', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    });
    setAdminToken(data.token);
    return data;
  },

  login: async (email, password) => {
    const data = await fetchWithAuth('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setAdminToken(data.token);
    return data;
  },

  logout: () => {
    clearAdminToken();
  },

  isLoggedIn: () => {
    return !!getAdminToken();
  },

  getMe: async () => {
    return fetchWithAuth('/admin/me');
  },

  createAdmin: async (email, password, name) => {
    return fetchWithAuth('/admin/create', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    });
  },

  listAdmins: async () => {
    return fetchWithAuth('/admin/list');
  },

  deleteAdmin: async (id) => {
    return fetchWithAuth(`/admin/${id}`, {
      method: 'DELETE',
    });
  },

  getDashboard: async () => {
    return fetchWithAuth('/admin/dashboard');
  },
};

// ============================================
// CHALLENGE API
// ============================================
export const challengeApi = {
  getAll: async () => {
    return fetchWithAuth('/challenges');
  },

  getById: async (id) => {
    return fetchWithAuth(`/challenge/${id}`);
  },

  getImageUrl: (challengeId) => {
    return `${API_URL}/challenge/${challengeId}/image`;
  },

  getAllAdmin: async () => {
    return fetchWithAuth('/admin/challenges');
  },

  create: async (formData) => {
    const token = getAdminToken();
    const response = await fetch(`${API_URL}/admin/challenge`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Failed to create challenge' }));
      throw new Error(error.error || 'Failed to create challenge');
    }

    return response.json();
  },

  update: async (id, data) => {
    return fetchWithAuth(`/admin/challenge/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  delete: async (id) => {
    return fetchWithAuth(`/admin/challenge/${id}`, {
      method: 'DELETE',
    });
  },

  getStats: async (id) => {
    return fetchWithAuth(`/admin/challenge/${id}/stats`);
  },
};

// ============================================
// GAME API
// ============================================
export const gameApi = {
  startSession: async (challengeId) => {
    return fetchWithAuth('/game/start', {
      method: 'POST',
      body: JSON.stringify({ challengeId }),
    });
  },

  verifyClick: async (sessionId, characterId, clickXPercent, clickYPercent) => {
    return fetchWithAuth('/game/verify', {
      method: 'POST',
      body: JSON.stringify({
        sessionId,
        characterId,
        clickXPercent,
        clickYPercent,
      }),
    });
  },

  submitScore: async (sessionId, username) => {
    return fetchWithAuth('/game/score', {
      method: 'POST',
      body: JSON.stringify({ sessionId, username }),
    });
  },

  getSession: async (sessionId) => {
    return fetchWithAuth(`/game/session/${sessionId}`);
  },
};

// ============================================
// LEADERBOARD API
// ============================================
export const leaderboardApi = {
  getForChallenge: async (challengeId, limit = 10) => {
    return fetchWithAuth(`/leaderboard/${challengeId}?limit=${limit}`);
  },
};

// ============================================
// INITIALIZATION
// ============================================
export const initializeDevice = async () => {
  if (!getDeviceToken()) {
    try {
      await deviceApi.register();
    } catch (error) {
      console.error('Failed to initialize device:', error);
    }
  }
};