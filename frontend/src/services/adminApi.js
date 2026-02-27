import axios from 'axios';

const API_BASE_URL = '/api';

// Create axios instance for admin
const adminApi = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add admin auth token
const addAdminAuthToken = (config) => {
  const token = localStorage.getItem('adminToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
};

adminApi.interceptors.request.use(addAdminAuthToken, (error) => Promise.reject(error));

// Response interceptor to handle errors
const handleResponseError = (error) => {
  if (error.response?.status === 401 && window.location.pathname.startsWith('/admin')) {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('admin');
    window.location.href = '/admin/login';
  }
  return Promise.reject(error);
};

adminApi.interceptors.response.use((response) => response, handleResponseError);

// ================== ADMIN AUTH SERVICES ==================
export const adminAuthService = {
  // Using user auth endpoints for admin
  signup: (data) => adminApi.post('/auth/signup', data),
  login: (data) => adminApi.post('/auth/login', data),
};

// ================== ADMIN RESTAURANT SERVICES ==================
export const adminRestaurantService = {
  getAll: () => adminApi.get('/restaurants'),
  getById: (id) => adminApi.get(`/restaurants/${id}`),
  create: (data) => adminApi.post('/restaurants', data),
  register: (data) => adminApi.post('/restaurants/register', data),
  disable: (id) => adminApi.put(`/restaurants/${id}/disable`),
  enable: (id) => adminApi.put(`/restaurants/${id}/enable`),
  delete: (id) => adminApi.delete(`/restaurants/${id}`),
};

// ================== ADMIN MENU SERVICES ==================
export const adminMenuService = {
  getByRestaurant: (restaurantId) => adminApi.get(`/menus/${restaurantId}`),
  getItem: (menuItemId) => adminApi.get(`/menus/item/${menuItemId}`),
  addItem: (restaurantId, data) => adminApi.post(`/menus/${restaurantId}`, data),
  disableItem: (menuItemId) => adminApi.put(`/menus/item/${menuItemId}/disable`),
  enableItem: (menuItemId) => adminApi.put(`/menus/item/${menuItemId}/enable`),
  deleteItem: (menuItemId) => adminApi.delete(`/menus/item/${menuItemId}`),
};

// ================== ADMIN ORDER SERVICES ==================
export const adminOrderService = {
  getAllOrders: () => adminApi.get('/orders'),
  getOrderById: (orderId) => adminApi.get(`/orders/${orderId}`),
  confirmOrder: (orderId) => adminApi.put(`/orders/${orderId}/status`, { status: 'CONFIRMED' }),
  updateOrderStatus: (orderId, status) => adminApi.put(`/orders/${orderId}/status`, { status }),
  cancelOrder: (orderId) => adminApi.delete(`/orders/${orderId}`),
};

export { adminApi };
