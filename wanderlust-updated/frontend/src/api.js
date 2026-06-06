import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080',
  withCredentials: true,
  timeout: 8000,
});

// Response interceptor — normalize errors
api.interceptors.response.use(
  res => res,
  err => {
    if (!err.response) {
      err.isNetworkError = true;
      err.message = 'Cannot connect to server. Is the backend running?';
    }
    return Promise.reject(err);
  }
);

export default api;
