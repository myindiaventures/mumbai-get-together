import axios from 'axios';

const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

export const api = axios.create({
  baseURL: configuredBaseUrl.replace(/\/+$/, ''),
  headers: { Accept: 'application/json' },
  timeout: 15000,
});
