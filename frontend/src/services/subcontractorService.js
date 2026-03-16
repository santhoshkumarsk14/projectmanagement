import apiClient from './api';

const subcontractorService = {
    // Get all subcontractors
    getAllSubcontractors: async () => {
        const response = await apiClient.get('/subcontractors');
        return response.data;
    },

    // Get subcontractor by ID
    getSubcontractorById: async (id) => {
        const response = await apiClient.get(`/subcontractors/${id}`);
        return response.data;
    },

    // Create subcontractor
    createSubcontractor: async (data) => {
        const response = await apiClient.post('/subcontractors', data);
        return response.data;
    },

    // Update subcontractor
    updateSubcontractor: async (id, data) => {
        const response = await apiClient.put(`/subcontractors/${id}`, data);
        return response.data;
    },

    // Delete subcontractor
    deleteSubcontractor: async (id) => {
        await apiClient.delete(`/subcontractors/${id}`);
    }
};

export default subcontractorService;
