import apiClient from './api';

const organizationService = {
    // Get all organizations
    getAllOrganizations: async () => {
        const response = await apiClient.get('/organizations');
        return response.data;
    },

    // Get organization by ID
    getOrganizationById: async (id) => {
        const response = await apiClient.get(`/organizations/${id}`);
        return response.data;
    },

    // Create organization
    createOrganization: async (data) => {
        const response = await apiClient.post('/organizations', data);
        return response.data;
    },

    // Update organization
    updateOrganization: async (id, data) => {
        const response = await apiClient.put(`/organizations/${id}`, data);
        return response.data;
    },

    // Delete organization
    deleteOrganization: async (id) => {
        await apiClient.delete(`/organizations/${id}`);
    }
};

export default organizationService;