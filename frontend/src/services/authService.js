import api from './api';

const authService = {
  async login(username, password) {
    const { data } = await api.post('/auth/login', { username, password });
    return data;
  },

  async register(username, password, role = 'ROLE_TEACHER') {
    const { data } = await api.post('/auth/register', { username, password, role });
    return data;
  },

  async getCurrentUser() {
    const { data } = await api.get('/auth/me');
    return data;
  },
};

export default authService;
