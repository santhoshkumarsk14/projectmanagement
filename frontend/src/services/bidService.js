import apiClient from './api';

const bidService = {
    // Get all bids
    getAllBids: async () => {
        const response = await apiClient.get('/bids');
        return response.data;
    },

    // Get bid by ID
    getBidById: async (id) => {
        const response = await apiClient.get(`/bids/${id}`);
        return response.data;
    },

    // Get bids by project
    getBidsByProject: async (projectId) => {
        const response = await apiClient.get(`/bids/project/${projectId}`);
        return response.data;
    },

    // Get bids by subcontractor
    getBidsBySubcontractor: async (subcontractorId) => {
        const response = await apiClient.get(`/bids/subcontractor/${subcontractorId}`);
        return response.data;
    },

    // Create bid
    createBid: async (bidData) => {
        const response = await apiClient.post('/bids', bidData);
        return response.data;
    },

    // Update bid
    updateBid: async (id, bidData) => {
        const response = await apiClient.put(`/bids/${id}`, bidData);
        return response.data;
    },

    // Update bid status
    updateBidStatus: async (id, status) => {
        const response = await apiClient.put(`/bids/${id}/status`, null, {
            params: { status }
        });
        return response.data;
    },

    // Accept bid
    acceptBid: async (id) => {
        const response = await apiClient.post(`/bids/${id}/accept`);
        return response.data;
    },

    // Reject bid
    rejectBid: async (id) => {
        const response = await apiClient.post(`/bids/${id}/reject`);
        return response.data;
    },

    // Delete bid
    deleteBid: async (id) => {
        await apiClient.delete(`/bids/${id}`);
    }
};

export default bidService;