import apiClient from './api';

const invoiceService = {
    getAllInvoices: async () => {
        const response = await apiClient.get('/invoices');
        return response.data;
    },

    createFromBilling: async (billingId) => {
        const response = await apiClient.post(`/invoices/from-billing/${billingId}`);
        return response.data;
    },

    recordPayment: async (invoiceId, amount) => {
        const response = await apiClient.put(`/invoices/${invoiceId}/payment`, null, {
            params: { amount }
        });
        return response.data;
    }
};

export default invoiceService;
