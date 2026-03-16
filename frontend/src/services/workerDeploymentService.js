import apiClient from './api';

const workerDeploymentService = {
    getWorkerDeployments: async (workerId) => {
        const response = await apiClient.get(`/worker-deployments/worker/${workerId}`);
        return response.data;
    },

    getProjectDeployments: async (projectId) => {
        const response = await apiClient.get(`/worker-deployments/project/${projectId}`);
        return response.data;
    },

    deployWorker: async (deploymentData) => {
        const response = await apiClient.post('/worker-deployments', deploymentData);
        return response.data;
    },

    updateDeployment: async (id, deploymentData) => {
        const response = await apiClient.put(`/worker-deployments/${id}`, deploymentData);
        return response.data;
    }
};

export default workerDeploymentService;
