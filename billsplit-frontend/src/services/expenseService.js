import api from './api';

const expenseService = {
  getGroupExpenses: async (groupId) => {
    const response = await api.get(`/expenses/${groupId}`);
    return response.data;
  },

  addExpense: async (expenseData) => {
    const response = await api.post('/expenses', expenseData);
    return response.data.expense;
  },

  updateExpense: async (expenseId, expenseData) => {
    const response = await api.put(`/expenses/${expenseId}`, expenseData);
    return response.data.expense;
  },

  deleteExpense: async (expenseId) => {
    const response = await api.delete(`/expenses/${expenseId}`);
    return response.data;
  },
};

export default expenseService;