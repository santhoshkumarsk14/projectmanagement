import apiClient from './api';

const inventoryService = {
    // Get all inventory
    getAllInventory: async () => {
        const response = await apiClient.get('/inventory');
        return response.data;
    },

    // Get inventory by project
    getInventoryByProject: async (projectId) => {
        const response = await apiClient.get(`/inventory/project/${projectId}`);
        return response.data;
    },

    // Get low stock items
    getLowStockItems: async () => {
        const response = await apiClient.get('/inventory/low-stock');
        return response.data;
    },

    // Get inventory by ID
    getInventoryById: async (id) => {
        const response = await apiClient.get(`/inventory/${id}`);
        return response.data;
    },

    // Get inventory by QR code
    getInventoryByQrCode: async (qrCode) => {
        const response = await apiClient.get(`/inventory/qr/${qrCode}`);
        return response.data;
    },

    // Create inventory
    createInventory: async (inventoryData) => {
        const response = await apiClient.post('/inventory', inventoryData);
        return response.data;
    },

    // Update inventory
    updateInventory: async (id, inventoryData) => {
        const response = await apiClient.put(`/inventory/${id}`, inventoryData);
        return response.data;
    },

    // Delete inventory
    deleteInventory: async (id) => {
        await apiClient.delete(`/inventory/${id}`);
    },

    /* ─── CLAIMS ─── */

    // Get all claims
    getClaims: async () => {
        const response = await apiClient.get('/inventory/claims');
        return response.data;
    },

    // Get claims by project
    getClaimsByProject: async (projectId) => {
        const response = await apiClient.get(`/inventory/claims/project/${projectId}`);
        return response.data;
    },

    // Create claim
    createClaim: async (claimData) => {
        const response = await apiClient.post('/inventory/claims', claimData);
        return response.data;
    },

    // Update claim status
    updateClaimStatus: async (id, status) => {
        const response = await apiClient.put(`/inventory/claims/${id}/status`, null, {
            params: { status }
        });
        return response.data;
    }
};

export default inventoryService;
