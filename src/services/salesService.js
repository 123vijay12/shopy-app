import api from './api';

export const salesService = {
  createSale: (data) => api.post('/sales', data).then((r) => r.data),
  getAllSales: () => api.get('/sales').then((r) => r.data),
  getSaleById: (id) => api.get(`/sales/${id}`).then((r) => r.data),
};
