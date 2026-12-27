import axios from 'axios';

// The logged-in user (including the token) is kept in localStorage under "user"
export const getUser = () => { try { return JSON.parse(localStorage.getItem('user')); } catch { return null; } };
export const saveUser = (user) => {
  try { if (user) localStorage.setItem('user', JSON.stringify(user)); else localStorage.removeItem('user'); } catch { /* storage blocked */ }
};

// Falls back to the same address as the website when VITE_API_URL is not set
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

api.interceptors.request.use((config) => {
  const token = getUser()?.token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Pages use error.message, so put the server's message there
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!axios.isCancel(error)) error.message = error.response?.data?.message || 'Request failed';
    // An expired token: forget it and ask the user to log in again
    if (error.response?.status === 401 && getUser() && !error.config.url.startsWith('/auth/')) {
      saveUser(null);
      window.location.assign('/login');
    }
    return Promise.reject(error);
  },
);

export default api;
