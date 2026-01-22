import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL;

export const api = axios.create({
  baseURL: API_URL,
});

// Dodaj token do każdego requestu
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authService = {
  login: (username, password) =>
    api.post('/auth/login', { username, password }),
  getCurrentUser: () => api.get('/auth/me'),
};

export const userService = {
  getAll: () => api.get('/users'),
  create: (userData) => api.post('/users', userData),
  update: (id, userData) => api.put(`/users/${id}`, userData),
  delete: (id) => api.delete(`/users/${id}`),
  getProfile: () => api.get('/users/me'),
  updateProfile: (data) => api.put('/users/me/profile', data),
  changePassword: (data) => api.put('/users/me/password', data),
};

export const tournamentService = {
  getAll: () => api.get('/tournaments'),
  getById: (id) => api.get(`/tournaments/${id}`),
  create: (data) => api.post('/tournaments', data),
  delete: (id) => api.delete(`/tournaments/${id}`),
  getParticipants: (id) => api.get(`/tournaments/${id}/participants`),
  addParticipant: (tournamentId, userId) => 
    api.post(`/tournaments/${tournamentId}/participants`, { user_id: userId }),
  removeParticipant: (tournamentId, userId) => 
    api.delete(`/tournaments/${tournamentId}/participants/${userId}`),
};


export const matchService = {
  create: (data) => api.post('/matches', data),
  update: (id, data) => api.put(`/matches/${id}`, data),
  delete: (id) => api.delete(`/matches/${id}`),
};

export const standingsService = {
  getAll: () => api.get('/standings'),
  getBySeason: (seasonId) => api.get(`/standings/${seasonId}`),
};

