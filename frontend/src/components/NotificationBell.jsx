import { useState } from 'react';
import {
    IconButton,
    Badge,
    Menu,
    MenuItem,
    Typography,
    Box,
    Divider,
    Button,
    CircularProgress,
    Chip,
    Tooltip
} from '@mui/material';
import {
    Notifications,
    NotificationsNone,
    Circle,
    CheckCircle,
    Warning,
    Error as ErrorIcon,
    Info,
    WifiOff
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import useNotifications from '../hooks/useNotifications';

export default function NotificationBell() {
    const [anchorEl, setAnchorEl] = useState(null);
    const navigate = useNavigate();

    const {
        notifications,
        unreadCount,
        loading,
        isConnected,
        markAsRead,
        markAllAsRead,
    } = useNotifications();

    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleMarkAsRead = async (notificationId) => {
        try {
            await markAsRead(notificationId);
        } catch (err) {
            console.error('Failed to mark as read:', err);
        }
    };

    const handleMarkAllAsRead = async () => {
        try {
            await markAllAsRead();
            handleClose();
        } catch (err) {
            console.error('Failed to mark all as read:', err);
        }
    };

    const handleNotificationClick = (notification) => {
        handleMarkAsRead(notification.id);
        if (notification.actionUrl) {
            navigate(notification.actionUrl);
        }
        handleClose();
    };

    const getNotificationIcon = (type) => {
        const iconProps = { fontSize: 'small' };
        switch (type) {
            case 'SUCCESS':
                return <CheckCircle {...iconProps} color="success" />;
            case 'WARNING':
                return <Warning {...iconProps} color="warning" />;
            case 'ERROR':
            case 'ALERT':
                return <ErrorIcon {...iconProps} color="error" />;
            case 'INFO':
            default:
                return <Info {...iconProps} color="info" />;
        }
    };

    const getNotificationColor = (type) => {
        switch (type) {
            case 'SUCCESS':
                return 'success';
            case 'WARNING':
                return 'warning';
            case 'ERROR':
            case 'ALERT':
                return 'error';
            case 'INFO':
            default:
                return 'info';
        }
    };

    const formatTime = (timestamp) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return date.toLocaleDateString();
    };

    const open = Boolean(anchorEl);

    return (
        <>
            <Tooltip title={isConnected ? "Connected" : "Disconnected"}>
                <IconButton
                    color="inherit"
                    onClick={handleClick}
                    aria-label={`You have ${unreadCount} unread notifications`}
                >
                    <Badge badgeContent={unreadCount} color="error">
                        {unreadCount > 0 ? <Notifications /> : <NotificationsNone />}
                    </Badge>
                    {!isConnected && (
                        <WifiOff
                            sx={{
                                position: 'absolute',
                                bottom: 0,
                                right: 0,
                                fontSize: 12,
                                color: 'warning.main'
                            }}
                        />
                    )}
                </IconButton>
            </Tooltip>

            <Menu
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                PaperProps={{
                    sx: {
                        width: 360,
                        maxHeight: 480,
                        overflow: 'visible'
                    }
                }}
                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            >
                {/* Header */}
                <Box sx={{ px: 2, py: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="h6">Notifications</Typography>
                    {unreadCount > 0 && (
                        <Button size="small" onClick={handleMarkAllAsRead}>
                            Mark all as read
                        </Button>
                    )}
                </Box>
                <Divider />

                {/* Notifications List */}
                {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                        <CircularProgress size={24} />
                    </Box>
                ) : notifications.length === 0 ? (
                    <Box sx={{ px: 2, py: 4, textAlign: 'center' }}>
                        <NotificationsNone sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                        <Typography variant="body2" color="text.secondary">
                            No new notifications
                        </Typography>
                    </Box>
                ) : (
                    <Box sx={{ maxHeight: 360, overflow: 'auto' }}>
                        {notifications.map((notification) => (
                            <MenuItem
                                key={notification.id}
                                onClick={() => handleNotificationClick(notification)}
                                sx={{
                                    px: 2,
                                    py: 1.5,
                                    whiteSpace: 'normal',
                                    alignItems: 'flex-start',
                                    '&:hover': {
                                        backgroundColor: 'action.hover'
                                    }
                                }}
                            >
                                <Box sx={{ display: 'flex', gap: 1.5, width: '100%' }}>
                                    {/* Icon */}
                                    <Box sx={{ mt: 0.5 }}>
                                        {getNotificationIcon(notification.type)}
                                    </Box>

                                    {/* Content */}
                                    <Box sx={{ flex: 1, minWidth: 0 }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 0.5 }}>
                                            <Typography variant="body2" fontWeight="medium" sx={{ flex: 1 }}>
                                                {notification.title}
                                            </Typography>
                                            {notification.priority === 'HIGH' || notification.priority === 'URGENT' ? (
                                                <Chip
                                                    label={notification.priority}
                                                    size="small"
                                                    color={notification.priority === 'URGENT' ? 'error' : 'warning'}
                                                    sx={{ ml: 1, height: 20, fontSize: '0.7rem' }}
                                                />
                                            ) : null}
                                        </Box>
                                        <Typography
                                            variant="caption"
                                            color="text.secondary"
                                            sx={{
                                                display: '-webkit-box',
                                                WebkitLineClamp: 2,
                                                WebkitBoxOrient: 'vertical',
                                                overflow: 'hidden'
                                            }}
                                        >
                                            {notification.message}
                                        </Typography>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 0.5 }}>
                                            <Typography variant="caption" color="text.disabled">
                                                {formatTime(notification.createdAt)}
                                            </Typography>
                                            {notification.category && (
                                                <Chip
                                                    label={notification.category}
                                                    size="small"
                                                    variant="outlined"
                                                    sx={{ height: 18, fontSize: '0.65rem' }}
                                                />
                                            )}
                                        </Box>
                                    </Box>

                                    {/* Unread indicator */}
                                    {!notification.isRead && (
                                        <Circle sx={{ fontSize: 8, color: 'primary.main', mt: 1 }} />
                                    )}
                                </Box>
                            </MenuItem>
                        ))}
                    </Box>
                )}

                {/* Footer */}
                {notifications.length > 0 && (
                    <>
                        <Divider />
                        <Box sx={{ px: 2, py: 1, textAlign: 'center' }}>
                            <Button size="small" fullWidth onClick={() => { navigate('/dashboard/notifications'); handleClose(); }}>
                                View All Notifications
                            </Button>
                        </Box>
                    </>
                )}
            </Menu>
        </>
    );
}
