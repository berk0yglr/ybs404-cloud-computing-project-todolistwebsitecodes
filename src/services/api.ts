// src/services/api.ts
import axios from 'axios';

// Microservice endpoints — configured via env vars (Kubernetes ConfigMap/Secret)
const TODO_SERVICE = process.env.REACT_APP_TODO_SERVICE_URL || '/api/todos';
const AUTH_SERVICE = process.env.REACT_APP_AUTH_SERVICE_URL || '/api/auth';
const ANALYTICS_SERVICE = process.env.REACT_APP_ANALYTICS_SERVICE_URL || '/api/analytics';

const http = axios.create({
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT from localStorage
http.interceptors.request.use((config) => {
  const token = localStorage.getItem('tf_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const todoApi = {
  getAll: () => http.get(TODO_SERVICE),
  create: (data: any) => http.post(TODO_SERVICE, data),
  update: (id: string, data: any) => http.put(`${TODO_SERVICE}/${id}`, data),
  delete: (id: string) => http.delete(`${TODO_SERVICE}/${id}`),
  reorder: (items: any[]) => http.post(`${TODO_SERVICE}/reorder`, { items }),
};

export const authApi = {
  login: (email: string, password: string) => http.post(`${AUTH_SERVICE}/login`, { email, password }),
  register: (data: any) => http.post(`${AUTH_SERVICE}/register`, data),
  me: () => http.get(`${AUTH_SERVICE}/me`),
  logout: () => http.post(`${AUTH_SERVICE}/logout`),
};

export const analyticsApi = {
  getStats: () => http.get(`${ANALYTICS_SERVICE}/stats`),
  getActivity: (days: number) => http.get(`${ANALYTICS_SERVICE}/activity?days=${days}`),
};

// Health check endpoints for Kubernetes readiness/liveness probes
export const healthApi = {
  check: () => http.get('/health'),
  ready: () => http.get('/ready'),
};

export default http;
