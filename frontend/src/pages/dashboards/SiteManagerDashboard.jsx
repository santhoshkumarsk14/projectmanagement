import { useState, useEffect } from 'react';
import {
    Box, Typography, Grid, Card, CardContent, Chip, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow, Button, Avatar,
    LinearProgress, Divider, Checkbox, FormControlLabel, IconButton,
    Tooltip, TextField, Snackbar, Alert, Stack, List, ListItem, ListItemAvatar, ListItemText,
    CircularProgress
} from '@mui/material';
import {
    Engineering, People, CheckCircle, Warning, Assignment,
    WbSunny, Cloud, Grain, Thunderstorm, Construction,
    Schedule, LocalShipping, HealthAndSafety, EventNote,
    Add, Edit, Visibility, ArrowForward, Flag, Speed,
    PrecisionManufacturing, Explore, Security, Thermostat,
    Air, WaterDrop, FilterList, MoreVert
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { STATUS_CONFIG } from '../../config/constants';
import dashboardService from '../../services/dashboardService';
import attendanceService from '../../services/attendanceService';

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

export default function SiteManagerDashboard() {
    const { user } = useAuth();
    const [snackbar, setSnackbar] = useState({ open: false, message: '' });
    const [loading, setLoading] = useState(true);
    const [dashData, setDashData] = useState(null);
    const [workers, setWorkers] = useState([]);
    const [tasks, setTasks] = useState([]);

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        try {
            setLoading(true);
            const [stats, activity] = await Promise.all([
                dashboardService.getDashboardStats().catch(() => null),
                dashboardService.getRecentActivity(10).catch(() => [])
            ]);
            setDashData(stats);
            // Extract worker and task info from dashboard data if available
            if (stats) {
                setWorkers(stats.todayAttendance || []);
                setTasks(stats.activeTasks || []);
            }
        } catch (e) {
            console.error('Failed to load dashboard:', e);
        } finally {
            setLoading(false);
        }
    };

    const presentCount = workers.filter(w => w.status === 'PRESENT').length;
    const totalWorkers = workers.length || 1;
    const presencePercent = Math.round((presentCount / totalWorkers) * 100);
    const ppeCompliant = workers.filter(w => w.ppe !== false).length;
    const ppePercent = totalWorkers > 0 ? Math.round((ppeCompliant / totalWorkers) * 100) : 0;
    const siteName = dashData?.projectName || user?.projectName || 'Site Dashboard';

    if (loading) {
        return (
            <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
        }}>
            {/* ── Top Ribbon: Field Telemetry ── */}
            <Box sx={{
                p: 2, px: 3,
                display: 'flex',
                bgcolor: 'var(--color-surface)',
                borderBottom: '1px solid var(--color-border)',
                gap: 4,
                alignItems: 'center'
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, pr: 4, borderRight: '1px solid var(--color-border)' }}>
                    <Box sx={{ p: 1, bgcolor: 'warning.main', borderRadius: 'var(--radius-sm)' }}>
                        <Explore sx={{ color: '#000', fontSize: 20 }} />
                    </Box>
                    <Box>
                        <Typography variant="overline" sx={{ fontWeight: 900, lineHeight: 1, display: 'block' }}>FIELD COMMAND</Typography>
                        <Typography variant="h6" fontWeight={900} sx={{ lineHeight: 1 }}>{siteName}</Typography>
                    </Box>
                </Box>

                <Stack direction="row" spacing={4} sx={{ flex: 1 }}>
                    <MetricTile label="Presence" value={`${presencePercent}%`} trend={presentCount > 0 ? `${presentCount} on-site` : '0'} icon={People} />
                    <MetricTile label="PPE Compliance" value={`${ppePercent}%`} trend={ppePercent >= 90 ? 'OPTIMAL' : `${ppeCompliant}/${totalWorkers}`} icon={HealthAndSafety} />
                    <MetricTile label="Active Tasks" value={tasks.length} trend={`${tasks.filter(t => t.status === 'IN_PROGRESS').length} in progress`} icon={Assignment} />
                    <MetricTile label="Active Hazards" value={dashData?.activeHazards || 0} trend={dashData?.activeHazards === 0 ? 'NONE' : 'ALERT'} icon={Warning} />
                </Stack>

                <Stack direction="row" spacing={1.5}>
                    <Button variant="outlined" startIcon={<EventNote />} sx={{ fontWeight: 800 }}>Site Log</Button>
                    <Button variant="contained" startIcon={<Add />} sx={{ fontWeight: 800 }}>New Task</Button>
                </Stack>
            </Box>

            <Box sx={{ flex: 1, display: 'flex', gap: 2, p: 2, overflow: 'hidden', bgcolor: 'var(--color-bg)' }}>
                {/* ── Column 1: Workforce Stream ── */}
                <Box sx={{ width: 340, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Typography variant="caption" fontWeight={900}>WORKFORCE LIVE FEED</Typography>
                    <Card variant="outlined" sx={{ flex: 1, display: 'flex', flexDirection: 'column', bgcolor: 'var(--color-surface)' }}>
                        <Box sx={{ p: 2, borderBottom: '1px solid var(--color-border)' }}>
                            <TextField fullWidth size="small" placeholder="Find worker..." />
                        </Box>
                        <List sx={{ flex: 1, overflow: 'auto', p: 0 }}>
                            {workers.length > 0 ? workers.map((w, i) => (
                                <ListItem key={w.id || i} sx={{ borderBottom: '1px solid var(--color-border)', py: 1.5 }}>
                                    <ListItemAvatar><Avatar sx={{ width: 32, height: 32, fontSize: '0.7rem' }}>{w.name?.[0] || w.employeeName?.[0] || '?'}</Avatar></ListItemAvatar>
                                    <ListItemText
                                        primary={<Typography variant="body2" fontWeight={800}>{w.name || w.employeeName || 'Unknown'}</Typography>}
                                        secondary={<Typography variant="caption" color="text.secondary">{w.role || w.position || 'Worker'} • {w.checkIn || w.clockInTime || '-'}</Typography>}
                                    />
                                    {w.status === 'PRESENT' ? <CheckCircle sx={{ color: 'success.main', fontSize: 16 }} /> : <Warning sx={{ color: 'error.main', fontSize: 16 }} />}
                                </ListItem>
                            )) : (
                                <Box sx={{ p: 4, textAlign: 'center' }}>
                                    <Typography variant="caption" color="text.secondary">No attendance data for today</Typography>
                                </Box>
                            )}
                        </List>
                    </Card>
                </Box>

                {/* ── Column 2: Task Orchestration ── */}
                <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, overflow: 'hidden' }}>
                    <Box sx={{ display: 'flex', gap: 2, height: 120 }}>
                        <Card variant="outlined" sx={{ flex: 1, p: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Speed sx={{ fontSize: 32, color: 'primary.main' }} />
                            <Box>
                                <Typography variant="h4" fontWeight={900}>{dashData?.overallProgress || 0}%</Typography>
                                <Typography variant="caption" fontWeight={800} color="text.secondary">OVERALL PROGRESS</Typography>
                            </Box>
                        </Card>
                        <Card variant="outlined" sx={{ flex: 1, p: 2, display: 'flex', alignItems: 'center', gap: 2, bgcolor: 'rgba(239, 68, 68, 0.05)' }}>
                            <PrecisionManufacturing sx={{ fontSize: 32, color: 'error.main' }} />
                            <Box>
                                <Typography variant="h4" fontWeight={900}>{dashData?.bottleneckAlerts || 0}</Typography>
                                <Typography variant="caption" fontWeight={800} color="error.main">BOTTLENECK ALERTS</Typography>
                            </Box>
                        </Card>
                    </Box>

                    <Card variant="outlined" sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <Box sx={{ p: 2, borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="caption" fontWeight={900}>TASK ORCHESTRATION</Typography>
                            <Chip label="TODAY" size="small" sx={{ fontWeight: 900, height: 18, fontSize: '0.6rem' }} />
                        </Box>
                        <TableContainer sx={{ flex: 1 }}>
                            <Table stickyHeader size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell sx={{ fontSize: '0.65rem', fontWeight: 900 }}>TASK</TableCell>
                                        <TableCell sx={{ fontSize: '0.65rem', fontWeight: 900 }}>PRIORITY</TableCell>
                                        <TableCell sx={{ fontSize: '0.65rem', fontWeight: 900 }}>PROGRESS</TableCell>
                                        <TableCell sx={{ fontSize: '0.65rem', fontWeight: 900 }}>STATUS</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {tasks.length > 0 ? tasks.map((t, i) => (
                                        <TableRow key={t.id || i} hover>
                                            <TableCell sx={{ py: 1.5 }}>
                                                <Typography variant="body2" fontWeight={800}>{t.title || t.task || t.name}</Typography>
                                            </TableCell>
                                            <TableCell><Chip label={t.priority || 'MEDIUM'} size="small" sx={{ fontWeight: 900, fontSize: '0.6rem', height: 18 }} color={t.priority === 'CRITICAL' ? 'error' : 'default'} /></TableCell>
                                            <TableCell sx={{ width: 120 }}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <LinearProgress variant="determinate" value={t.progress || 0} sx={{ flex: 1, height: 4, borderRadius: 2 }} />
                                                    <Typography variant="caption" fontWeight={900}>{t.progress || 0}%</Typography>
                                                </Box>
                                            </TableCell>
                                            <TableCell><Chip label={t.status || 'PENDING'} size="small" variant="outlined" sx={{ fontWeight: 800, fontSize: '0.55rem', height: 18 }} /></TableCell>
                                        </TableRow>
                                    )) : (
                                        <TableRow>
                                            <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                                                <Typography variant="caption" color="text.secondary">No active tasks</Typography>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Card>
                </Box>

                {/* ── Column 3: Safety & Compliance ── */}
                <Box sx={{ width: 320, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Typography variant="caption" fontWeight={900}>SAFETY ARCHITECTURE</Typography>
                    <Stack spacing={2} sx={{ flex: 1 }}>
                        <Card variant="outlined" sx={{ p: 2 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                                <Security sx={{ fontSize: 16, color: 'success.main' }} />
                                <Typography variant="caption" fontWeight={900}>COMPLIANCE STATUS</Typography>
                            </Box>
                            <Stack spacing={1}>
                                {(dashData?.safetyChecklist || [
                                    { item: 'Toolbox Talk', status: 'PENDING' },
                                    { item: 'PPE Compliance', status: 'PENDING' },
                                    { item: 'Scaffold Inspection', status: 'PENDING' },
                                ]).map((s, i) => (
                                    <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1, borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}>
                                        <Box>
                                            <Typography variant="caption" fontWeight={800} display="block">{s.item}</Typography>
                                            {s.time && <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.6rem' }}>Target: {s.time}</Typography>}
                                        </Box>
                                        {s.status === 'DONE' ? <CheckCircle sx={{ color: 'success.main', fontSize: 16 }} /> : <Schedule sx={{ color: 'warning.main', fontSize: 16 }} />}
                                    </Box>
                                ))}
                            </Stack>
                        </Card>

                        <Card variant="outlined" sx={{ p: 2, flex: 1, display: 'flex', flexDirection: 'column' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                                <LocalShipping sx={{ fontSize: 16, color: 'info.main' }} />
                                <Typography variant="caption" fontWeight={900}>LOGISTICS FLOW</Typography>
                            </Box>
                            <List dense sx={{ overflow: 'auto', flex: 1, p: 0 }}>
                                {(dashData?.logistics || []).length > 0 ? (dashData.logistics).map((l, i) => (
                                    <ListItem key={i} sx={{ px: 0, py: 1, borderBottom: '1px solid var(--color-border)' }}>
                                        <ListItemText
                                            primary={<Typography variant="caption" fontWeight={800}>{l.item}</Typography>}
                                            secondary={<Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>ETA: {l.eta} • {l.status}</Typography>}
                                        />
                                    </ListItem>
                                )) : (
                                    <Box sx={{ py: 3, textAlign: 'center' }}>
                                        <Typography variant="caption" color="text.secondary">No pending deliveries</Typography>
                                    </Box>
                                )}
                            </List>
                        </Card>
                    </Stack>
                </Box>
            </Box>

            <Snackbar open={snackbar.open} autoHideDuration={2000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
                <Alert severity="success" variant="filled">{snackbar.message}</Alert>
            </Snackbar>
        </Box>
    );
}
