import apiClient from './api';

const reportService = {
    // ═══ Summary Reports (match backend ReportController) ═══

    getProjectPerformance: async () => {
        const response = await apiClient.get('/reports/summary/project');
        return response.data;
    },

    getFinancialSummary: async () => {
        const response = await apiClient.get('/reports/summary/financial');
        return response.data;
    },

    // ═══ Detailed Reports ═══

    getAttendanceReport: async (params = {}) => {
        const response = await apiClient.get('/reports/attendance', { params });
        return response.data;
    },

    getOTReport: async (params = {}) => {
        const response = await apiClient.get('/reports/ot-summary', { params });
        return response.data;
    },

    getLabourCostReport: async (params = {}) => {
        const response = await apiClient.get('/reports/labour-cost', { params });
        return response.data;
    },

    getBillingSummary: async (params = {}) => {
        const response = await apiClient.get('/reports/billing-summary', { params });
        return response.data;
    },

    getInvoiceAging: async () => {
        const response = await apiClient.get('/reports/invoice-aging');
        return response.data;
    },

    getHeadcountReport: async () => {
        const response = await apiClient.get('/reports/headcount');
        return response.data;
    },

    getDocExpiryReport: async () => {
        const response = await apiClient.get('/reports/document-expiry');
        return response.data;
    },

    getProfitabilityTrend: async (params = {}) => {
        const response = await apiClient.get('/reports/profitability-trend', { params });
        return response.data;
    },

    // ═══ Admin Stats (match AdminController) ═══

    getAdminStats: async () => {
        const response = await apiClient.get('/admin/stats');
        return response.data;
    },

    getAllUsers: async () => {
        const response = await apiClient.get('/admin/users');
        return response.data;
    },

    // ═══ Export (client-side generation for now) ═══

    exportReport: async (type, params = {}) => {
        // Use profitability-trend as the data source for exports
        const response = await apiClient.get('/reports/profitability-trend', {
            params,
            responseType: 'blob'
        });
        return response.data;
    },
};

export default reportService;
