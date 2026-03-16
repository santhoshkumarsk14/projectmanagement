import { useState, useEffect, useCallback } from 'react';
import notificationService from '../services/notificationService';
import useWebSocket from './useWebSocket';
import { useAuth } from '../context/AuthContext';

/**
 * Notifications Hook
 * Manages notification state and WebSocket connection
 */
export const useNotifications = () => {
    const { user } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Handle incoming WebSocket notifications
    const handleNewNotification = useCallback((notification) => {
        console.log('New notification received:', notification);

        // Add to notifications list
        setNotifications(prev => [notification, ...prev]);

        // Increment unread count
        setUnreadCount(prev => prev + 1);

        // Show browser notification if permitted
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(notification.title, {
                body: notification.message,
                icon: '/logo.png',
                tag: notification.id,
            });
        }
    }, []);

    // Initialize WebSocket connection
    const { isConnected, error: wsError } = useWebSocket(
        user?.id,
        handleNewNotification
    );

    // Load initial notifications
    useEffect(() => {
        if (user?.id) {
            loadNotifications();
            loadUnreadCount();
        }
    }, [user?.id]);

    const loadNotifications = async () => {
        try {
            setLoading(true);
            const data = await notificationService.getUnreadNotifications();
            setNotifications(data);
            setError(null);
        } catch (err) {
            console.error('Failed to load notifications:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const loadUnreadCount = async () => {
        try {
            const count = await notificationService.getUnreadCount();
            setUnreadCount(count);
        } catch (err) {
            console.error('Failed to load unread count:', err);
        }
    };

    const markAsRead = async (notificationId) => {
        try {
            await notificationService.markAsRead(notificationId);
            setNotifications(prev => prev.filter(n => n.id !== notificationId));
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (err) {
            console.error('Failed to mark as read:', err);
            throw err;
        }
    };

    const markAllAsRead = async () => {
        try {
            await notificationService.markAllAsRead();
            setNotifications([]);
            setUnreadCount(0);
        } catch (err) {
            console.error('Failed to mark all as read:', err);
            throw err;
        }
    };

    const deleteNotification = async (notificationId) => {
        try {
            await notificationService.deleteNotification(notificationId);
            setNotifications(prev => prev.filter(n => n.id !== notificationId));
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (err) {
            console.error('Failed to delete notification:', err);
            throw err;
        }
    };

    // Request browser notification permission
    const requestNotificationPermission = async () => {
        if ('Notification' in window && Notification.permission === 'default') {
            const permission = await Notification.requestPermission();
            return permission === 'granted';
        }
        return Notification.permission === 'granted';
    };

    return {
        notifications,
        unreadCount,
        loading,
        error: error || wsError,
        isConnected,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        refresh: loadNotifications,
        requestNotificationPermission,
    };
};

export default useNotifications;
