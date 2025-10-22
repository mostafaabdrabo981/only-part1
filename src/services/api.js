import axios from 'axios';

// Create a centralized Axios instance with longer timeout and simple retry
// During development, prefer the Vite proxy at /api so CORS is avoided
const DEV_PROXY = '/api';
const FORCE_PROXY = (import.meta.env.VITE_FORCE_PROXY === 'true');
const baseURL = (FORCE_PROXY && import.meta.env.DEV)
  ? DEV_PROXY
  : (import.meta.env.DEV ? DEV_PROXY : (import.meta.env.VITE_API_BASE_URL || 'https://only-part-production-ad68.up.railway.app/api'));
const api = axios.create({
  baseURL,
  withCredentials: true, // Send cookies with every request
  timeout: 30000 // 30s default timeout to reduce transient request timeouts
});

// Simple retry wrapper: retry once on network/timeout errors
api.interceptors.response.use(undefined, async (error) => {
  const config = error.config || {};
  if (!config || config.__isRetry) return Promise.reject(error);
  const shouldRetry = !error.response && (error.code === 'ECONNABORTED' || error.message?.includes('timeout') || error.message?.includes('Network Error'));
  if (shouldRetry) {
    config.__isRetry = true;
    try {
      return await api(config);
    } catch (e) {
      return Promise.reject(e);
    }
  }
  return Promise.reject(error);
});

// Function to get the CSRF token from the cookie
const getCsrfToken = () => {
  const csrfCookie = document.cookie.split('; ').find(row => row.startsWith('_csrf='));
  if (csrfCookie) {
    return csrfCookie.split('=')[1];
  }
  return null;
};

// Add a request interceptor to include the CSRF token in headers
api.interceptors.request.use(
  (config) => {
    const mutatingMethods = ['post', 'put', 'delete', 'patch'];
    if (mutatingMethods.includes(config.method.toLowerCase())) {
      const csrfToken = getCsrfToken();
      if (csrfToken) {
        config.headers['X-CSRF-Token'] = csrfToken;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
