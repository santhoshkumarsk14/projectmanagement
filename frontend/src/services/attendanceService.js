import apiClient from './api';

const attendanceService = {
    getProjectAttendance: async (projectId, startDate, endDate) => {
        const response = await apiClient.get(`/attendance/project/${projectId}`, {
            params: { startDate, endDate }
        });
        return response.data;
    },

    saveAttendance: async (attendanceData) => {
        const response = await apiClient.post('/attendance', attendanceData);
        return response.data;
    },

    approveAttendance: async (id) => {
        const response = await apiClient.put(`/attendance/${id}/approve`);
        return response.data;
    },

    rejectAttendance: async (id, reason) => {
        const response = await apiClient.put(`/attendance/${id}/reject`, { reason });
        return response.data;
    },

    // Holidays
    getHolidays: async () => {
        const response = await apiClient.get('/holidays');
        return response.data;
    },

    createHoliday: async (holidayData) => {
        const response = await apiClient.post('/holidays', holidayData);
        return response.data;
    }
};

export default attendanceService;
