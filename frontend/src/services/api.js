
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatically attach JWT token to API requests.
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('edmo_token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export async function healthCheck() {
  const response = await api.get('/health');
  return response.data;
}

export async function loginUser(email, password) {
  const formData = new URLSearchParams();
  formData.append('username', email);
  formData.append('password', password);

  const response = await api.post('/auth/login', formData, {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    }
  });

  sessionStorage.setItem('edmo_token', response.data.access_token);
  sessionStorage.setItem('edmo_user', JSON.stringify(response.data.user));

  return response.data;
}

export async function getCurrentUser() {
  const response = await api.get('/auth/me');
  return response.data;
}

export function logoutUser() {
  sessionStorage.removeItem('edmo_token');
  sessionStorage.removeItem('edmo_user');
}

export default api;
export async function getCampaigns() {
  const response = await api.get('/campaigns/');
  return response.data;
}

export async function createCampaign(campaignData) {
  const response = await api.post('/campaigns/', campaignData);
  return response.data;
}
export async function getRecommendations(campaignId) {
  const response = await api.get(
    `/campaigns/${campaignId}/recommendations`
  );
  return response.data;
}
export async function submitCampaign(id) {
  const response = await api.post(`/campaigns/${id}/submit`);
  return response.data;
}

export async function getPendingCampaigns() {
  const response = await api.get('/campaigns/pending');
  return response.data;
}

export async function decideCampaign(id, decision) {
  const response = await api.patch(
    `/campaigns/${id}/decision`,
    null,
    { params: { decision } }
  );
  return response.data;
}
export async function getAuditLogs() {
  const response = await api.get('/campaigns/audit-logs');
  return response.data;
}