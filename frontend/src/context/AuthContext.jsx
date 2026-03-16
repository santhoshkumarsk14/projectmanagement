import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { initializeTokenRefresh } from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Configure axios defaults and load user
    useEffect(() => {
        let ignore = false; // guards against React StrictMode double-invocation

        const initAuth = async () => {
            const token = localStorage.getItem('accessToken');
            if (token) {
                axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
                try {
                    const response = await axios.get('/api/auth/me');
                    if (!ignore && response.data && response.data.user) {
                        setUser(response.data.user);
                    }
                } catch (error) {
                    if (ignore) return;
                    // Token is invalid or backend unreachable — clear everything
                    // NEVER fall back to localStorage: it bypasses server-side validation
                    localStorage.removeItem('accessToken');
                    localStorage.removeItem('refreshToken');
                    localStorage.removeItem('user');
                    delete axios.defaults.headers.common['Authorization'];
                    setUser(null);
                }
            }
            if (!ignore) setLoading(false);
        };

        initAuth();
        return () => { ignore = true; };
    }, []);

    const login = async (email, password) => {
        try {
            const response = await axios.post('/api/auth/login', { email, password });
            const { accessToken, refreshToken, user: userData } = response.data;

            // Validate response data
            if (!accessToken || !userData) {
                setError('Invalid server response');
                return { success: false, error: 'Invalid server response' };
            }

            localStorage.setItem('accessToken', accessToken);
            localStorage.setItem('refreshToken', refreshToken);
            localStorage.setItem('user', JSON.stringify(userData));
            axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;

            // Schedule proactive token refresh (every 12 min for 15 min tokens)
            initializeTokenRefresh();

            setUser(userData);
            setError(null);
            return { success: true, user: userData };
        } catch (err) {
            const status = err.response?.status;
            const serverMsg = err.response?.data?.message;
            let errorMessage;
            if (!err.response) {
                errorMessage = 'Unable to connect to server. Please try again.';
            } else if (status === 401) {
                errorMessage = 'Invalid email or password';
            } else {
                errorMessage = serverMsg || 'Login failed. Please try again.';
            }
            setError(errorMessage);
            return { success: false, error: errorMessage };
        }
    };

    const register = async (registerData) => {
        try {
            const response = await axios.post('/api/auth/register', registerData);
            const { accessToken, refreshToken, user: userData } = response.data;

            localStorage.setItem('accessToken', accessToken);
            localStorage.setItem('refreshToken', refreshToken);
            axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;

            // Schedule proactive token refresh
            initializeTokenRefresh();

            setUser(userData);
            setError(null);
            return { success: true };
        } catch (err) {
            const errorMessage = err.response?.data?.message || 'Registration failed';
            setError(errorMessage);
            return { success: false, error: errorMessage };
        }
    };

    const logout = () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user'); // Clear user data
        delete axios.defaults.headers.common['Authorization'];
        setUser(null);
    };

    const refreshAccessToken = async () => {
        try {
            const refreshToken = localStorage.getItem('refreshToken');
            if (!refreshToken) throw new Error('No refresh token');

            const response = await axios.post('/api/auth/refresh', { refreshToken });
            const { accessToken } = response.data;

            localStorage.setItem('accessToken', accessToken);
            axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;

            // Reschedule proactive token refresh with new token
            initializeTokenRefresh();

            return true;
        } catch (err) {
            logout();
            return false;
        }
    };

    const value = {
        user,
        loading,
        error,
        login,
        register,
        logout,
        refreshAccessToken,
        isAuthenticated: !!user,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
