import api from './api';

const taskService = {
    // Create new task (PROJECT_MANAGER)
    createTask: async (taskData) => {
        const response = await api.post('/tasks', taskData);
        return response.data;
    },

    // Update task (PROJECT_MANAGER)
    updateTask: async (taskId, taskData) => {
        const response = await api.put(`/tasks/${taskId}`, taskData);
        return response.data;
    },

    // Assign task to user (PROJECT_MANAGER, SITE_SUPERVISOR)
    assignTask: async (taskId, assignedToUserId) => {
        const response = await api.put(`/tasks/${taskId}/assign`, { assignedToUserId });
        return response.data;
    },

    // Update task progress (WORKER)
    updateTaskProgress: async (taskId, progressData) => {
        const response = await api.put(`/tasks/${taskId}/progress`, progressData);
        return response.data;
    },

    // Get task by ID
    getTask: async (taskId) => {
        const response = await api.get(`/tasks/${taskId}`);
        return response.data;
    },

    // Get tasks by project (PROJECT_MANAGER, SITE_SUPERVISOR)
    getTasksByProject: async (projectId) => {
        const response = await api.get(`/tasks/project/${projectId}`);
        return response.data;
    },

    // Get my assigned tasks (WORKER, SITE_SUPERVISOR, PROJECT_MANAGER)
    getMyTasks: async () => {
        const response = await api.get('/tasks/my-tasks');
        return response.data;
    },

    // Get tasks by user (PROJECT_MANAGER)
    getTasksByUser: async (userId) => {
        const response = await api.get(`/tasks/user/${userId}`);
        return response.data;
    },

    // Delete task (PROJECT_MANAGER)
    deleteTask: async (taskId) => {
        await api.delete(`/tasks/${taskId}`);
    },
};

export default taskService;
