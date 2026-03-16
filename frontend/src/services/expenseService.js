import apiClient from './api';

const API_BASE_URL = '/expenses';

const expenseService = {
    // Get all expenses
    getAllExpenses: async () => {
        const response = await apiClient.get(API_BASE_URL);
        return response.data;
    },

    // Get expense by ID
    getExpenseById: async (id) => {
        const response = await apiClient.get(`${API_BASE_URL}/${id}`);
        return response.data;
    },

    // Get expenses by budget
    getExpensesByBudget: async (budgetId) => {
        const response = await apiClient.get(`${API_BASE_URL}/budget/${budgetId}`);
        return response.data;
    },

    // Get expenses by project
    getExpensesByProject: async (projectId) => {
        const response = await apiClient.get(`${API_BASE_URL}/project/${projectId}`);
        return response.data;
    },

    // Create expense
    createExpense: async (expenseData) => {
        const response = await apiClient.post(API_BASE_URL, expenseData);
        return response.data;
    },

    // Update expense
    updateExpense: async (id, expenseData) => {
        const response = await apiClient.put(`${API_BASE_URL}/${id}`, expenseData);
        return response.data;
    },

    // Delete expense
    deleteExpense: async (id) => {
        await apiClient.delete(`${API_BASE_URL}/${id}`);
    }
};

export default expenseService;