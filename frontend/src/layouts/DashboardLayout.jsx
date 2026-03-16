import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
    Box, Typography, IconButton, Avatar, InputBase,
    Tooltip, Paper, Menu, MenuItem, ListItemIcon, List,
    ListItem, ListItemButton, ListItemText, Divider, ListSubheader,
    BottomNavigation, BottomNavigationAction
} from '@mui/material';
import {
    Menu as MenuIcon,
    Search as SearchIcon,
    Logout,
    Person,
    Settings,
    ExpandMore,
    Construction,
    ChevronLeft,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useCapability } from '../context/CapabilityContext';
import { getMenuItemsForUser } from '../config/roleConfig';
import NotificationBell from '../components/NotificationBell';

const SIDEBAR_WIDTH = 264;
const COLLAPSED_WIDTH = 80;

export default function DashboardLayout() {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, logout } = useAuth();
    const { hasCapability } = useCapability();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [profileAnchor, setProfileAnchor] = useState(null);

    // Permission-based menu items
    const menuItems = getMenuItemsForUser(hasCapability);

    const handleSidebarToggle = () => setSidebarOpen(!sidebarOpen);
    const handleProfileMenuOpen = (e) => setProfileAnchor(e.currentTarget);
    const handleProfileMenuClose = () => setProfileAnchor(null);

    const handleLogout = () => {
        handleProfileMenuClose();
        logout();
        navigate('/login');
    };

    const isActive = (path) => {
        if (path.endsWith('/dashboard')) return location.pathname === path;
        return location.pathname.startsWith(path);
    };

    // ── Sidebar content ──────────────────────────────────────────────
    const sidebarContent = (
        <Box sx={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: '#09090B', // Deep industrial dark
            color: 'var(--color-surface)',
            borderRight: '1px solid #27272A',
        }}>
            {/* Logo */}
            <Box sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                px: sidebarOpen ? 3 : 0,
                py: 3,
                justifyContent: sidebarOpen ? 'flex-start' : 'center',
                minHeight: 80,
                borderBottom: '1px solid #27272A',
            }}>
                <Box sx={{
                    width: 40,
                    height: 40,
                    backgroundColor: 'var(--color-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                }}>
                    <Construction sx={{ fontSize: 24, color: '#fff' }} />
                </Box>
                {sidebarOpen && (
                    <Box sx={{ animation: 'fadeIn 0.3s ease' }}>
                        <Typography variant="subtitle1" fontFamily="var(--font-display)" fontWeight={800} color="white" sx={{ lineHeight: 1, letterSpacing: '-0.02em', fontSize: '1.25rem' }}>
                            BuildPro
                        </Typography>
                        <Typography fontFamily="var(--font-mono)" sx={{ color: '#A1A1AA', fontSize: '0.65rem', letterSpacing: '0.06em', mt: 0.5 }}>
                            ENTERPRISE
                        </Typography>
                    </Box>
                )}
            </Box>

            {/* Navigation */}
            <Box sx={{ flex: 1, py: 2, px: sidebarOpen ? 2 : 1, overflowY: 'auto', overflowX: 'hidden' }}>
                <List disablePadding>
                    {Object.entries(
                        menuItems.reduce((acc, item) => {
                            const cat = item.category || 'General';
                            if (!acc[cat]) acc[cat] = [];
                            acc[cat].push(item);
                            return acc;
                        }, {})
                    ).map(([category, items]) => (
                        <Box key={category} sx={{ mb: 3 }}>
                            {sidebarOpen && (
                                <ListSubheader disableSticky sx={{
                                    bgcolor: 'transparent',
                                    color: '#52525B', // Zinc 500
                                    fontFamily: 'var(--font-mono)',
                                    fontSize: '0.65rem',
                                    fontWeight: 600,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.05em',
                                    pl: 1.5,
                                    mb: 1
                                }}>
                                    {category}
                                </ListSubheader>
                            )}
                            {items.map((item) => {
                                const active = isActive(item.path);
                                return (
                                    <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
                                        <Tooltip title={!sidebarOpen ? item.text : ''} placement="right" arrow>
                                            <ListItemButton
                                                onClick={() => navigate(item.path)}
                                                sx={{
                                                    borderRadius: 'var(--radius-md)',
                                                    px: sidebarOpen ? 1.5 : 0,
                                                    py: 1,
                                                    justifyContent: sidebarOpen ? 'flex-start' : 'center',
                                                    transition: 'all var(--duration-fast) ease',
                                                    color: active ? '#fff' : '#A1A1AA',
                                                    backgroundColor: active ? '#18181B' : 'transparent',
                                                    border: '1px solid',
                                                    borderColor: active ? '#27272A' : 'transparent',
                                                    '&:hover': {
                                                        backgroundColor: '#18181B',
                                                    },
                                                }}
                                            >
                                                <Box sx={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    minWidth: sidebarOpen ? 36 : 'auto',
                                                    color: active ? 'var(--color-primary)' : 'inherit',
                                                    '& .MuiSvgIcon-root': { fontSize: 20 },
                                                }}>
                                                    <item.icon />
                                                </Box>
                                                {sidebarOpen && (
                                                    <ListItemText
                                                        primary={item.text}
                                                        primaryTypographyProps={{
                                                            fontSize: '0.875rem',
                                                            fontWeight: active ? 600 : 500,
                                                        }}
                                                    />
                                                )}
                                            </ListItemButton>
                                        </Tooltip>
                                    </ListItem>
                                );
                            })}
                        </Box>
                    ))}
                </List>
            </Box>

            {/* User card at bottom */}
            {sidebarOpen && (
                <Box sx={{
                    mx: 2,
                    mb: 2,
                    p: 2,
                    borderTop: '1px solid #27272A',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                }}>
                    <Avatar sx={{
                        width: 36,
                        height: 36,
                        fontSize: '0.875rem',
                        fontWeight: 700,
                        backgroundColor: '#18181B',
                        color: '#fff',
                        border: '1px solid #27272A'
                    }}>
                        {user?.firstName?.[0]}{user?.lastName?.[0]}
                    </Avatar>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography variant="body2" fontWeight={600} color="white" noWrap>
                            {user?.firstName} {user?.lastName}
                        </Typography>
                        <Typography fontFamily="var(--font-mono)" sx={{ color: '#A1A1AA', fontSize: '0.65rem' }} noWrap>
                            {user?.roles?.length > 0 ? user.roles[0].replace('ROLE_', '') : 'USER'}
                        </Typography>
                    </Box>
                </Box>
            )}
        </Box>
    );

    // Get up to 4 core items for bottom tab bar (Mobile)
    const mobileTabItems = menuItems.slice(0, 4);

    // ── Main render ──────────────────────────────────────────────────
    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'var(--color-bg)' }}>

            {/* Desktop Sidebar */}
            <Box sx={{
                display: { xs: 'none', md: 'block' },
                width: sidebarOpen ? SIDEBAR_WIDTH : COLLAPSED_WIDTH,
                flexShrink: 0,
                transition: 'width var(--duration-normal) var(--ease-in-out)',
            }}>
                <Paper sx={{
                    position: 'fixed',
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: sidebarOpen ? SIDEBAR_WIDTH : COLLAPSED_WIDTH,
                    transition: 'width var(--duration-normal) var(--ease-in-out)',
                    borderRadius: 0,
                    zIndex: (theme) => theme.zIndex.drawer,
                    border: 'none',
                    bgcolor: 'transparent'
                }}>
                    {sidebarContent}
                </Paper>
            </Box>

            {/* Main view area */}
            <Box component="main" sx={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                minHeight: '100vh',
                overflow: 'hidden',
                pb: { xs: 8, md: 0 } // Padding for mobile bottom bar
            }}>

                {/* Header Navbar */}
                <Box sx={{
                    position: 'sticky',
                    top: 0,
                    zIndex: (theme) => theme.zIndex.appBar,
                    bgcolor: 'var(--color-surface)',
                    borderBottom: '1px solid var(--color-border)',
                    px: { xs: 2, md: 4 },
                    py: 2,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                }}>
                    {/* Desktop sidebar toggle directly inline */}
                    <IconButton
                        onClick={handleSidebarToggle}
                        aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
                        sx={{
                            display: { xs: 'none', md: 'flex' },
                            color: 'var(--color-text-secondary)',
                            width: 36,
                            height: 36,
                            border: '1px solid var(--color-border)',
                            borderRadius: 'var(--radius-sm)',
                        }}
                    >
                        {sidebarOpen ? <ChevronLeft sx={{ fontSize: 20 }} /> : <MenuIcon sx={{ fontSize: 20 }} />}
                    </IconButton>

                    {/* App Title (Mobile only) */}
                    <Box sx={{ display: { xs: 'flex', md: 'none' }, alignItems: 'center', gap: 1, flex: 1 }}>
                        <Box sx={{ width: 28, height: 28, backgroundColor: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Construction sx={{ fontSize: 16, color: '#fff' }} />
                        </Box>
                        <Typography fontFamily="var(--font-display)" fontWeight={800} sx={{ fontSize: '1.2rem', letterSpacing: '-0.02em' }}>
                            BuildPro
                        </Typography>
                    </Box>

                    {/* Search Bar (Desktop) */}
                    <Paper
                        component="form"
                        sx={{
                            display: { xs: 'none', sm: 'flex' },
                            alignItems: 'center',
                            flex: 1,
                            maxWidth: 480,
                            height: 40,
                            px: 2,
                            borderRadius: 'var(--radius-md)',
                            border: '1px solid var(--color-border)',
                            bgcolor: 'var(--color-bg)',
                            boxShadow: 'none',
                        }}
                    >
                        <SearchIcon sx={{ color: 'var(--color-text-muted)', fontSize: 18, mr: 1 }} />
                        <InputBase
                            placeholder="Search records..."
                            sx={{ flex: 1, fontSize: '0.875rem' }}
                        />
                    </Paper>

                    <Box sx={{ flex: 1, display: { xs: 'none', md: 'block' } }} />

                    {/* Top Right Actions */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <NotificationBell />

                        <Divider orientation="vertical" flexItem sx={{ mx: 1, height: 24, alignSelf: 'center', display: { xs: 'none', sm: 'block' } }} />

                        <Box onClick={handleProfileMenuOpen} sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.5,
                            cursor: 'pointer',
                            pl: { xs: 0, sm: 1 },
                        }}>
                            <Box sx={{ display: { xs: 'none', sm: 'block' }, textAlign: 'right' }}>
                                <Typography variant="body2" fontWeight={600} sx={{ lineHeight: 1 }}>
                                    {user?.firstName} {user?.lastName}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                    {user?.roles?.length > 0 ? user.roles[0].replace('ROLE_', '') : 'User'}
                                </Typography>
                            </Box>
                            <Avatar sx={{
                                width: 36,
                                height: 36,
                                fontSize: '0.875rem',
                                fontWeight: 700,
                                bgcolor: 'var(--color-text-primary)'
                            }}>
                                {user?.firstName?.[0]}
                            </Avatar>
                        </Box>
                    </Box>
                </Box>

                {/* Profile Dropdown Menu */}
                <Menu
                    anchorEl={profileAnchor}
                    open={Boolean(profileAnchor)}
                    onClose={handleProfileMenuClose}
                    transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                    anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                    slotProps={{ paper: { sx: { mt: 1, minWidth: 200 } } }}
                >
                    <MenuItem onClick={() => { handleProfileMenuClose(); navigate('/dashboard/settings'); }}>
                        <ListItemIcon><Settings sx={{ fontSize: 18 }} /></ListItemIcon>
                        <Typography variant="body2">Settings</Typography>
                    </MenuItem>
                    <Divider sx={{ my: 0.5 }} />
                    <MenuItem onClick={handleLogout} sx={{ color: 'var(--color-error)' }}>
                        <ListItemIcon><Logout sx={{ fontSize: 18, color: 'inherit' }} /></ListItemIcon>
                        <Typography variant="body2" fontWeight={600}>Logout</Typography>
                    </MenuItem>
                </Menu>

                {/* Main page content injection area */}
                <Box sx={{
                    flex: 1,
                    px: location.pathname.endsWith('/dashboard') ? 0 : { xs: 2, md: 4, lg: 6 },
                    py: location.pathname.endsWith('/dashboard') ? 0 : { xs: 3, md: 4 },
                    overflow: 'auto',
                    display: 'flex',
                    flexDirection: 'column'
                }}>
                    <Box className="animate-fade-in-up">
                        <Outlet />
                    </Box>
                </Box>

            </Box>

            {/* Mobile Bottom Navigation Bar */}
            <Paper sx={{
                position: 'fixed',
                bottom: 0,
                left: 0,
                right: 0,
                display: { xs: 'block', md: 'none' },
                zIndex: (theme) => theme.zIndex.appBar,
                borderTop: '1px solid var(--color-border)',
                borderRadius: 0,
            }} elevation={3}>
                <BottomNavigation
                    showLabels
                    value={mobileTabItems.findIndex(i => isActive(i.path))}
                    sx={{ height: 64, bgcolor: 'var(--color-surface)' }}
                >
                    {mobileTabItems.map((item) => {
                        const active = isActive(item.path);
                        return (
                            <BottomNavigationAction
                                key={item.text}
                                label={item.text}
                                icon={<item.icon sx={{ fontSize: 24, color: active ? 'var(--color-primary)' : 'var(--color-text-muted)' }} />}
                                onClick={() => navigate(item.path)}
                                sx={{
                                    color: active ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
                                    '&.Mui-selected': {
                                        fontSize: '0.7rem',
                                        fontWeight: 600,
                                    }
                                }}
                            />
                        );
                    })}
                </BottomNavigation>
            </Paper>

        </Box>
    );
}
