import apiClient from './api';

const auditLogService = {
    // Get audit logs with pagination
    getAuditLogs: async (page = 0, size = 20) => {
        try {
            const response = await apiClient.get('/audit-logs', {
                params: { page, size }
            });
            return response.data;
        } catch (error) {
            console.error('Failed to fetch audit logs:', error);
            return { content: [], totalElements: 0 };
        }
    },

    // Get tenant audit logs (for super admin)
    getTenantAuditLogs: async (page = 0, size = 20) => {
        try {
            const response = await apiClient.get('/platform/audit-logs', {
                params: { page, size }
            });
            return response.data;
        } catch (error) {
            console.error('Failed to fetch tenant audit logs:', error);
            return [];
        }
    },

    // Export audit logs
    exportAuditLogs: async (format = 'csv') => {
        const response = await apiClient.get('/audit-logs/export', {
            params: { format },
            responseType: 'blob'
        });
        return response.data;
    }
};

export default auditLogService;
