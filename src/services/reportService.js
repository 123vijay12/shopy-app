import api from './api';

export const reportService = {
  getDailySales: () => api.get('/reports/daily-sales').then((r) => r.data),
  getMonthlySales: () => api.get('/reports/monthly-sales').then((r) => r.data),
  getTopSellingItems: () => api.get('/reports/top-selling-items').then((r) => r.data),
};
