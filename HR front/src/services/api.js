import axios from 'axios';

// API Base URL - update this when integrating with a real backend
const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://api.peoplesync.local/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds
});

// Request Interceptor: Attach JWT Token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('ps_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Handle Global Errors (like 401/403)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const originalRequest = error.config;
    
    // Auto logout on 401 Unauthorized (invalid/expired token)
    if (error.response && error.response.status === 401 && !originalRequest._retry) {
      localStorage.removeItem('ps_token');
      localStorage.removeItem('ps_user');
      window.location.href = '/login?session_expired=true';
    }
    
    return Promise.reject(error);
  }
);

// Helper for mock latency
export const delay = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));

// Flag to switch between Mock and Real Backend APIs
export const USE_MOCK = true;

export default apiClient;
