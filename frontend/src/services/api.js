import axios from 'axios';

const API_BASE_URL = '/api';

// Token expiry times (must match backend config)
const ACCESS_TOKEN_EXPIRY_MS = 15 * 60 * 1000; // 15 minutes
const REFRESH_THRESHOLD = 0.8; // Refresh at 80% of lifetime (12 minutes)

let tokenRefreshTimer = null;

// Get auth token from localStorage
const getAuthHeader = () => {
    const token = localStorage.getItem('accessToken');
    return token ? { Authorization: `Bearer ${token}` } : {};
};

// Decode JWT to get expiry time (without verification - just for local timing)
const getTokenExpiry = (token) => {
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload.exp * 1000; // Convert to milliseconds
    } catch {
        return null;
    }
};

/**
 * Proactive Token Refresh
 * RATIONALE: With 15-minute access tokens, we refresh at 12 minutes (80% of lifetime)
 * to prevent mid-request token expiration. This is more reliable than reactive 401 handling.
 * Reference: OWASP Token Management Best Practices
 */
const scheduleTokenRefresh = (accessToken) => {
    // Clear any existing timer
    if (tokenRefreshTimer) {
        clearTimeout(tokenRefreshTimer);
    }

    const expiryTime = getTokenExpiry(accessToken);
    if (!expiryTime) return;

    const now = Date.now();
    const timeUntilExpiry = expiryTime - now;
    const refreshTime = timeUntilExpiry * REFRESH_THRESHOLD;

    // Only schedule if token is still valid and refresh time is positive
    if (refreshTime > 0 && timeUntilExpiry > 0) {
        tokenRefreshTimer = setTimeout(async () => {
            try {
                await refreshAccessToken();
            } catch (error) {
                console.error('Proactive token refresh failed:', error);
                // Fallback to reactive refresh on next API call
            }
        }, refreshTime);
    }
};

/**
 * Refresh Access Token using Refresh Token
 */
const refreshAccessToken = async () => {
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) {
        throw new Error('No refresh token available');
    }

    const response = await axios.post('/api/auth/refresh', { refreshToken });
    const { accessToken, refreshToken: newRefreshToken } = response.data;

    localStorage.setItem('accessToken', accessToken);
    if (newRefreshToken) {
        localStorage.setItem('refreshToken', newRefreshToken); // Refresh token rotation if backend provides
    }

    axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;

    // Schedule next proactive refresh
    scheduleTokenRefresh(accessToken);

    return accessToken;
};

/**
 * Logout and clear all tokens
 */
const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
    if (tokenRefreshTimer) {
        clearTimeout(tokenRefreshTimer);
    }
    window.location.href = '/login';
};

// Create axios instance with default config
const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true,
});

// Add token to every request
apiClient.interceptors.request.use(
    (config) => {
        const authHeader = getAuthHeader();
        config.headers = { ...config.headers, ...authHeader };
        return config;
    },
    (error) => Promise.reject(error)
);

// Handle response errors (reactive 401 handling as fallback)
apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // If 401 and not already retrying, try to refresh token
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                const newAccessToken = await refreshAccessToken();
                originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;
                return apiClient(originalRequest);
            } catch (refreshError) {
                // Refresh failed, logout user
                console.error('Token refresh failed, logging out:', refreshError);
                handleLogout();
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

// Initialize proactive token refresh on app load
const initializeTokenRefresh = () => {
    const accessToken = localStorage.getItem('accessToken');
    if (accessToken) {
        scheduleTokenRefresh(accessToken);
    }
};

// Export the initialized client and utilities
export default apiClient;
export { initializeTokenRefresh, handleLogout };
