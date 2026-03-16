import api from './api';

const companyService = {
    getAllCompanies: async () => {
        const response = await api.get('/companies');
        return response.data;
    },

    getActiveCompanies: async () => {
        const response = await api.get('/companies/active');
        return response.data;
    },

    getCompanyById: async (id) => {
        const response = await api.get(`/companies/${id}`);
        return response.data;
    },

    createCompany: async (data) => {
        const response = await api.post('/companies', data);
        return response.data;
    },

    updateCompany: async (id, data) => {
        const response = await api.put(`/companies/${id}`, data);
        return response.data;
    },

    deleteCompany: async (id) => {
        const response = await api.delete(`/companies/${id}`);
        return response.data;
    },
};

export default companyService;
