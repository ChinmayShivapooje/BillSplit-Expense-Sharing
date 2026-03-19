import api from './api';

const balanceService = {
  getUserBalance: async () => {
    const response = await api.get('/balance/user');
    return response.data;
  },

  getGroupBalance: async (groupId) => {
    const response = await api.get(`/balance/group/${groupId}`);
    return response.data;
  },

  settleUp: async (settlementData) => {
    const response = await api.post('/settlements', settlementData);
    return response.data;
  },
};

export default balanceService;