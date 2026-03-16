import { useState, useEffect } from 'react';
import {
    Box, Typography, Card, Chip, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow, Avatar,
    LinearProgress, Divider, Stack, CircularProgress, Button, Alert
} from '@mui/material';
import {
    Assignment, CheckCircle, Schedule, HealthAndSafety,
    AttachMoney, Warning, Badge, CalendarToday,
    Flag, Login, Logout, LocationOn
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import apiClient from '../../services/api';

const MetricTile = ({ label, value, trend, icon: Icon }) => (
    <Box sx={{ flex: 1, minWidth: 140 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
            <Icon sx={{ fontSize: 14, color: 'text.secondary' }} />
            <Typography variant="caption" fontWeight={800} color="text.secondary">{label.toUpperCase()}</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
            <Typography variant="h5" fontWeight={900}>{value}</Typography>
            {trend && <Typography variant="caption" fontWeight={900} color="success.main">{trend}</Typography>}
        </Box>
    </Box>
);

export default function WorkerDashboard() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [tasks, setTasks] = useState([]);
    const [attendance, setAttendance] = useState(null);
    const [payslip, setPayslip] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const [tasksRes, attendanceRes, payslipRes] = await Promise.all([
                apiClient.get('/tasks/my-tasks').catch(() => ({ data: [] })),
                apiClient.get('/worker/attendance/status').catch(() => ({ data: null })),
                apiClient.get('/worker/payslip').catch(() => ({ data: [] })),
            ]);
            setTasks(tasksRes.data || []);
            setAttendance(attendanceRes.data);
            const payslips = payslipRes.data || [];
            setPayslip(payslips.length > 0 ? payslips[0] : null);
        } catch (e) {
            console.error('Failed to load dashboard:', e);
            setError('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const handleCheckIn = async () => {
        try {
            await apiClient.post('/worker/attendance/check-in');
            loadData();
        } catch (e) {
            console.error('Check-in failed:', e);
        }
    };

    const handleCheckOut = async () => {
        try {
            await apiClient.post('/worker/attendance/check-out');
            loadData();
        } catch (e) {
            console.error('Check-out failed:', e);
        }
    };

    const completedTasks = tasks.filter(t => t.status === 'COMPLETED' || t.status === 'DONE').length;
    const dutyProgress = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;
    const isCheckedIn = attendance?.checkedIn || attendance?.status === 'CHECKED_IN';

    if (loading) {
        return (
            <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {/* ── Top Ribbon ── */}
            <Box sx={{
                p: 2, px: 3, display: 'flex',
                bgcolor: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)',
                gap: 4, alignItems: 'center'
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, pr: 4, borderRight: '1px solid var(--color-border)' }}>
                    <Avatar sx={{ width: 40, height: 40, background: 'linear-gradient(135deg, #3B82F6, #6366F1)' }}>
                        {user?.firstName?.[0] || 'W'}
                    </Avatar>
                    <Box>
                        <Typography variant="overline" sx={{ fontWeight: 900, lineHeight: 1, display: 'block' }}>WORKER DASHBOARD</Typography>
                        <Typography variant="h6" fontWeight={900} sx={{ lineHeight: 1 }}>{user?.firstName || 'Worker'} {user?.lastName || ''}</Typography>
                    </Box>
                </Box>

                <Stack direction="row" spacing={4} sx={{ flex: 1 }}>
                    <MetricTile label="Tasks" value={`${completedTasks}/${tasks.length}`} trend="assigned" icon={Assignment} />
                    <MetricTile label="Progress" value={`${dutyProgress}%`} icon={Schedule} />
                    <MetricTile label="Status" value={isCheckedIn ? 'On Site' : 'Off Site'} icon={LocationOn} />
                    <MetricTile label="PPE" value={attendance?.ppeStatus || 'N/A'} icon={HealthAndSafety} />
                </Stack>

                {/* Quick Check-in/out */}
                <Box>
                    {!isCheckedIn ? (
                        <Button variant="contained" size="small" startIcon={<Login />} onClick={handleCheckIn}
                            sx={{ fontWeight: 800, textTransform: 'none' }}>
                            Check In
                        </Button>
                    ) : (
                        <Button variant="outlined" size="small" startIcon={<Logout />} onClick={handleCheckOut}
                            sx={{ fontWeight: 800, textTransform: 'none' }}>
                            Check Out
                        </Button>
                    )}
                </Box>
            </Box>

            {error && <Alert severity="error" sx={{ mx: 2, mt: 1 }}>{error}</Alert>}

            <Box sx={{ flex: 1, display: 'flex', gap: 2, p: 2, overflow: 'hidden', bgcolor: 'var(--color-bg)' }}>
                {/* ── Column 1: My Tasks ── */}
                <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, overflow: 'hidden' }}>
                    <Card variant="outlined" sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                        <Box sx={{ p: 2, borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="caption" fontWeight={900}>MY TASKS</Typography>
                            <Chip label={`${completedTasks}/${tasks.length} Complete`} size="small" sx={{ fontWeight: 900, height: 18, fontSize: '0.6rem' }} />
                        </Box>
                        {tasks.length > 0 && (
                            <Box sx={{ px: 2, py: 1 }}>
                                <LinearProgress variant="determinate" value={dutyProgress} sx={{ height: 6, borderRadius: 3 }} />
                            </Box>
                        )}
                        <TableContainer sx={{ flex: 1 }}>
                            <Table stickyHeader size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell sx={{ fontSize: '0.65rem', fontWeight: 900 }}>TASK</TableCell>
                                        <TableCell sx={{ fontSize: '0.65rem', fontWeight: 900 }}>PRIORITY</TableCell>
                                        <TableCell sx={{ fontSize: '0.65rem', fontWeight: 900 }}>STATUS</TableCell>
                                        <TableCell sx={{ fontSize: '0.65rem', fontWeight: 900 }}>DUE</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {tasks.map((t, i) => (
                                        <TableRow key={t.id || i} hover>
                                            <TableCell>
                                                <Typography variant="body2" fontWeight={700}>{t.title || t.name}</Typography>
                                                <Typography variant="caption" color="text.secondary">{t.projectName || t.location || ''}</Typography>
                                            </TableCell>
                                            <TableCell>
                                                <Chip label={t.priority || 'NORMAL'} size="small" variant="outlined"
                                                    color={t.priority === 'HIGH' || t.priority === 'URGENT' ? 'error' : 'default'}
                                                    sx={{ fontWeight: 800, fontSize: '0.55rem', height: 18 }} />
                                            </TableCell>
                                            <TableCell>
                                                <Chip label={t.status} size="small" variant="outlined"
                                                    color={t.status === 'COMPLETED' || t.status === 'DONE' ? 'success' : 'default'}
                                                    sx={{ fontWeight: 800, fontSize: '0.55rem', height: 18 }} />
                                            </TableCell>
                                            <TableCell>
                                                <Typography variant="caption">{t.dueDate || '—'}</Typography>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {tasks.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                                                <Typography variant="caption" color="text.secondary">No tasks assigned</Typography>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Card>
                </Box>

                {/* ── Column 2: Attendance & Pay ── */}
                <Box sx={{ width: 320, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {/* Attendance Today */}
                    <Card variant="outlined" sx={{ p: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                            <CalendarToday sx={{ fontSize: 16, color: 'primary.main' }} />
                            <Typography variant="caption" fontWeight={900}>TODAY'S ATTENDANCE</Typography>
                        </Box>
                        <Stack spacing={1}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant="caption" color="text.secondary">Check In</Typography>
                                <Typography variant="caption" fontWeight={800}>{attendance?.checkInTime || '—'}</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant="caption" color="text.secondary">Check Out</Typography>
                                <Typography variant="caption" fontWeight={800}>{attendance?.checkOutTime || '—'}</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant="caption" color="text.secondary">Hours Today</Typography>
                                <Typography variant="caption" fontWeight={800}>{attendance?.hoursWorked || '0'}h</Typography>
                            </Box>
                        </Stack>
                    </Card>

                    {/* Pay Summary */}
                    <Card variant="outlined" sx={{ p: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                            <AttachMoney sx={{ fontSize: 16, color: 'success.main' }} />
                            <Typography variant="caption" fontWeight={900}>LATEST PAYSLIP</Typography>
                        </Box>
                        {payslip ? (
                            <Stack spacing={1}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Typography variant="caption" color="text.secondary">Period</Typography>
                                    <Typography variant="caption" fontWeight={800}>{payslip.period || payslip.month || '—'}</Typography>
                                </Box>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Typography variant="caption" color="text.secondary">Base Pay</Typography>
                                    <Typography variant="caption" fontWeight={800}>${payslip.basePay?.toLocaleString() || '—'}</Typography>
                                </Box>
                                {payslip.overtimePay != null && (
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <Typography variant="caption" color="text.secondary">OT Pay</Typography>
                                        <Typography variant="caption" fontWeight={800}>${payslip.overtimePay?.toLocaleString() || '0'}</Typography>
                                    </Box>
                                )}
                                <Divider />
                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Typography variant="body2" fontWeight={900}>Net Pay</Typography>
                                    <Typography variant="body2" fontWeight={900} color="success.main">${payslip.netPay?.toLocaleString() || '—'}</Typography>
                                </Box>
                            </Stack>
                        ) : (
                            <Typography variant="caption" color="text.secondary">No payslip data available</Typography>
                        )}
                    </Card>

                    {/* Certifications / Documents */}
                    <Card variant="outlined" sx={{ p: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                            <Badge sx={{ fontSize: 16, color: 'primary.main' }} />
                            <Typography variant="caption" fontWeight={900}>MY CERTIFICATIONS</Typography>
                        </Box>
                        {payslip?.certifications?.length > 0 ? payslip.certifications.map((c, i) => (
                            <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 0.5, borderBottom: i < payslip.certifications.length - 1 ? '1px solid var(--color-border)' : 'none' }}>
                                <Box>
                                    <Typography variant="caption" fontWeight={700} display="block">{c.name}</Typography>
                                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.6rem' }}>Exp: {c.expiryDate || 'N/A'}</Typography>
                                </Box>
                                {c.status === 'VALID' || c.status === 'ACTIVE' ? <CheckCircle sx={{ color: 'success.main', fontSize: 14 }} /> : <Warning sx={{ color: 'warning.main', fontSize: 14 }} />}
                            </Box>
                        )) : (
                            <Typography variant="caption" color="text.secondary">No certifications on file</Typography>
                        )}
                    </Card>
                </Box>
            </Box>
        </Box>
    );
}
