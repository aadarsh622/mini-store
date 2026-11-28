import { tokenService } from './token.service.js';
import { env } from '../config/env.js';
import { ApiError, isNetworkError } from '../utils/errors.js';

const API_URL = env.apiUrl;

async function readBody(response) {
  try {
    return await response.json();
  } catch {
    return { message: response.statusText || 'Server error' };
  }
}

function assertOk(response, data, fallback) {
  if (!response.ok) {
    throw new ApiError(data.message || fallback, { status: response.status });
  }
  return data;
}

function normalizeTransportError(error) {
  if (isNetworkError(error)) {
    throw new ApiError(
      'Unable to connect to the API. Check that the backend is running and VITE_API_URL is set.',
      { cause: error }
    );
  }
  throw error;
}

class ApiClient {
  constructor() {
    this.baseURL = API_URL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const token = tokenService.get();
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
      credentials: 'include',
      ...options,
    };

    if (options.body && typeof options.body === 'object') {
      config.body = JSON.stringify(options.body);
    }

    try {
      const response = await fetch(url, config);
      const data = await readBody(response);
      return assertOk(response, data, 'Request failed');
    } catch (error) {
      normalizeTransportError(error);
    }
  }

  get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  }

  post(endpoint, body) {
    return this.request(endpoint, { method: 'POST', body });
  }

  put(endpoint, body) {
    return this.request(endpoint, { method: 'PUT', body });
  }

  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }

  async upload(endpoint, formData) {
    const url = `${this.baseURL}${endpoint}`;
    const token = tokenService.get();

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: 'include',
        body: formData,
      });
      const data = await readBody(response);
      return assertOk(response, data, 'Upload failed');
    } catch (error) {
      normalizeTransportError(error);
    }
  }
}

export function getImageUrl(imagePath) {
  if (!imagePath) return '';
  if (
    imagePath.startsWith('http://') ||
    imagePath.startsWith('https://') ||
    imagePath.startsWith('data:') ||
    imagePath.startsWith('blob:')
  ) {
    return imagePath;
  }
  const serverOrigin = API_URL.replace(/\/api\/?$/, '');
  return `${serverOrigin}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
}

export const api = new ApiClient();
