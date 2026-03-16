import apiClient from './api';

const payrollService = {
    // Get all payroll records
    getAllPayrolls: async () => {
        const response = await apiClient.get('/payroll');
        return response.data;
    },

    // Get payrolls by employee
    getPayrollsByEmployee: async (employeeId) => {
        const response = await apiClient.get(`/payroll/employee/${employeeId}`);
        return response.data;
    },

    // Get payrolls by period
    getPayrollsByPeriod: async (period) => {
        const response = await apiClient.get('/payroll/period', {
            params: { period }
        });
        return response.data;
    },

    // Generate payroll
    generatePayroll: async (employeeId, period) => {
        const response = await apiClient.post(`/payroll/generate/${employeeId}`, null, {
            params: { period }
        });
        return response.data;
    },

    // Update payroll status
    updatePayrollStatus: async (id, status) => {
        const response = await apiClient.put(`/payroll/${id}/status`, null, {
            params: { status }
        });
        return response.data;
    }
};

export default payrollService;
