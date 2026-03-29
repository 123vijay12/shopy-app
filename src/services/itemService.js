import api from './api';

export const itemService = {
  createItem: (data) => api.post('/items', data).then((r) => r.data),
  getAllItems: () => api.get('/items').then((r) => r.data),
  getItemById: (id) => api.get(`/items/${id}`).then((r) => r.data),
  getItemsByShop: (shopId) => api.get(`/items/shop/${shopId}`).then((r) => r.data),
  updateItem: (id, data) => api.put(`/items/${id}`, data).then((r) => r.data),
  deleteItem: (id) => api.delete(`/items/${id}`).then((r) => r.data),
};
