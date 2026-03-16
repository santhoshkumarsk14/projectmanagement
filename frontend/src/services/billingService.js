import apiClient from './api';

const billingService = {
    generateBilling: async (billingRequest) => {
        const response = await apiClient.post('/billing/generate', billingRequest);
        return response.data;
    },

    getProjectBillings: async (projectId) => {
        const response = await apiClient.get(`/billing/project/${projectId}`);
        return response.data;
    },

    getProfitability: async (projectId) => {
        const response = await apiClient.get(`/billing/profitability/${projectId}`);
        return response.data;
    },

    // Allowances
    getAllowances: async () => {
        const response = await apiClient.get('/allowances');
        return response.data;
    },

    createAllowance: async (allowanceData) => {
        const response = await apiClient.post('/allowances', allowanceData);
        return response.data;
    }
};

export default billingService;
