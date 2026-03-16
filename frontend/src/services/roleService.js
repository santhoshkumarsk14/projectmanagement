import apiClient from './api';

const roleService = {
    // Get all roles for the current tenant
    getAllRoles: async () => {
        const response = await apiClient.get('/roles');
        return response.data;
    },

    // Get all available permissions
    getAllPermissions: async () => {
        const response = await apiClient.get('/roles/permissions');
        return response.data;
    },

    // Create a new role
    createRole: async (roleData) => {
        const response = await apiClient.post('/roles', roleData);
        return response.data;
    },

    // Update an existing role
    updateRole: async (id, roleData) => {
        const response = await apiClient.put(`/roles/${id}`, roleData);
        return response.data;
    },

    // Delete a role
    deleteRole: async (id) => {
        await apiClient.delete(`/roles/${id}`);
    }
};

export default roleService;
