import api from './api';

const authService = {
  register: async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      return response.data.user;
    } catch (error) {
      throw error.response?.data?.message || 'Registration failed';
    }
  },

  login: async (credentials) => {
    try {
      const response = await api.post('/auth/login', credentials);
      return response.data.user;
    } catch (error) {
      throw error.response?.data?.message || 'Login failed';
    }
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      throw error.response?.data?.message || 'Logout failed';
    }
  },

  getCurrentUser: async () => {
    try {
      const response = await api.get('/auth/check');
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default authService;