import apiClient from './api';

const API_BASE_URL = '/employees';

/**
 * Employee Service
 * Handles all employee-related API calls
 */
const employeeService = {
    /**
     * Get all employees with pagination
     */
    getAllEmployees: async (page = 0, size = 10, sortBy = 'firstName', sortDirection = 'ASC') => {
        const response = await apiClient.get(API_BASE_URL, {
            params: { page, size, sortBy, sortDirection }
        });
        return response.data;
    },

    /**
     * Get employee by ID
     */
    getEmployeeById: async (id) => {
        const response = await apiClient.get(`${API_BASE_URL}/${id}`);
        return response.data;
    },

    /**
     * Create new employee
     */
    createEmployee: async (employeeData) => {
        const response = await apiClient.post(API_BASE_URL, employeeData);
        return response.data;
    },

    /**
     * Update employee
     */
    updateEmployee: async (id, employeeData) => {
        const response = await apiClient.put(`${API_BASE_URL}/${id}`, employeeData);
        return response.data;
    },

    /**
     * Delete employee
     */
    deleteEmployee: async (id) => {
        await apiClient.delete(`${API_BASE_URL}/${id}`);
    },

    /**
     * Search employees
     */
    searchEmployees: async (query, page = 0, size = 10) => {
        const response = await apiClient.get(`${API_BASE_URL}/search`, {
            params: { query, page, size }
        });
        return response.data;
    },

    /**
     * Get employees by status
     */
    getEmployeesByStatus: async (status) => {
        const response = await apiClient.get(`${API_BASE_URL}/status/${status}`);
        return response.data;
    },

    /**
     * Get employees by department
     */
    getEmployeesByDepartment: async (department) => {
        const response = await apiClient.get(`${API_BASE_URL}/department/${department}`);
        return response.data;
    },

    /**
     * Get employee statistics
     */
    getEmployeeStats: async () => {
        const response = await apiClient.get(`${API_BASE_URL}/stats`);
        return response.data;
    },

    /**
     * Get employees by position
     */
    getEmployeesByPosition: async (position) => {
        const response = await apiClient.get(`${API_BASE_URL}/position/${position}`);
        return response.data;
    },

    /**
     * Get employees by status (e.g. ONBOARDING, ACTIVE, INACTIVE)
     */
    getEmployeesByStatus: async (status) => {
        const response = await apiClient.get(`${API_BASE_URL}/status/${status}`);
        return response.data;
    },

    /* ─── REQUESTS ─── */

    // Get OT requests
    getOvertimeRequests: async () => {
        const response = await apiClient.get('/employee/requests/overtime');
        return response.data;
    },

    // Create OT request
    createOvertimeRequest: async (data) => {
        const response = await apiClient.post('/employee/requests/overtime', data);
        return response.data;
    },

    // Update OT status
    updateOvertimeStatus: async (id, status) => {
        const response = await apiClient.put(`/employee/requests/overtime/${id}/status`, null, {
            params: { status }
        });
        return response.data;
    },

    // Get Leave requests
    getLeaveRequests: async () => {
        const response = await apiClient.get('/employee/requests/leave');
        return response.data;
    },

    // Create Leave request
    createLeaveRequest: async (data) => {
        const response = await apiClient.post('/employee/requests/leave', data);
        return response.data;
    },

    // Update Leave status
    updateLeaveStatus: async (id, status) => {
        const response = await apiClient.put(`/employee/requests/leave/${id}/status`, null, {
            params: { status }
        });
        return response.data;
    }
};

export default employeeService;
