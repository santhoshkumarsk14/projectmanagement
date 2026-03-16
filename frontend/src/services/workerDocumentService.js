import apiClient from './api';

const workerDocumentService = {
    getWorkerDocuments: async (workerId) => {
        const response = await apiClient.get(`/worker-documents/worker/${workerId}`);
        return response.data;
    },

    uploadDocument: async (docData) => {
        // In a real app, this might be a multi-part form for the file, 
        // but the DTO currently expects a filePath string.
        const response = await apiClient.post('/worker-documents', docData);
        return response.data;
    },

    deleteDocument: async (id) => {
        await apiClient.delete(`/worker-documents/${id}`);
    }
};

export default workerDocumentService;
