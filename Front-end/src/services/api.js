import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4090/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const isAuthEndpoint =
      url.includes('/auth/login') || url.includes('/auth/me');

    if (status === 401 && !isAuthEndpoint) {
      localStorage.removeItem('token');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  },
);

// Auth
export const loginApi = async (payload) => (await api.post('/auth/login', payload)).data;
export const registerApi = async (payload) => (await api.post('/auth/register', payload)).data;
export const getMeApi = async () => (await api.get('/auth/me')).data;

// Secteurs
export const getActiveSecteursApi = async () =>
  (await api.get('/secteurs', { params: { isActive: true } })).data;

// Sites
export const getSitesApi = async () => (await api.get('/sites')).data;
export const createSiteApi = async (payload) => (await api.post('/sites', payload)).data;
export const updateSiteApi = async ({ id, payload }) =>
  (await api.patch(`/sites/${id}`, payload)).data;

// Interventions
export const getInterventionsApi = async (params = {}) =>
  (await api.get('/interventions', { params })).data;
export const getNearbyInterventionsApi = async (radius) =>
  (await api.get('/interventions/proches', { params: { radius } })).data;
export const getInterventionApi = async (id) =>
  (await api.get(`/interventions/${id}`)).data;
export const createInterventionApi = async (payload) =>
  (await api.post('/interventions', payload)).data;
export const acceptInterventionApi = async ({ id, radius }) =>
  (await api.patch(`/interventions/${id}/prise-en-charge`, { radius })).data;
export const updateInterventionStatusApi = async ({ id, status }) =>
  (await api.patch(`/interventions/${id}/statut`, { status })).data;
export const addInterventionNoteApi = async ({ id, content }) =>
  (await api.post(`/interventions/${id}/notes`, { content })).data;

// Statistiques
export const getSecteurStatistiquesApi = async (params = {}) =>
  (await api.get('/statistiques/secteurs', { params })).data;

// Techniciens
export const updatePositionApi = async (payload) =>
  (await api.patch('/techniciens/me/position', payload)).data;
export const updateDisponibiliteApi = async (disponible) =>
  (await api.patch('/techniciens/me/disponibilite', { disponible })).data;

export default api;
