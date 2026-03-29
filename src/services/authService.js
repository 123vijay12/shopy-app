import api from './api';

export const authService = {
  login: (email, password) =>
    api.post('/auth/login', { email, password }).then((r) => r.data),

  updatePassword: (email, newPassword) =>
    api
      .post('/auth/update-password', null, { params: { email, newPassword } })
      .then((r) => r.data),
};
