import apiClient from './api';

const siteService = {
    // ==================== Site Tasks ====================
    getAllSiteTasks: async () => {
        const response = await apiClient.get('/site/tasks');
        return response.data;
    },

    getSiteTaskById: async (id) => {
        const response = await apiClient.get(`/site/tasks/${id}`);
        return response.data;
    },

    getTasksByProject: async (projectId) => {
        const response = await apiClient.get(`/site/tasks/project/${projectId}`);
        return response.data;
    },

    getTasksByDate: async (date) => {
        const response = await apiClient.get(`/site-tasks/date/${date}`);
        return response.data;
    },

    getTasksByDateWithFilters: async (date, projectId, status, assignedTeam) => {
        const params = {};
        if (projectId) params.projectId = projectId;
        if (status) params.status = status;
        if (assignedTeam) params.assignedTeam = assignedTeam;
        const response = await apiClient.get(`/site-tasks/date/${date}/filter`, { params });
        return response.data;
    },

    createTask: async (taskData) => {
        const response = await apiClient.post('/site/tasks', taskData);
        return response.data;
    },

    updateTask: async (id, taskData) => {
        const response = await apiClient.put(`/site/tasks/${id}`, taskData);
        return response.data;
    },

    updateTaskStatus: async (id, status) => {
        const response = await apiClient.put(`/site/tasks/${id}/status`, null, { params: { status } });
        return response.data;
    },

    deleteTask: async (id) => {
        await apiClient.delete(`/site/tasks/${id}`);
    },

    // ==================== Daily Logs ====================
    getAllDailyLogs: async () => {
        const response = await apiClient.get('/site/logs');
        return response.data;
    },

    getDailyLogById: async (id) => {
        const response = await apiClient.get(`/site/logs/${id}`);
        return response.data;
    },

    getDailyLogsByProject: async (projectId) => {
        const response = await apiClient.get(`/site/logs/project/${projectId}`);
        return response.data;
    },

    getDailyLogsByDate: async (date) => {
        const response = await apiClient.get(`/site/logs/date/${date}`);
        return response.data;
    },

    getDailyLogsByDateRange: async (startDate, endDate) => {
        const response = await apiClient.get('/site/logs/date-range', { params: { startDate, endDate } });
        return response.data;
    },

    createDailyLog: async (logData) => {
        const response = await apiClient.post('/site/logs', logData);
        return response.data;
    },

    updateDailyLog: async (id, logData) => {
        const response = await apiClient.put(`/site/logs/${id}`, logData);
        return response.data;
    },

    deleteDailyLog: async (id) => {
        await apiClient.delete(`/site/logs/${id}`);
    },

    // ==================== Weather ====================
    getSiteWeather: async (siteId) => {
        const response = await apiClient.get(`/site/sites/${siteId}/weather`);
        return response.data;
    },

    // ==================== Logs Summary ====================
    getLogsSummary: async (siteId, date) => {
        const response = await apiClient.get(`/site/sites/${siteId}/logs/summary`, { params: { date } });
        return response.data;
    },
};

export default siteService;
