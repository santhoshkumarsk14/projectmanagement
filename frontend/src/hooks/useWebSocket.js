import { useEffect, useRef, useState, useCallback } from 'react';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';

const WS_BASE_URL = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:8080';
const MAX_RECONNECT_ATTEMPTS = 5;

/**
 * WebSocket Hook
 * Manages WebSocket connection for real-time notifications.
 */
export const useWebSocket = (userId, onNotification) => {
    const [isConnected, setIsConnected] = useState(false);
    const [error, setError] = useState(null);
    const clientRef = useRef(null);
    const onNotificationRef = useRef(onNotification);
    const reconnectAttemptsRef = useRef(0);

    // Keep callback ref current without triggering reconnects
    useEffect(() => {
        onNotificationRef.current = onNotification;
    }, [onNotification]);

    useEffect(() => {
        if (!userId) return;

        const token = localStorage.getItem('accessToken');
        if (!token) {
            console.warn('WebSocket: No auth token, skipping connection');
            return;
        }

        reconnectAttemptsRef.current = 0;

        const client = new Client({
            webSocketFactory: () => new SockJS(`${WS_BASE_URL}/ws?token=${encodeURIComponent(token)}`, null, {
                transports: ['websocket', 'xhr-streaming'],
                timeout: 10000,
            }),

            reconnectDelay: 10000,
            heartbeatIncoming: 10000,
            heartbeatOutgoing: 10000,

            debug: () => {},

            onConnect: () => {
                console.log('WebSocket: Connected');
                reconnectAttemptsRef.current = 0;
                setIsConnected(true);
                setError(null);

                client.subscribe(`/user/${userId}/queue/notifications`, (message) => {
                    try {
                        const notification = JSON.parse(message.body);
                        onNotificationRef.current?.(notification);
                    } catch (err) {
                        console.error('WebSocket: Failed to parse notification:', err);
                    }
                });

                client.subscribe('/topic/notifications', (message) => {
                    try {
                        const notification = JSON.parse(message.body);
                        onNotificationRef.current?.(notification);
                    } catch (err) {
                        console.error('WebSocket: Failed to parse broadcast:', err);
                    }
                });
            },

            onStompError: (frame) => {
                console.error('WebSocket: STOMP error:', frame.headers['message']);
                setError(frame.headers['message'] || 'Connection error');
                setIsConnected(false);
            },

            onWebSocketError: () => {
                reconnectAttemptsRef.current += 1;
                setIsConnected(false);

                if (reconnectAttemptsRef.current >= MAX_RECONNECT_ATTEMPTS) {
                    console.warn('WebSocket: Max reconnect attempts reached, stopping.');
                    setError('WebSocket connection failed after multiple attempts');
                    client.deactivate();
                }
            },

            onDisconnect: () => {
                setIsConnected(false);
            },
        });

        clientRef.current = client;
        client.activate();

        return () => {
            if (clientRef.current) {
                clientRef.current.deactivate();
                clientRef.current = null;
            }
        };
    }, [userId]);

    const sendMessage = useCallback((destination, message) => {
        if (clientRef.current?.connected) {
            clientRef.current.publish({
                destination,
                body: JSON.stringify(message),
            });
        }
    }, []);

    return {
        isConnected,
        error,
        sendMessage,
    };
};

export default useWebSocket;
