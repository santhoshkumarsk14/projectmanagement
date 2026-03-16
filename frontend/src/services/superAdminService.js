import apiClient from './api';

const getInsights = async () => {
    const response = await apiClient.get('/platform/insights');
    return response.data;
};

const getAllCompanies = async () => {
    const response = await apiClient.get('/platform/tenants');
    return response.data;
};

const onboardCompany = async (data) => {
    const response = await apiClient.post('/platform/tenants', data);
    return response.data;
};

const updateCompanyStatus = async (id, isActive) => {
    const response = await apiClient.put(`/platform/tenants/${id}/status?isActive=${isActive}`);
    return response.data;
};

const updateCompanySubscription = async (id, plan) => {
    const response = await apiClient.put(`/platform/tenants/${id}/subscription?plan=${plan}`);
    return response.data;
};

const resendActivation = async (id) => {
    const response = await apiClient.post(`/platform/tenants/${id}/resend-activation`);
    return response.data;
};

const getAuditLogs = async (page = 0, size = 20) => {
    const response = await apiClient.get(`/platform/audit-logs?page=${page}&size=${size}`);
    return response.data;
};

const superAdminService = {
    getInsights,
    getAllCompanies,
    onboardCompany,
    updateCompanyStatus,
    updateCompanySubscription,
    resendActivation,
    getAuditLogs
};

export default superAdminService;
