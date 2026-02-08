const API_BASE = '/api';

function getHeaders() {
  const token = localStorage.getItem('coinvault_token');
  const headers = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

async function request(endpoint, options = {}) {
  const { body, method = 'GET', isFormData = false } = options;
  const headers = getHeaders();

  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  const config = {
    method,
    headers,
  };

  if (body) {
    config.body = isFormData ? body : JSON.stringify(body);
  }

  const response = await fetch(`${API_BASE}${endpoint}`, config);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Error en la solicitud');
  }

  return data;
}

// Auth
export const authAPI = {
  register: (username, password) =>
    request('/auth/register', { method: 'POST', body: { username, password } }),
  login: (username, password) =>
    request('/auth/login', { method: 'POST', body: { username, password } }),
  me: () => request('/auth/me'),
};

// Collection
export const collectionAPI = {
  list: (filters = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, val]) => {
      if (val) params.append(key, val);
    });
    const query = params.toString();
    return request(`/collection${query ? `?${query}` : ''}`);
  },
  get: (id) => request(`/collection/${id}`),
  create: (formData) =>
    request('/collection', { method: 'POST', body: formData, isFormData: true }),
  update: (id, formData) =>
    request(`/collection/${id}`, { method: 'PUT', body: formData, isFormData: true }),
  delete: (id) => request(`/collection/${id}`, { method: 'DELETE' }),
};

// AI
export const aiAPI = {
  analyze: (formData) =>
    request('/ai/analyze', { method: 'POST', body: formData, isFormData: true }),
  generateHistory: (itemData) =>
    request('/ai/history', { method: 'POST', body: itemData }),
};

// Stats
export const statsAPI = {
  get: () => request('/stats'),
};
