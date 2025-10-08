import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

// Project APIs
export const projectAPI = {
  getAll: () => api.get('/projects'),
  getOne: (id) => api.get(`/projects/${id}`),
  create: (data) => api.post('/projects', data),
  update: (id, data) => api.put(`/projects/${id}`, data),
  delete: (id) => api.delete(`/projects/${id}`),
  getStats: (id) => api.get(`/projects/${id}/stats`),
};

// Database Connection APIs
export const dbConnectionAPI = {
  getAll: (projectId) => api.get('/db-connections', { params: { projectId } }),
  getOne: (id) => api.get(`/db-connections/${id}`),
  create: (data) => api.post('/db-connections', data),
  update: (id, data) => api.put(`/db-connections/${id}`, data),
  delete: (id) => api.delete(`/db-connections/${id}`),
  test: (id) => api.post(`/db-connections/${id}/test`),
  getSchema: (id) => api.get(`/db-connections/${id}/schema`),
};

// API Config APIs
export const apiConfigAPI = {
  getAll: (projectId) => api.get('/api-configs', { params: { projectId } }),
  create: (data) => api.post('/api-configs', data),
  test: (id) => api.post(`/api-configs/${id}/test`),
};

// Mapping APIs
export const mappingAPI = {
  getAll: (projectId) => api.get('/mappings', { params: { projectId } }),
  create: (data) => api.post('/mappings', data),
  update: (id, data) => api.put(`/mappings/${id}`, data),
  getAISuggestions: (data) => api.post('/mappings/ai-suggestions', data),
};

export default api;
