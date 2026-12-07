const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = {};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text };
  }

  if (!response.ok) {
    const error = new Error(data?.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return data;
}

export const publicApi = {
  getProducts: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.category) qs.set('category', params.category);
    if (params.featured) qs.set('featured', 'true');
    if (params.search) qs.set('search', params.search);
    const query = qs.toString();
    return request(`/api/products${query ? `?${query}` : ''}`);
  },
  getProductById: (id) => request(`/api/products/${id}`),
  getCategories: () => request('/api/categories'),
  placeOrder: (payload) => request('/api/orders', { method: 'POST', body: payload }),
  sendContactMessage: (payload) =>
    request('/api/contact', { method: 'POST', body: payload }),
};

export const adminApi = {
  getProfile: (token) => request('/api/admin/me', { token }),
  getDashboard: (token) => request('/api/admin/dashboard', { token }),

  getProducts: (token) => request('/api/admin/products', { token }),
  createProduct: (token, payload) =>
    request('/api/admin/products', { method: 'POST', body: payload, token }),
  updateProduct: (token, id, payload) =>
    request(`/api/admin/products/${id}`, { method: 'PUT', body: payload, token }),
  deleteProduct: (token, id) =>
    request(`/api/admin/products/${id}`, { method: 'DELETE', token }),

  getCategories: (token) => request('/api/admin/categories', { token }),
  createCategory: (token, payload) =>
    request('/api/admin/categories', { method: 'POST', body: payload, token }),
  updateCategory: (token, id, payload) =>
    request(`/api/admin/categories/${id}`, { method: 'PUT', body: payload, token }),
  deleteCategory: (token, id) =>
    request(`/api/admin/categories/${id}`, { method: 'DELETE', token }),

  getOrders: (token, params = {}) => {
    const qs = new URLSearchParams();
    if (params.source) qs.set('source', params.source);
    if (params.status) qs.set('status', params.status);
    const query = qs.toString();
    return request(`/api/admin/orders${query ? `?${query}` : ''}`, { token });
  },
  getOrderById: (token, id) => request(`/api/admin/orders/${id}`, { token }),
  updateOrderStatus: (token, id, payload) =>
    request(`/api/admin/orders/${id}/status`, { method: 'PATCH', body: payload, token }),

  createPosSale: (token, payload) =>
    request('/api/admin/pos/checkout', { method: 'POST', body: payload, token }),
  getSales: (token) => request('/api/admin/sales', { token }),
  getMessages: (token) => request('/api/admin/messages', { token }),
};
