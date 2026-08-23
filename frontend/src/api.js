// Cliente ligero de la API basado en fetch.
const BASE = '/api';

function authHeaders() {
  const token = localStorage.getItem('genial_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request(path, { method = 'GET', body, auth = false } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(auth ? authHeaders() : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Error ${res.status}`);
  }
  return data;
}

export const api = {
  // Público
  getCategories: () => request('/categories'),
  getCategoriesFlat: () => request('/categories/flat'),
  getCategory: (slug) => request(`/categories/${encodeURIComponent(slug)}`),
  getProducts: (params = {}) => {
    const q = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== null)
    ).toString();
    return request(`/products${q ? `?${q}` : ''}`);
  },
  getProduct: (slug) => request(`/products/${encodeURIComponent(slug)}`),
  getPage: (slug) => request(`/pages/${slug}`),
  getSettings: (name) => request(`/settings/${name}`),
  updateSettings: (name, body) => request(`/settings/${name}`, { method: 'PUT', body, auth: true }),
  sendContact: (body) => request('/contact', { method: 'POST', body }),

  // Auth
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password } }),
  me: () => request('/auth/me', { auth: true }),

  // Admin
  createProduct: (body) => request('/products', { method: 'POST', body, auth: true }),
  updateProduct: (id, body) => request(`/products/${id}`, { method: 'PUT', body, auth: true }),
  deleteProduct: (id) => request(`/products/${id}`, { method: 'DELETE', auth: true }),
  createCategory: (body) => request('/categories', { method: 'POST', body, auth: true }),
  updateCategory: (id, body) => request(`/categories/${id}`, { method: 'PUT', body, auth: true }),
  deleteCategory: (id) => request(`/categories/${id}`, { method: 'DELETE', auth: true }),
  uploadImages: async (fileList) => {
    const form = new FormData();
    Array.from(fileList).forEach((f) => form.append('files', f));
    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: { ...(localStorage.getItem('genial_token') ? { Authorization: `Bearer ${localStorage.getItem('genial_token')}` } : {}) },
      body: form,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Error al subir la imagen');
    return data.urls;
  },
  getEmailConfig: () => request('/email/config', { auth: true }),
  updateEmailConfig: (body) => request('/email/config', { method: 'PUT', body, auth: true }),
  sendTestEmail: (body) => request('/email/test', { method: 'POST', body, auth: true }),
  getMessages: () => request('/contact', { auth: true }),
  markMessageRead: (id) => request(`/contact/${id}/read`, { method: 'PUT', auth: true }),
  deleteMessage: (id) => request(`/contact/${id}`, { method: 'DELETE', auth: true }),
};

export function formatPrice(value) {
  if (value == null) return 'Consultar';
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
  }).format(value);
}
