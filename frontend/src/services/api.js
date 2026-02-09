import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Customers API
export const customersAPI = {
  getAll: () => api.get('/customers'),
  getById: (id) => api.get(`/customers/${id}`),
  create: (data) => api.post('/customers', data),
  update: (id, data) => api.put(`/customers/${id}`, data),
  delete: (id) => api.delete(`/customers/${id}`),
};

// Items API
export const itemsAPI = {
  getAll: () => api.get('/items'),
  getById: (id) => api.get(`/items/${id}`),
  create: (data) => api.post('/items', data),
  update: (id, data) => api.put(`/items/${id}`, data),
  delete: (id) => api.delete(`/items/${id}`),
};

// Invoices API
export const invoicesAPI = {
  getAll: () => axios.get(`${API_BASE_URL}/invoices`),
  getById: (invoiceId) => axios.get(`${API_BASE_URL}/invoices/${invoiceId}`),
  getByCustomerId: (customerId) => axios.get(`${API_BASE_URL}/invoices/customer/${customerId}`),
  search: (query) => axios.get(`${API_BASE_URL}/invoices/search/${query}`),
  create: (data) => axios.post(`${API_BASE_URL}/invoices`, data), // No invoice_id needed
  update: (id, data) => axios.put(`${API_BASE_URL}/invoices/${id}`, data),
  delete: (id) => axios.delete(`${API_BASE_URL}/invoices/${id}`),
};

export default api;
