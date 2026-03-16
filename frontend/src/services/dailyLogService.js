import api from './api';

const dailyLogService = {
    // Create daily log (SITE_SUPERVISOR)
    createDailyLog: async (logData) => {
        const response = await api.post('/daily-logs', logData);
        return response.data;
    },

    // Update daily log (SITE_SUPERVISOR)
    updateDailyLog: async (logId, logData) => {
        const response = await api.put(`/daily-logs/${logId}`, logData);
        return response.data;
    },

    // Get daily log by ID
    getDailyLog: async (logId) => {
        const response = await api.get(`/daily-logs/${logId}`);
        return response.data;
    },

    // Get daily logs by project (ADMIN, PROJECT_MANAGER, SITE_SUPERVISOR)
    getDailyLogsByProject: async (projectId) => {
        const response = await api.get(`/daily-logs/project/${projectId}`);
        return response.data;
    },

    // Get my daily logs (SITE_SUPERVISOR)
    getMyDailyLogs: async () => {
        const response = await api.get('/daily-logs/my-logs');
        return response.data;
    },

    // Delete daily log (SITE_SUPERVISOR)
    deleteDailyLog: async (logId) => {
        await api.delete(`/daily-logs/${logId}`);
    },
};

export default dailyLogService;
