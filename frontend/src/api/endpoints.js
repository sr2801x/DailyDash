import axiosInstance from './axiosInstance';

// Auth API calls
export const authAPI = {
  register: (data) => axiosInstance.post('/auth/register', data),
  login: (data) => axiosInstance.post('/auth/login', data),
  verifyOtp: (data) => axiosInstance.post('/auth/verify-otp', data),
  getProfile: () => axiosInstance.get('/auth/profile'),
  updateProfile: (data) => axiosInstance.put('/auth/profile', data),
};

// Product API calls
export const productAPI = {
  getAllProducts: (page = 1, limit = 10, category = '', search = '') =>
    axiosInstance.get('/products', { params: { page, limit, category, search } }),
  getProductById: (id) => axiosInstance.get(`/products/${id}`),
  getProductsByCategory: (category) => axiosInstance.get(`/products/category/${category}`),
  createProduct: (data) => axiosInstance.post('/products', data),
  updateProduct: (id, data) => axiosInstance.put(`/products/${id}`, data),
  deleteProduct: (id) => axiosInstance.delete(`/products/${id}`),
};

// Order API calls
export const orderAPI = {
  createOrder: (data) => axiosInstance.post('/orders', data),
  getUserOrders: () => axiosInstance.get('/orders'),
  getOrderById: (id) => axiosInstance.get(`/orders/${id}`),
  updateOrderStatus: (id, status) => axiosInstance.put(`/orders/${id}/status`, { status }),
  cancelOrder: (id) => axiosInstance.put(`/orders/${id}/cancel`),
  rateOrder: (id, data) => axiosInstance.put(`/orders/${id}/rate`, data),
};

// Subscription Payment API calls
export const subscriptionPaymentAPI = {
  createCheckoutSession: (subscriptionId) =>
    axiosInstance.post('/subscription-payments/create-checkout-session', { subscriptionId }),
};
