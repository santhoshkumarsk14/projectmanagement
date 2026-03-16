import { useState, useEffect } from 'react';
import {
    TableCell, TableContainer, TableHead, TableRow, LinearProgress,
    Avatar, Button, Divider, IconButton, Tooltip, CircularProgress,
    Box, Grid, Card, CardContent, Chip, Typography, Table, TableBody,
    Stack, List, ListItem, ListItemAvatar, ListItemText
} from '@mui/material';
import {
    People, PersonAdd, EventBusy, Warning, Business, CheckCircle,
    Schedule, TrendingUp, Visibility, ThumbUp, ThumbDown, Refresh,
    School, VerifiedUser, Security, Badge, MoreVert, FilterList,
    SwapHoriz, EscalatorWarning
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import employeeService from '../../services/employeeService';
import projectService from '../../services/projectService';
import dashboardService from '../../services/dashboardService';

const MetricTile = ({ label, value, trend, icon: Icon, color }) => (
    <Box sx={{ flex: 1, minWidth: 140 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
            <Icon sx={{ fontSize: 14, color: 'text.secondary' }} />
            <Typography variant="caption" fontWeight={800} color="text.secondary">{label.toUpperCase()}</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
            <Typography variant="h5" fontWeight={900}>{value}</Typography>
            {trend && <Typography variant="caption" fontWeight={900} color={trend.startsWith('+') ? 'success.main' : 'error.main'}>{trend}</Typography>}
        </Box>
    </Box>
);

export default function HRDashboard() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState(null);
    const [leaveQueue, setLeaveQueue] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [activities, setActivities] = useState([]);
    const [projects, setProjects] = useState([]);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const [statsRes, leaveRes, alertsRes, activityRes, projectRes] = await Promise.all([
                employeeService.getEmployeeStats(),
                employeeService.getLeaveRequests(),
                dashboardService.getAlerts(),
                dashboardService.getRecentActivity(),
                projectService.getAllProjects()
            ]);
            setStats(statsRes);
            setLeaveQueue(leaveRes || []);
            setAlerts(alertsRes || []);
            setActivities(activityRes || []);
            setProjects(Array.isArray(projectRes) ? projectRes : (projectRes?.content || []));
        } catch (error) {
            console.error("Failed to load HR dashboard data", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return (
        <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CircularProgress size={40} thickness={4} />
        </Box>
    );

    return (
        <Box sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
        }}>
            {/* ── Top Ribbon: Human Capital Vitality ── */}
            <Box sx={{
                p: 2, px: 3,
                display: 'flex',
                bgcolor: 'var(--color-surface)',
                borderBottom: '1px solid var(--color-border)',
                gap: 4,
                alignItems: 'center'
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, pr: 4, borderRight: '1px solid var(--color-border)' }}>
                    <Box sx={{ p: 1, bgcolor: 'primary.main', borderRadius: 'var(--radius-sm)' }}>
                        <People sx={{ color: '#fff', fontSize: 20 }} />
                    </Box>
                    <Box>
                        <Typography variant="overline" sx={{ fontWeight: 900, lineHeight: 1, display: 'block' }}>HUMAN CAPITAL</Typography>
                        <Typography variant="h6" fontWeight={900} sx={{ lineHeight: 1 }}>Global Workforce</Typography>
                    </Box>
                </Box>

                <Stack direction="row" spacing={4} sx={{ flex: 1 }}>
                    <MetricTile label="Total Workforce" value={stats?.totalEmployees || 48} trend="+2%" icon={People} />
                    <MetricTile label="Active Presence" value={`${Math.round((stats?.activeEmployees / stats?.totalEmployees) * 100) || 88}%`} trend="OPTIMAL" icon={VerifiedUser} />
                    <MetricTile label="Leave Rate" value={`${stats?.onLeave || 4}`} trend="NOMINAL" icon={EventBusy} />
                    <MetricTile label="Compliance" value="96%" trend="+1%" icon={VerifiedUser} />
                </Stack>

                <Stack direction="row" spacing={1.5}>
                    <Button variant="outlined" startIcon={<Refresh />} onClick={loadData} sx={{ fontWeight: 800 }}>Refresh</Button>
                    <Button variant="contained" startIcon={<PersonAdd />} sx={{ fontWeight: 800 }}>Hire Member</Button>
                </Stack>
            </Box>

            <Box sx={{ flex: 1, display: 'flex', gap: 2, p: 2, overflow: 'hidden', bgcolor: 'var(--color-bg)' }}>
                {/* ── Column 1: Talent Pulse ── */}
                <Box sx={{ width: 340, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Typography variant="caption" fontWeight={900}>TALENT PIPELINE & VITALITY</Typography>

                    <Card variant="outlined" sx={{ p: 2, bgcolor: 'var(--color-surface)' }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                            <Typography variant="caption" fontWeight={900}>ONBOARDING BRIDGE</Typography>
                            <Chip label="12 IN FLOW" size="small" sx={{ height: 16, fontSize: '0.6rem', fontWeight: 900 }} />
                        </Box>
                        <Stack spacing={1}>
                            <Box>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                    <Typography variant="caption" fontWeight={800}>Vetting Stage</Typography>
                                    <Typography variant="caption" fontWeight={800}>5</Typography>
                                </Box>
                                <LinearProgress variant="determinate" value={40} sx={{ height: 4, borderRadius: 2 }} color="info" />
                            </Box>
                            <Box>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                    <Typography variant="caption" fontWeight={800}>Offer Response</Typography>
                                    <Typography variant="caption" fontWeight={800}>3</Typography>
                                </Box>
                                <LinearProgress variant="determinate" value={25} sx={{ height: 4, borderRadius: 2 }} color="success" />
                            </Box>
                        </Stack>
                    </Card>

                    <Card variant="outlined" sx={{ flex: 1, display: 'flex', flexDirection: 'column', bgcolor: 'var(--color-surface)' }}>
                        <Box sx={{ p: 2, borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="caption" fontWeight={900}>CERTIFICATION ALERTS</Typography>
                            <Warning sx={{ fontSize: 14, color: 'error.main' }} />
                        </Box>
                        <List sx={{ flex: 1, overflow: 'auto', p: 0 }}>
                            {alerts.map(a => (
                                <ListItem key={a.id} sx={{ borderBottom: '1px solid var(--color-border)', py: 1.5 }}>
                                    <ListItemAvatar>
                                        <Avatar sx={{ width: 32, height: 32, bgcolor: a.type === 'ERROR' ? 'error.lighter' : 'warning.lighter' }}>
                                            <VerifiedUser sx={{ fontSize: 16, color: a.type === 'ERROR' ? 'error.main' : 'warning.main' }} />
                                        </Avatar>
                                    </ListItemAvatar>
                                    <ListItemText
                                        primary={<Typography variant="body2" fontWeight={800}>{a.title}</Typography>}
                                        secondary={<Typography variant="caption" color="text.secondary">{a.message}</Typography>}
                                    />
                                </ListItem>
                            ))}
                        </List>
                    </Card>
                </Box>

                {/* ── Column 2: Workforce Stream ── */}
                <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, overflow: 'hidden' }}>
                    <Card variant="outlined" sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <Box sx={{ p: 2, borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="caption" fontWeight={900}>GLOBAL LEAVE QUEUE</Typography>
                            <Chip label={`${leaveQueue.filter(l => l.status === 'PENDING').length} ACTION REQUIRED`} color="warning" size="small" sx={{ fontWeight: 900, height: 18, fontSize: '0.6rem' }} />
                        </Box>
                        <TableContainer sx={{ flex: 1 }}>
                            <Table stickyHeader size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell sx={{ fontSize: '0.65rem', fontWeight: 900 }}>MEMBER</TableCell>
                                        <TableCell sx={{ fontSize: '0.65rem', fontWeight: 900 }}>CATEGORY</TableCell>
                                        <TableCell sx={{ fontSize: '0.65rem', fontWeight: 900 }}>DURATION</TableCell>
                                        <TableCell sx={{ fontSize: '0.65rem', fontWeight: 900 }}>STATUS</TableCell>
                                        <TableCell sx={{ fontSize: '0.65rem', fontWeight: 900 }} align="right">ACTION</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {leaveQueue.map(l => (
                                        <TableRow key={l.id} hover>
                                            <TableCell>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                                    <Avatar sx={{ width: 28, height: 28, fontSize: '0.7rem' }}>{l.employeeName?.[0]}</Avatar>
                                                    <Typography variant="body2" fontWeight={800}>{l.employeeName}</Typography>
                                                </Box>
                                            </TableCell>
                                            <TableCell><Chip label={l.leaveType} size="small" sx={{ fontWeight: 800, fontSize: '0.65rem', height: 20 }} /></TableCell>
                                            <TableCell>
                                                <Typography variant="body2" fontWeight={800}>{l.totalDays} Days</Typography>
                                                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', fontSize: '0.6rem' }}>Starts {new Date(l.startDate).toLocaleDateString()}</Typography>
                                            </TableCell>
                                            <TableCell>
                                                <Chip label={l.status} size="small" color={l.status === 'PENDING' ? 'warning' : 'success'} sx={{ fontWeight: 900, fontSize: '0.6rem', height: 18 }} />
                                            </TableCell>
                                            <TableCell align="right">
                                                <IconButton size="small"><MoreVert sx={{ fontSize: 16 }} /></IconButton>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Card>

                    <Box sx={{ height: 200, display: 'flex', gap: 2 }}>
                        <Card variant="outlined" sx={{ flex: 1, p: 2 }}>
                            <Typography variant="caption" fontWeight={900} sx={{ mb: 1.5, display: 'block' }}>SKILL ARCHITECTURE</Typography>
                            <Stack spacing={1.5}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <Badge badgeContent="9" color="primary" sx={{ '& .MuiBadge-badge': { fontWeight: 900, fontSize: '0.6rem' } }}>
                                        <Engineering sx={{ color: 'text.secondary' }} />
                                    </Badge>
                                    <Box sx={{ flex: 1 }}>
                                        <Typography variant="caption" fontWeight={800} display="block">Mechanical Engineering</Typography>
                                        <LinearProgress variant="determinate" value={65} sx={{ height: 4, borderRadius: 2 }} />
                                    </Box>
                                </Box>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <Badge badgeContent="14" color="secondary" sx={{ '& .MuiBadge-badge': { fontWeight: 900, fontSize: '0.6rem' } }}>
                                        <Security sx={{ color: 'text.secondary' }} />
                                    </Badge>
                                    <Box sx={{ flex: 1 }}>
                                        <Typography variant="caption" fontWeight={800} display="block">Safety Officers</Typography>
                                        <LinearProgress variant="determinate" value={82} sx={{ height: 4, borderRadius: 2 }} />
                                    </Box>
                                </Box>
                            </Stack>
                        </Card>
                        <Card variant="outlined" sx={{ flex: 1, p: 2, bgcolor: 'primary.main', color: '#fff' }}>
                            <TrendingUp sx={{ fontSize: 24, mb: 1 }} />
                            <Typography variant="h5" fontWeight={900}>+4.2%</Typography>
                            <Typography variant="caption" fontWeight={800} sx={{ opacity: 0.8 }}>RETENTION VELOCITY</Typography>
                            <Box sx={{ mt: 2, height: 40, bgcolor: 'rgba(255,255,255,0.1)', borderRadius: 1 }} />
                        </Card>
                    </Box>
                </Box>

                {/* ── Column 3: System Deployment ── */}
                <Box sx={{ width: 360, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Typography variant="caption" fontWeight={900}>DEPLOYMENT STREAMS</Typography>

                    <Card variant="outlined" sx={{ p: 2 }}>
                        <Typography variant="caption" fontWeight={900} sx={{ mb: 1.5, display: 'block' }}>PROJECT ALLOCATION</Typography>
                        <Stack spacing={1.5}>
                            {projects.slice(0, 4).map(p => (
                                <Box key={p.id}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                        <Typography variant="caption" fontWeight={800}>{p.name}</Typography>
                                        <Typography variant="caption" fontWeight={800}>{Math.floor(Math.random() * 20) + 5} PAX</Typography>
                                    </Box>
                                    <LinearProgress variant="determinate" value={Math.floor(Math.random() * 60) + 20} sx={{ height: 6, borderRadius: 3, bgcolor: 'rgba(0,0,0,0.05)' }} />
                                </Box>
                            ))}
                        </Stack>
                    </Card>

                    <Card variant="outlined" sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <Box sx={{ p: 2, borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="caption" fontWeight={900}>SYSTEM ACTIVITY</Typography>
                            <Refresh sx={{ fontSize: 14, color: 'text.secondary' }} />
                        </Box>
                        <List dense sx={{ overflow: 'auto', flex: 1, p: 0 }}>
                            {activities.map(a => (
                                <ListItem key={a.id} sx={{ borderBottom: '1px solid var(--color-border)', py: 1 }}>
                                    <ListItemText
                                        primary={<Typography variant="caption" fontWeight={800}>{a.description}</Typography>}
                                        secondary={<Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>{new Date(a.timestamp).toLocaleTimeString()}</Typography>}
                                    />
                                </ListItem>
                            ))}
                        </List>
                    </Card>

                    <Box sx={{ p: 2, bgcolor: 'var(--color-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                            <School sx={{ fontSize: 16, color: 'primary.main' }} />
                            <Typography variant="caption" fontWeight={900}>TRAINING MODULES</Typography>
                        </Box>
                        <Typography variant="body2" fontWeight={700}>Q1 Safety Refresh</Typography>
                        <Typography variant="caption" color="text.secondary">84% of field engineers completed.</Typography>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}
