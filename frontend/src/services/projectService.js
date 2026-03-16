import apiClient from './api';

const getHeaders = () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const role = user?.role || null;
    return role ? { 'X-User-Role': role } : {};
};

const projectService = {
    // Get all projects with pagination and filtering
    getAllProjects: async (page = 0, size = 10, sortBy = 'createdAt', sortDir = 'DESC', status = null, search = '') => {
        const params = new URLSearchParams();
        params.append('page', page);
        params.append('size', size);
        params.append('sortBy', sortBy);
        params.append('sortDir', sortDir);
        if (status) params.append('status', status);
        if (search) params.append('search', search);

        const response = await apiClient.get(`/projects?${params.toString()}`, { headers: getHeaders() });
        return response.data;
    },

    // Get all projects without pagination (for dropdowns)
    getAllProjectsList: async () => {
        const response = await apiClient.get('/projects/all', { headers: getHeaders() });
        return response.data;
    },

    // Get projects by status
    getProjectsByStatus: async (status) => {
        const response = await apiClient.get(`/projects/status/${status}`, { headers: getHeaders() });
        return response.data;
    },

    // Get project by ID
    getProjectById: async (id) => {
        const response = await apiClient.get(`/projects/${id}`, { headers: getHeaders() });
        return response.data;
    },

    // Create new project
    createProject: async (projectData) => {
        const response = await apiClient.post('/projects', projectData, { headers: getHeaders() });
        return response.data;
    },

    // Update project
    updateProject: async (id, projectData) => {
        const response = await apiClient.put(`/projects/${id}`, projectData, { headers: getHeaders() });
        return response.data;
    },

    // Delete project
    deleteProject: async (id) => {
        await apiClient.delete(`/projects/${id}`, { headers: getHeaders() });
    },
};

export default projectService;
