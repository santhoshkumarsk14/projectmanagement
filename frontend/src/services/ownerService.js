import apiClient from './api';

const ownerService = {
    getDashboardStats: async () => {
        const response = await apiClient.get('/dashboard/owner/stats');
        return response.data;
    },

    getBudgetRequests: async () => {
        const response = await apiClient.get('/budget-requests/pending');
        return response.data;
    },

    getAllBudgetRequests: async () => {
        const response = await apiClient.get('/budget-requests');
        return response.data;
    },

    updateBudgetRequestStatus: async (id, status, notes) => {
        const response = await apiClient.put(`/budget-requests/${id}/status`, null, {
            params: { status, notes }
        });
        return response.data;
    }
};

export default ownerService;
