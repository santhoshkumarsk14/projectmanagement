import apiClient from './api';

const budgetRequestService = {
    createRequest: async (data) => {
        const response = await apiClient.post('/budget-requests', data);
        return response.data;
    },
};

export default budgetRequestService;
