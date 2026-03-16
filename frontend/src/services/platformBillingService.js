import apiClient from './api';

const BASE = '/platform/billing';

// ── Statistics ──
const getBillingStats = async () => {
    const response = await apiClient.get(`${BASE}/stats`);
    return response.data;
};

// ── Invoice Listing ──
const getInvoices = async (params = {}) => {
    const query = new URLSearchParams();
    if (params.status) query.append('status', params.status);
    if (params.type) query.append('type', params.type);
    if (params.orgId) query.append('orgId', params.orgId);
    query.append('page', params.page ?? 0);
    query.append('size', params.size ?? 10);
    const response = await apiClient.get(`${BASE}/invoices?${query.toString()}`);
    return response.data;
};

const getInvoiceDetail = async (id) => {
    const response = await apiClient.get(`${BASE}/invoices/${id}`);
    return response.data;
};

const getInvoiceByNumber = async (invoiceNumber) => {
    const response = await apiClient.get(`${BASE}/invoices/by-number/${invoiceNumber}`);
    return response.data;
};

const getOrgInvoices = async (orgId) => {
    const response = await apiClient.get(`${BASE}/invoices/org/${orgId}`);
    return response.data;
};

// ── Invoice Generation ──
const generateInvoice = async (data) => {
    const response = await apiClient.post(`${BASE}/invoices/generate`, data);
    return response.data;
};

const createManualInvoice = async (data) => {
    const response = await apiClient.post(`${BASE}/invoices/manual`, data);
    return response.data;
};

// ── Payment ──
const recordPayment = async (invoiceId, data) => {
    const response = await apiClient.post(`${BASE}/invoices/${invoiceId}/payments`, data);
    return response.data;
};

// ── Status / Actions ──
const updateInvoiceStatus = async (invoiceId, data) => {
    const response = await apiClient.put(`${BASE}/invoices/${invoiceId}/status`, data);
    return response.data;
};

const sendInvoice = async (invoiceId) => {
    const response = await apiClient.post(`${BASE}/invoices/${invoiceId}/send`);
    return response.data;
};

const markOverdue = async () => {
    const response = await apiClient.post(`${BASE}/mark-overdue`);
    return response.data;
};

// ── Revenue Trend ──
const getRevenueTrend = async (months = 6) => {
    const response = await apiClient.get(`${BASE}/revenue-trend?months=${months}`);
    return response.data;
};

const platformBillingService = {
    getBillingStats,
    getInvoices,
    getInvoiceDetail,
    getInvoiceByNumber,
    getOrgInvoices,
    generateInvoice,
    createManualInvoice,
    recordPayment,
    updateInvoiceStatus,
    sendInvoice,
    markOverdue,
    getRevenueTrend,
};

export default platformBillingService;
