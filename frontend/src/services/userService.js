import apiClient from './api';

const userService = {
    // Get all users
    getAllUsers: async () => {
        const response = await apiClient.get('/admin/users');
        return response.data;
    },

    // Update user status
    updateUserStatus: async (id, status) => {
        const response = await apiClient.put(`/admin/users/${id}/status`, { status });
        return response.data;
    },

    // Get admin stats
    getAdminStats: async () => {
        const response = await apiClient.get('/admin/stats');
        return response.data;
    }
};

export default userService;