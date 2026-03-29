import api from './api';

export const userService = {
  createUser: (data) => api.post('/users', data).then((r) => r.data),
  getAllUsers: () => api.get('/users').then((r) => r.data),
  getUserById: (id) => api.get(`/users/${id}`).then((r) => r.data),
  updateUser: (id, data) => api.put(`/users/${id}`, data).then((r) => r.data),
  deleteUser: (id) => api.delete(`/users/${id}`).then((r) => r.data),
};
