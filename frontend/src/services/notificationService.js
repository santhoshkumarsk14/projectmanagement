import apiClient from './api';

/**
 * Notification Service
 * Handles all notification-related API calls
 */
const notificationService = {
    /**
     * Get user notifications with pagination
     */
    getUserNotifications: async (page = 0, size = 20) => {
        const response = await apiClient.get('/notifications', {
            params: { page, size }
        });
        return response.data;
    },

    /**
     * Get unread notifications
     */
    getUnreadNotifications: async () => {
        try {
            const response = await apiClient.get('/notifications/unread');
            return response.data;
        } catch (error) {
            console.error('Failed to load notifications:', error);
            return [];
        }
    },

    /**
     * Get unread notification count
     */
    getUnreadCount: async () => {
        try {
            const response = await apiClient.get('/notifications/unread-count');
            return response.data.count;
        } catch (error) {
            console.error('Failed to load unread count:', error);
            return 0;
        }
    },

    /**
     * Mark notification as read
     */
    markAsRead: async (notificationId) => {
        const response = await apiClient.put(`/notifications/${notificationId}/read`);
        return response.data;
    },

    /**
     * Mark all notifications as read
     */
    markAllAsRead: async () => {
        await apiClient.put('/notifications/mark-all-read');
    },

    /**
     * Delete notification
     */
    deleteNotification: async (notificationId) => {
        await apiClient.delete(`/notifications/${notificationId}`);
    }
};

export default notificationService;
