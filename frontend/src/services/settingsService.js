import api from './api';

const settingsService = {
    // Organization Settings
    // ... kept as is or mocked if endpoints don't exist
    getOrganizationSettings: async () => {
        try {
            const response = await api.get('/settings/organization');
            return response.data;
        } catch (e) {
            return {}; // Fallback
        }
    },

    updateOrganizationSettings: async (data) => {
        const response = await api.put('/settings/organization', data);
        return response.data;
    },

    getTaxSettings: async () => {
        try {
            const response = await api.get('/settings/tax');
            return response.data;
        } catch (e) {
            return {};
        }
    },

    updateTaxSettings: async (data) => {
        const response = await api.put('/settings/tax', data);
        return response.data;
    },

    inviteUser: async (email, roleIds) => {
        const response = await api.post('/admin/users', {
            email,
            firstName: 'Invited',
            lastName: 'User',
            password: 'temporaryPassword123!',
            roleIds
        });
        return response.data;
    },

    // Notification Settings - UPDATED to use new endpoint
    getNotificationSettings: async () => {
        const response = await api.get('/notification-preferences');
        return response.data;
    },

    updateNotificationSettings: async (data) => {
        const response = await api.put('/notification-preferences', data);
        return response.data;
    },

    configureEinvoicing: async (provider) => {
        const response = await api.post('/settings/einvoicing/configure', { provider });
        return response.data;
    },
};

export default settingsService;
