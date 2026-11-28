function resolveApiBaseUrl(raw) {
  const fallback = 'http://localhost:5000/api';
  const value = (raw || fallback).trim().replace(/\/+$/, '');
  return value.endsWith('/api') ? value : `${value}/api`;
}

export const env = {
  apiUrl: resolveApiBaseUrl(import.meta.env.VITE_API_URL),
};
