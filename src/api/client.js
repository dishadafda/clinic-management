import axios from 'axios';

const BASE_URL = 'https://cmsback.sampaarsh.cloud';

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

const AUTH_REDIRECT_FLAG_KEY = 'cms_auth_redirect_in_progress';

function redirectToLoginOnce() {
  if (typeof window === 'undefined') return;

  const pathname = window.location?.pathname || '';
  if (pathname.startsWith('/login')) return;

  // Guard against infinite loops if multiple requests 401 simultaneously.
  if (sessionStorage.getItem(AUTH_REDIRECT_FLAG_KEY) === '1') return;
  sessionStorage.setItem(AUTH_REDIRECT_FLAG_KEY, '1');

  // Replace so back button doesn't bounce into protected routes.
  window.location.replace('/login');
}

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    if (status === 401 || status === 403) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      redirectToLoginOnce();
    }
    return Promise.reject(error);
  }
);
