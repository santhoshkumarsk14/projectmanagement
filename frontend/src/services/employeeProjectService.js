import apiClient from './api';

const employeeProjectService = {
    // Assign employee to project
    assignToProject: async (data) => {
        const response = await apiClient.post('/employee-projects', data);
        return response.data;
    },

    // Update assignment
    updateAssignment: async (id, data) => {
        const response = await apiClient.put(`/employee-projects/${id}`, data);
        return response.data;
    },

    // Get assignment by ID
    getAssignmentById: async (id) => {
        const response = await apiClient.get(`/employee-projects/${id}`);
        return response.data;
    },

    // Get assignments by employee
    getAssignmentsByEmployee: async (employeeId, params = {}) => {
        const response = await apiClient.get(`/employee-projects/employee/${employeeId}`, { params });
        return response.data;
    },

    // Get active assignments by employee
    getActiveAssignmentsByEmployee: async (employeeId) => {
        const response = await apiClient.get(`/employee-projects/employee/${employeeId}/active`);
        return response.data;
    },

    // Get total allocation for employee
    getTotalAllocation: async (employeeId) => {
        const response = await apiClient.get(`/employee-projects/employee/${employeeId}/allocation`);
        return response.data;
    },

    // Get assignments by project
    getAssignmentsByProject: async (projectId, params = {}) => {
        const response = await apiClient.get(`/employee-projects/project/${projectId}`, { params });
        return response.data;
    },

    // Delete assignment
    deleteAssignment: async (id) => {
        const response = await apiClient.delete(`/employee-projects/${id}`);
        return response.data;
    },
};

export default employeeProjectService;
