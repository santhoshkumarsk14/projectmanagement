import apiClient from './api';

const budgetService = {
    // Get budgets by project
    getBudgetsByProject: async (projectId) => {
        const response = await apiClient.get(`/budgets/project/${projectId}`);
        return response.data;
    },

    // Get budget by ID
    getBudgetById: async (id) => {
        const response = await apiClient.get(`/budgets/${id}`);
        return response.data;
    },

    // Create budget
    createBudget: async (budgetData) => {
        const response = await apiClient.post('/budgets', budgetData);
        return response.data;
    },

    // Update budget
    updateBudget: async (id, budgetData) => {
        const response = await apiClient.put(`/budgets/${id}`, budgetData);
        return response.data;
    },

    // Delete budget
    deleteBudget: async (id) => {
        await apiClient.delete(`/budgets/${id}`);
    },
};

export default budgetService;
