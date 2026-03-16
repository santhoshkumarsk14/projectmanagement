import apiClient from './api';

// Dashboard Stats
export const getDashboardStats = async () => {
    const response = await apiClient.get('/dashboard/stats');
    return response.data;
};

// Dashboard Activity
export const getRecentActivity = async (limit = 10) => {
    const response = await apiClient.get('/dashboard/activity', { params: { limit } });
    return response.data;
};

// Dashboard Alerts
export const getAlerts = async () => {
    const response = await apiClient.get('/dashboard/alerts');
    return response.data;
};

// Full Dashboard Data
export const getDashboardData = async () => {
    const response = await apiClient.get('/dashboard');
    return response.data;
};

export default {
    getDashboardStats,
    getRecentActivity,
    getAlerts,
    getDashboardData,
};
