// src/api.js - Complete updated version

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Token management
const getDeviceToken = () => localStorage.getItem('deviceToken');
const setDeviceToken = (token) => localStorage.setItem('deviceToken', token);
const getAdminToken = () => localStorage.getItem('adminToken');
const setAdminToken = (token) => localStorage.setItem('adminToken', token);
const clearAdminToken = () => localStorage.removeItem('adminToken');

// Token refresh in progress flag
let isRefreshing = false;
let refreshSubscribers = [];

const subscribeTokenRefresh = (callback) => {
  refreshSubscribers.push(callback);
};

const onTokenRefreshed = (token) => {
  refreshSubscribers.forEach((callback) => callback(token));
  refreshSubscribers = [];
};

// Refresh device token
const refreshDeviceToken = async (oldToken) => {
  try {
    const response = await fetch(`${API_URL}/public/refresh-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ token: oldToken }),
    });

    if (!response.ok) {
      throw new Error('Token refresh failed');
    }

    const data = await response.json();
    setDeviceToken(data.token);
    return data.token;
  } catch (error) {
    console.error('Token refresh failed:', error);
    // Clear old token and register new device
    localStorage.removeItem('deviceToken');
    await deviceApi.register();
    return getDeviceToken();
  }
};

// Base fetch with auth and auto-retry on token expiration
const fetchWithAuth = async (url, options = {}, retryCount = 0) => {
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

  try {
    const response = await fetch(`${API_URL}${url}`, {
      ...options,
      headers,
    });

    // Handle token expiration
    if (response.status === 401 && !adminToken && retryCount === 0) {
      const errorData = await response.json().catch(() => ({}));
      
      if (errorData.code === 'TOKEN_EXPIRED') {
        // Token expired, refresh it
        if (isRefreshing) {
          // Wait for refresh to complete
          return new Promise((resolve) => {
            subscribeTokenRefresh((newToken) => {
              // Retry request with new token
              options.headers = {
                ...options.headers,
                'Authorization': `Bearer ${newToken}`,
              };
              resolve(fetchWithAuth(url, options, retryCount + 1));
            });
          });
        }

        // Start refreshing
        isRefreshing = true;
        const newToken = await refreshDeviceToken(deviceToken);
        isRefreshing = false;
        onTokenRefreshed(newToken);

        // Retry original request with new token
        return fetchWithAuth(url, options, retryCount + 1);
      }
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      
      // Admin token expired - logout
      if (response.status === 401 && adminToken) {
        clearAdminToken();
        throw new Error('Session expired. Please login again.');
      }
      
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    return response.json();
  } catch (error) {
    // Network errors or other issues
    if (error.message.includes('fetch') || error.message.includes('network')) {
      throw new Error('Network error. Please check your connection.');
    }
    throw error;
  }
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
    return fetchWithAuth('/game/device/claim', {
      method: 'POST',
      body: JSON.stringify({ username }),
    });
  },

  getMyDevice: async () => {
    return fetchWithAuth('/game/device/me');
  },
};

// ============================================
// ADMIN API
// ============================================
export const adminApi = {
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
  const token = getDeviceToken();
  
  if (!token) {
    try {
      await deviceApi.register();
    } catch (error) {
      console.error('Failed to initialize device:', error);
    }
  } else {
    // Verify token is still valid
    try {
      await deviceApi.getMyDevice();
    } catch (error) {
      // Token invalid, register new device
      console.log('Token invalid, registering new device');
      localStorage.removeItem('deviceToken');
      await deviceApi.register();
    }
  }
};