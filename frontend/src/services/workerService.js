import apiClient from './api';

const workerService = {
    getAllWorkers: async () => {
        const response = await apiClient.get('/workers');
        return response.data;
    },

    getWorkerById: async (id) => {
        const response = await apiClient.get(`/workers/${id}`);
        return response.data;
    },

    createWorker: async (workerData) => {
        const response = await apiClient.post('/workers', workerData);
        return response.data;
    },

    updateWorker: async (id, workerData) => {
        const response = await apiClient.put(`/workers/${id}`, workerData);
        return response.data;
    },

    deleteWorker: async (id) => {
        await apiClient.delete(`/workers/${id}`);
    },

    // Categories
    getCategories: async () => {
        const response = await apiClient.get('/worker-categories');
        return response.data;
    },

    createCategory: async (categoryData) => {
        const response = await apiClient.post('/worker-categories', categoryData);
        return response.data;
    }
};

export default workerService;
