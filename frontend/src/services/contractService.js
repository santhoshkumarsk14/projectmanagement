import api from './api';

const contractService = {
    getAllContracts: async () => {
        const response = await api.get('/contracts');
        return response.data;
    },

    getContractsByClient: async (clientId) => {
        const response = await api.get(`/contracts/client/${clientId}`);
        return response.data;
    },

    getContractById: async (id) => {
        const response = await api.get(`/contracts/${id}`);
        return response.data;
    },

    createContract: async (contractData) => {
        const response = await api.post('/contracts', contractData);
        return response.data;
    },

    updateContract: async (id, contractData) => {
        const response = await api.put(`/contracts/${id}`, contractData);
        return response.data;
    },

    deleteContract: async (id) => {
        const response = await api.delete(`/contracts/${id}`);
        return response.data;
    }
};

export default contractService;
