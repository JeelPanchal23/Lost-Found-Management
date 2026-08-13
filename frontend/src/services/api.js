import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message || 'An unexpected error occurred. Please try again.';
    return Promise.reject(new Error(message));
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data)
};

export const itemAPI = {
  getItems: (params) => api.get('/items', { params }),
  getLostItems: (params) => api.get('/items/lost', { params }),
  getFoundItems: (params) => api.get('/items/found', { params }),
  getItemById: (id) => api.get(`/items/${id}`),
  getMatchingItems: (id) => api.get(`/items/${id}/matches`),
  getUserItems: () => api.get('/user/my-reports'),
  createItem: (formData) => api.post('/items', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  updateItem: (id, formData) => api.put(`/items/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  deleteItem: (id) => api.delete(`/items/${id}`),
  updateStatus: (id, status) => api.patch(`/items/${id}/status`, { status })
};

export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getUsers: () => api.get('/admin/users'),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getItems: () => api.get('/admin/items'),
  updateApproval: (id, approval_status) => api.patch(`/admin/items/${id}/approval`, { approval_status }),
  deleteItem: (id) => api.delete(`/admin/items/${id}`),
  updateStatus: (id, status) => api.patch(`/admin/items/${id}/status`, { status })
};

export default api;
