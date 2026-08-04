import axios from 'axios';

// في Production (Railway)، الـ API على نفس الـ domain
// في Development (Local)، الـ API على localhost:5000
const API_URL = process.env.NODE_ENV === 'production' 
  ? '/api'  // Production: same domain
  : process.env.REACT_APP_API_URL || 'http://localhost:5000/api';  // Development

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// إضافة Token تلقائياً لكل Request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// معالجة الأخطاء تلقائياً
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
