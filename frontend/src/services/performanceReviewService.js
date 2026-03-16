import apiClient from './api';

const performanceReviewService = {
    // Create performance review
    createReview: async (data) => {
        const response = await apiClient.post('/performance-reviews', data);
        return response.data;
    },

    // Update performance review
    updateReview: async (id, data) => {
        const response = await apiClient.put(`/performance-reviews/${id}`, data);
        return response.data;
    },

    // Get review by ID
    getReviewById: async (id) => {
        const response = await apiClient.get(`/performance-reviews/${id}`);
        return response.data;
    },

    // Get reviews by employee
    getReviewsByEmployee: async (employeeId, params = {}) => {
        const response = await apiClient.get(`/performance-reviews/employee/${employeeId}`, { params });
        return response.data;
    },

    // Get average rating for employee
    getAverageRating: async (employeeId) => {
        const response = await apiClient.get(`/performance-reviews/employee/${employeeId}/average-rating`);
        return response.data;
    },

    // Get all reviews
    getAllReviews: async (params = {}) => {
        const response = await apiClient.get('/performance-reviews', { params });
        return response.data;
    },

    // Delete review
    deleteReview: async (id) => {
        const response = await apiClient.delete(`/performance-reviews/${id}`);
        return response.data;
    },
};

export default performanceReviewService;
