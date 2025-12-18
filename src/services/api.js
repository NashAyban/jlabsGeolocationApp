//src/services/api.js
import axios from 'axios';

const API_BASE_URL = 'https://ubiquitous-winner-wrqp66gqj6wgfjgg-8000.app.github.dev/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

//add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const login = async (email, password) => {
  const response = await api.post('/login', { email, password });
  return response.data;
};

export const logout = async () => {
  const response = await api.post('/logout');
  return response.data;
};

export const getUser = async () => {
  const response = await api.get('/user');
  return response.data;
};

export const getGeoInfo = async (ip = '') => {
  const url = ip ? `https://ipinfo.io/${ip}/geo` : 'https://ipinfo.io/geo';
  const response = await axios.get(url);
  return response.data;
};

export default api;