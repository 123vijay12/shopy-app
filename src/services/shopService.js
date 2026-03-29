import api from './api';

export const shopService = {
  createShop: (data) => api.post('/shops', data).then((r) => r.data),
  getAllShops: () => api.get('/shops').then((r) => r.data),
  getShopById: (id) => api.get(`/shops/${id}`).then((r) => r.data),
  updateShop: (id, data) => api.put(`/shops/${id}`, data).then((r) => r.data),
  deleteShop: (id) => api.delete(`/shops/${id}`).then((r) => r.data),
};
