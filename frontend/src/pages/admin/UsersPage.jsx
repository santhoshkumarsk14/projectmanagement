import { useState, useEffect } from 'react';
import {
    Box, Typography, Card, CardContent, Button, Chip,
    IconButton, TextField, InputAdornment, Menu, MenuItem,
    Dialog, DialogTitle, DialogContent, DialogActions,
    Grid, Avatar, Tooltip, FormControl, InputLabel, Select,
    Snackbar, Alert, Divider, Paper, List, ListItem, ListItemAvatar, ListItemText,
    Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow
} from '@mui/material';
import {
    Search, FilterList, MoreVert, Add, Security,
    LockReset, Block, History, Person, AdminPanelSettings,
    Mail, Verified, FiberManualRecord, Shield,
    AlternateEmail, Groups, LocalFireDepartment, Terminal,
    Key, Public, Fingerprint, VpnKey
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import userService from '../../services/userService';

const ROLE_UI = {
    SUPER_ADMIN: { label: 'Platform Admin', color: '#0F172A', icon: AdminPanelSettings },
    ORGANIZATION_OWNER: { label: 'Org Owner', color: '#E11D48', icon: Shield },
    ORG_ADMIN: { label: 'Org Admin', color: '#3B82F6', icon: Security },
    PROJECT_MANAGER: { label: 'Project Manager', color: '#059669', icon: Person },
    SITE_SUPERVISOR: { label: 'Site Supervisor', color: '#D97706', icon: Person },
    ACCOUNTANT: { label: 'Accountant', color: '#7C3AED', icon: Person },
    HR_MANAGER: { label: 'HR Manager', color: '#0891B2', icon: Person },
    WORKER: { label: 'Worker', color: '#64748B', icon: Person },
    CLIENT_USER: { label: 'Client', color: '#6366F1', icon: Person },
    DEFAULT: { label: 'Member', color: '#94A3B8', icon: Person }
};

export default function UsersPage() {
    const [users, setUsers] = useState([]);
    const [selectedUserId, setSelectedUserId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [searchText, setSearchText] = useState('');

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        setLoading(true);
        try {
            const data = await userService.getAllUsers();
            const formatted = (data || []).map(u => ({
                id: u.id,
                username: u.username || u.email,
                email: u.email,
                role: u.role?.replace('ROLE_', '') || 'DEFAULT',
                status: u.enabled ? 'ACTIVE' : 'INACTIVE',
                lastSeen: '2m ago',
                origin: 'SG-CORE-1'
            }));
            setUsers(formatted);
            if (formatted.length > 0) setSelectedUserId(formatted[0].id);
        } catch (error) {
            console.error("Failed to load users:", error);
        } finally {
            setLoading(false);
        }
    };

    const selectedUser = users.find(u => u.id === selectedUserId);

    return (
        <Box sx={{
            height: 'calc(100vh - 64px)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
        }}>
            {/* ── Identity Ribbon ── */}
            <Box sx={{
                p: 2, px: 3,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                bgcolor: 'var(--color-surface)',
                borderBottom: '1px solid var(--color-border)'
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ p: 1, bgcolor: '#0F172A', borderRadius: 'var(--radius-sm)' }}>
                        <Fingerprint sx={{ color: '#fff', fontSize: 20 }} />
                    </Box>
                    <Box>
                        <Typography variant="overline" sx={{ fontWeight: 900, lineHeight: 1, display: 'block', mb: 0.5 }}>IDENTITY HUB</Typography>
                        <Typography variant="h6" fontWeight={900} sx={{ lineHeight: 1 }}>Credential & Access Control</Typography>
                    </Box>
                </Box>

                <Stack direction="row" spacing={6} sx={{ display: { xs: 'none', md: 'flex' } }}>
                    <Box>
                        <Typography variant="caption" fontWeight={900} color="text.secondary" display="block">ACTIVE SESSIONS</Typography>
                        <Typography variant="body2" fontWeight={900}>1,420</Typography>
                    </Box>
                    <Box>
                        <Typography variant="caption" fontWeight={900} color="text.secondary" display="block">ADMINS</Typography>
                        <Typography variant="body2" fontWeight={900}>12</Typography>
                    </Box>
                    <Box>
                        <Typography variant="caption" fontWeight={900} color="text.secondary" display="block">MFA COMPLIANCE</Typography>
                        <Typography variant="body2" fontWeight={900} color="success.main">98.4%</Typography>
                    </Box>
                </Stack>

                <Stack direction="row" spacing={1.5}>
                    <Button variant="outlined" startIcon={<Key />} sx={{ fontWeight: 800, textTransform: 'none' }}>Batch Permission</Button>
                    <Button variant="contained" startIcon={<Add />} sx={{ fontWeight: 800, textTransform: 'none' }}>Provision Identity</Button>
                </Stack>
            </Box>

            <Box sx={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
                {/* ── Left: Identity Directory ── */}
                <Box sx={{
                    width: 320,
                    borderRight: '1px solid var(--color-border)',
                    display: 'flex',
                    flexDirection: 'column',
                    bgcolor: 'var(--color-bg)'
                }}>
                    <Box sx={{ p: 2 }}>
                        <TextField
                            fullWidth size="small"
                            placeholder="Find identifier..."
                            InputProps={{ startAdornment: <Search sx={{ mr: 1, color: 'text.muted' }} /> }}
                        />
                    </Box>
                    <TableContainer sx={{ flex: 1 }}>
                        <Table stickyHeader size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>USER</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 900, fontSize: '0.65rem' }}>STATUS</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {users.map((u) => (
                                    <TableRow
                                        key={u.id}
                                        hover
                                        selected={selectedUserId === u.id}
                                        onClick={() => setSelectedUserId(u.id)}
                                        sx={{ cursor: 'pointer', '&.Mui-selected': { bgcolor: 'var(--color-primary-faded)' } }}
                                    >
                                        <TableCell sx={{ py: 1.5 }}>
                                            <Typography variant="body2" fontWeight={800}>{u.username}</Typography>
                                            <Typography variant="caption" color="text.secondary">{u.role}</Typography>
                                        </TableCell>
                                        <TableCell align="right">
                                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 0.5 }}>
                                                <Typography variant="caption" fontWeight={900} sx={{ color: u.status === 'ACTIVE' ? 'success.main' : 'error.main' }}>
                                                    {u.status}
                                                </Typography>
                                            </Box>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Box>

                {/* ── Center: Identity Focus ── */}
                <Box sx={{ flex: 1, p: 3, overflowY: 'auto', bgcolor: 'var(--color-surface)' }}>
                    {selectedUser ? (
                        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4 }}>
                                <Box sx={{ display: 'flex', gap: 3, alignItems: 'center' }}>
                                    <Avatar sx={{ width: 80, height: 80, bgcolor: 'var(--color-bg)', border: '2px solid var(--color-primary)', fontSize: '2rem', fontWeight: 900, color: 'var(--color-primary)' }}>
                                        {selectedUser.username[0]}
                                    </Avatar>
                                    <Box>
                                        <Typography variant="h4" fontWeight={900} sx={{ letterSpacing: '-0.02em' }}>{selectedUser.username}</Typography>
                                        <Typography variant="body1" color="text.secondary" fontWeight={600} gutterBottom>{selectedUser.email}</Typography>
                                        <Chip
                                            label={selectedUser.role}
                                            size="small"
                                            sx={{ fontWeight: 900, bgcolor: 'var(--color-primary)', color: '#fff' }}
                                        />
                                    </Box>
                                </Box>
                                <Stack direction="row" spacing={1}>
                                    <Button variant="outlined" startIcon={<LockReset />} sx={{ fontWeight: 800 }}>Reset Secret</Button>
                                    <Button variant="contained" color="error" startIcon={<Block />} sx={{ fontWeight: 800 }}>Suspend</Button>
                                </Stack>
                            </Box>

                            <Grid container spacing={3}>
                                <Grid item xs={12} md={6}>
                                    <Card variant="outlined">
                                        <CardContent sx={{ p: 2 }}>
                                            <Typography variant="caption" fontWeight={900} color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                                <VpnKey sx={{ fontSize: 16 }} /> SECURITY CLEARANCE
                                            </Typography>
                                            <Stack spacing={1}>
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                    <Typography variant="body2" fontWeight={700}>MFA Status</Typography>
                                                    <Chip label="VERIFIED" size="small" color="success" sx={{ height: 16, fontSize: '0.6rem', fontWeight: 900 }} />
                                                </Box>
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                    <Typography variant="body2" fontWeight={700}>Session Lock</Typography>
                                                    <Typography variant="caption" fontWeight={900}>GLOBAL_AUTH</Typography>
                                                </Box>
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                    <Typography variant="body2" fontWeight={700}>API Tokens</Typography>
                                                    <Typography variant="caption" fontWeight={900}>3 ACTIVE</Typography>
                                                </Box>
                                            </Stack>
                                        </CardContent>
                                    </Card>
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <Card variant="outlined">
                                        <CardContent sx={{ p: 2 }}>
                                            <Typography variant="caption" fontWeight={900} color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                                <Public sx={{ fontSize: 16 }} /> NETWORK CONTEXT
                                            </Typography>
                                            <Stack spacing={1}>
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                    <Typography variant="body2" fontWeight={700}>Origin Zone</Typography>
                                                    <Typography variant="caption" fontWeight={900}>{selectedUser.origin}</Typography>
                                                </Box>
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                    <Typography variant="body2" fontWeight={700}>Last Seen</Typography>
                                                    <Typography variant="caption" fontWeight={900}>{selectedUser.lastSeen}</Typography>
                                                </Box>
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                    <Typography variant="body2" fontWeight={700}>IP Address</Typography>
                                                    <Typography variant="caption" fontWeight={900} sx={{ fontFamily: 'var(--font-mono)' }}>192.168.1.1</Typography>
                                                </Box>
                                            </Stack>
                                        </CardContent>
                                    </Card>
                                </Grid>

                                <Grid item xs={12}>
                                    <Paper variant="outlined" sx={{ p: 2, bgcolor: 'var(--color-bg)' }}>
                                        <Typography variant="caption" fontWeight={900} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                            <History sx={{ fontSize: 16 }} /> IDENTITY AUDIT LOG
                                        </Typography>
                                        <Stack spacing={1}>
                                            {[
                                                { action: 'Session Initialized', time: '10:42:01', status: 'SUCCESS' },
                                                { action: 'Permission Scalar Update', time: 'Yesterday', status: 'ADMIN' },
                                                { action: 'MFA Heartbeat', time: '2 days ago', status: 'INFO' },
                                            ].map((log, i) => (
                                                <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', p: 1, borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                                                    <Typography variant="body2" fontWeight={700}>{log.action}</Typography>
                                                    <Typography variant="caption" color="text.secondary">{log.time}</Typography>
                                                </Box>
                                            ))}
                                        </Stack>
                                    </Paper>
                                </Grid>
                            </Grid>
                        </motion.div>
                    ) : (
                        <Box sx={{ h: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.5 }}>
                            <Typography variant="h6" fontWeight={800}>Select an identity to inspect</Typography>
                        </Box>
                    )}
                </Box>

                {/* ── Right: Permission Real Estate ── */}
                <Box sx={{
                    width: 320,
                    borderLeft: '1px solid var(--color-border)',
                    p: 2.5,
                    bgcolor: 'var(--color-bg)',
                    overflowY: 'auto'
                }}>
                    <Typography variant="caption" fontWeight={900} sx={{ mb: 3, display: 'block' }}>PERMISSION REAL ESTATE</Typography>

                    <Stack spacing={3}>
                        <Box>
                            <Typography variant="caption" fontWeight={800} sx={{ mb: 1, display: 'block' }}>PLATFORM CORE</Typography>
                            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                                {['READ', 'WRITE', 'SUDO', 'INSPECT'].map(p => (
                                    <Chip key={p} label={p} size="small" variant="outlined" sx={{ fontWeight: 900, fontSize: '0.6rem' }} />
                                ))}
                            </Stack>
                        </Box>

                        <Box>
                            <Typography variant="caption" fontWeight={800} sx={{ mb: 1, display: 'block' }}>RESOURCE DOMAINS</Typography>
                            <Stack spacing={1}>
                                {['INVENTORY', 'FINANCIALS', 'PERSONNEL'].map(d => (
                                    <Box key={d} sx={{ p: 1, bgcolor: 'var(--color-surface)', borderRadius: 1, border: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between' }}>
                                        <Typography variant="caption" fontWeight={900}>{d}</Typography>
                                        <Typography variant="caption" fontWeight={900} color="success.main">FULL</Typography>
                                    </Box>
                                ))}
                            </Stack>
                        </Box>

                        <Divider sx={{ my: 2 }} />

                        <Box sx={{ p: 2, bgcolor: '#000', borderRadius: 'var(--radius-lg)', color: '#fff' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                                <Terminal sx={{ color: 'primary.main', fontSize: 16 }} />
                                <Typography variant="caption" fontWeight={900}>RAW ACCESS TOKEN</Typography>
                            </Box>
                            <Typography variant="caption" sx={{ fontFamily: 'var(--font-mono)', opacity: 0.6, wordBreak: 'break-all' }}>
                                eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
                            </Typography>
                        </Box>

                        <Button fullWidth variant="outlined" startIcon={<History />} sx={{ fontWeight: 800 }}>Full Access Graph</Button>
                    </Stack>
                </Box>
            </Box>
        </Box>
    );
}
