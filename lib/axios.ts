import axios from 'axios';
import { useAuthStore } from '../store/auth.store';

export const PRODUCTION_API_URL = 'https://api-wa.zelvira.co.id/api';
export const PRODUCTION_WAJS_URL = 'https://api-wa.zelvira.co.id';

export function getApiUrl(): string {
  return PRODUCTION_API_URL;
}

export function getWajsUrl(): string {
  return PRODUCTION_WAJS_URL;
}

// Base URL for the Spring Boot backend
const API_URL = getApiUrl();

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to attach JWT token and ensure runtime baseURL
apiClient.interceptors.request.use(
  (config) => {
    config.baseURL = getApiUrl();
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor to handle global errors (e.g., 401 Unauthorized)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear token and redirect to login if unauthorized
      useAuthStore.getState().logout();
      if (typeof window !== 'undefined') {
        window.location.href = '/';
      }
    }
    return Promise.reject(error);
  }
);

// WAJS Base URL (if it's a separate service endpoint)
export const wajsClient = axios.create({
  baseURL: getWajsUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
});

wajsClient.interceptors.request.use(
  (config) => {
    config.baseURL = getWajsUrl();
    return config;
  },
  (error) => Promise.reject(error)
);
