import { getSessionToken } from '../utils/session';

const baseUrl = import.meta.env.VITE_API_URL || '/api';

const request = async (path, options = {}) => {
  const sessionToken = getSessionToken();
  const customHeaders = options.headers || {};
  const response = await fetch(`${baseUrl}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(sessionToken && !customHeaders.Authorization
        ? { Authorization: `Bearer ${sessionToken}` }
        : {}),
      ...customHeaders,
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.error || 'Request failed.');
    error.response = { data };
    throw error;
  }

  return data;
};

const api = {
  post: (path, body, options = {}) =>
    request(path, {
      method: 'POST',
      body: JSON.stringify(body),
      ...options,
    }),
  patch: (path, body, options = {}) =>
    request(path, {
      method: 'PATCH',
      body: JSON.stringify(body),
      ...options,
    }),
  get: (path, options = {}) =>
    request(path, {
      method: 'GET',
      ...options,
    }),
};

export default api;
