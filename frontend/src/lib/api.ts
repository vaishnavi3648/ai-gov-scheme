import axios from 'axios';
import Cookies from 'js-cookie';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
});

// Request interceptor - attach token
api.interceptors.request.use((config) => {
  const token = Cookies.get('token') || (typeof window !== 'undefined' ? localStorage.getItem('token') : null);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      Cookies.remove('token');
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        window.location.href = '/auth/login';
      }
    }
    return Promise.reject(error);
  }
);

// ── Auth ────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data: { email: string; password: string; full_name: string }) =>
    api.post('/api/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/api/auth/login', data),
  getMe: () => api.get('/api/auth/me'),
  updateProfile: (data: object) => api.put('/api/auth/me', data),
  logout: () => api.post('/api/auth/logout'),
  googleAuthUrl: () => api.get('/api/auth/google'),
};

// ── Schemes ──────────────────────────────────────────────────────────────────
export const schemesAPI = {
  list: (params?: { search?: string; category?: string; page?: number; limit?: number }) =>
    api.get('/api/schemes/', { params }),
  getFeatured: () => api.get('/api/schemes/featured'),
  getCategories: () => api.get('/api/schemes/categories'),
  getById: (id: string, lang?: string) => api.get(`/api/schemes/${id}`, { params: { lang } }),
  upload: (formData: FormData) =>
    api.post('/api/schemes/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  uploadText: (formData: FormData) =>
    api.post('/api/schemes/text', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  checkEligibility: (id: string, data: object) => {
    const fd = new FormData();
    Object.entries(data).forEach(([k, v]) => { if (v !== undefined && v !== null) fd.append(k, String(v)); });
    return api.post(`/api/schemes/${id}/eligibility`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
  translate: (id: string, lang: string) => {
    const fd = new FormData();
    fd.append('target_language', lang);
    return api.post(`/api/schemes/${id}/translate`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
};

// ── Chat ──────────────────────────────────────────────────────────────────────
export const chatAPI = {
  ask: (data: { question: string; scheme_id?: string; session_id?: string; language?: string }) =>
    api.post('/api/chat/ask', data),
  general: (data: { question: string; session_id?: string; language?: string }) =>
    api.post('/api/chat/general', data),
  getHistory: (sessionId: string) => api.get(`/api/chat/history/${sessionId}`),
};

// ── AI ────────────────────────────────────────────────────────────────────────
export const aiAPI = {
  summarize: (text: string) => api.post('/api/ai/summarize', { text }),
  explain: (text: string) => api.post('/api/ai/explain', { text }),
  translate: (text: string, target_language: string) => api.post('/api/ai/translate', { text, target_language }),
  getLanguages: () => api.get('/api/ai/languages'),
};

// ── Admin ─────────────────────────────────────────────────────────────────────
export const adminAPI = {
  getStats: () => api.get('/api/admin/stats'),
  getUsers: (params?: object) => api.get('/api/admin/users', { params }),
  updateUserRole: (userId: string, role: string) => api.put(`/api/admin/users/${userId}/role`, null, { params: { role } }),
  toggleUser: (userId: string) => api.put(`/api/admin/users/${userId}/toggle`),
  getSchemes: (params?: object) => api.get('/api/admin/schemes', { params }),
  toggleFeatured: (id: string) => api.put(`/api/admin/schemes/${id}/featured`),
  updateStatus: (id: string, status: string) => api.put(`/api/admin/schemes/${id}/status`, null, { params: { status } }),
  deleteScheme: (id: string) => api.delete(`/api/admin/schemes/${id}`),
  getAnalytics: () => api.get('/api/analytics/summary'),
};

// ── Analytics ─────────────────────────────────────────────────────────────────
export const trackEvent = (event_type: string, data?: object, scheme_id?: string) => {
  api.post('/api/analytics/event', { event_type, event_data: data || {}, scheme_id }).catch(() => {});
};
