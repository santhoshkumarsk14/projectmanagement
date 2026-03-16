import { useState, useEffect } from 'react';
import {
    Box, Typography, Grid, Card, CardContent, Chip, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow, Button, Avatar,
    LinearProgress, Divider, Stack, CircularProgress
} from '@mui/material';
import {
    Assignment, CheckCircle, Schedule, HealthAndSafety,
    EventNote, AttachMoney, Warning, Badge, CalendarToday,
    Flag
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import dashboardService from '../../services/dashboardService';

const MetricTile = ({ label, value, trend, icon: Icon, color }) => (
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

export default function EmployeeDashboard() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [dashData, setDashData] = useState(null);

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const data = await dashboardService.getDashboardData().catch(() => null);
            setDashData(data);
        } catch (e) {
            console.error('Failed to load dashboard:', e);
        } finally {
            setLoading(false);
        }
    };

    const tasks = dashData?.tasks || [];
    const announcements = dashData?.announcements || [];
    const certifications = dashData?.certifications || [];
    const shift = dashData?.shift || {};
    const payroll = dashData?.payroll || {};
    const leaveBalance = dashData?.leaveBalance || 0;
    const dutyProgress = dashData?.dutyProgress || 0;

    if (loading) {
        return (
            <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{
            flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden',
        }}>
            {/* ── Top Ribbon: Worker Vitality ── */}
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
                    <MetricTile label="Shift" value={shift.type || 'Day'} trend={shift.time || '—'} icon={Schedule} />
                    <MetricTile label="Duty Progress" value={`${dutyProgress}%`} icon={Assignment} />
                    <MetricTile label="Leave Balance" value={leaveBalance} trend="days remaining" icon={CalendarToday} />
                    <MetricTile label="PPE Status" value={dashData?.ppeStatus || 'N/A'} icon={HealthAndSafety} />
                </Stack>
            </Box>

            <Box sx={{ flex: 1, display: 'flex', gap: 2, p: 2, overflow: 'hidden', bgcolor: 'var(--color-bg)' }}>
                {/* ── Column 1: My Tasks ── */}
                <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, overflow: 'hidden' }}>
                    <Card variant="outlined" sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                        <Box sx={{ p: 2, borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="caption" fontWeight={900}>MY TASKS</Typography>
                            <Chip label={`${tasks.filter(t => t.status === 'COMPLETED' || t.status === 'DONE').length}/${tasks.length} Complete`} size="small" sx={{ fontWeight: 900, height: 18, fontSize: '0.6rem' }} />
                        </Box>
                        <TableContainer sx={{ flex: 1 }}>
                            <Table stickyHeader size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell sx={{ fontSize: '0.65rem', fontWeight: 900 }}>TASK</TableCell>
                                        <TableCell sx={{ fontSize: '0.65rem', fontWeight: 900 }}>STATUS</TableCell>
                                        <TableCell sx={{ fontSize: '0.65rem', fontWeight: 900 }}>DUE</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {tasks.length > 0 ? tasks.map((t, i) => (
                                        <TableRow key={t.id || i} hover>
                                            <TableCell>
                                                <Typography variant="body2" fontWeight={700}>{t.title || t.name}</Typography>
                                                <Typography variant="caption" color="text.secondary">{t.location || t.project || ''}</Typography>
                                            </TableCell>
                                            <TableCell>
                                                <Chip label={t.status} size="small" variant="outlined" sx={{ fontWeight: 800, fontSize: '0.55rem', height: 18 }} />
                                            </TableCell>
                                            <TableCell>
                                                <Typography variant="caption">{t.dueDate || t.due || '—'}</Typography>
                                            </TableCell>
                                        </TableRow>
                                    )) : (
                                        <TableRow><TableCell colSpan={3} align="center" sx={{ py: 4 }}><Typography variant="caption" color="text.secondary">No tasks assigned</Typography></TableCell></TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Card>
                </Box>

                {/* ── Column 2: Announcements & Pay ── */}
                <Box sx={{ width: 320, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {/* Announcements */}
                    <Card variant="outlined" sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <Box sx={{ p: 2, borderBottom: '1px solid var(--color-border)' }}>
                            <Typography variant="caption" fontWeight={900}>ANNOUNCEMENTS</Typography>
                        </Box>
                        <Box sx={{ flex: 1, overflow: 'auto', p: 0 }}>
                            {announcements.length > 0 ? announcements.map((a, i) => (
                                <Box key={i} sx={{ p: 2, borderBottom: '1px solid var(--color-border)' }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                                        {a.priority === 'HIGH' && <Flag sx={{ fontSize: 12, color: 'error.main' }} />}
                                        <Typography variant="body2" fontWeight={800}>{a.title}</Typography>
                                    </Box>
                                    <Typography variant="caption" color="text.secondary">{a.message || a.content}</Typography>
                                </Box>
                            )) : (
                                <Box sx={{ p: 4, textAlign: 'center' }}><Typography variant="caption" color="text.secondary">No announcements</Typography></Box>
                            )}
                        </Box>
                    </Card>

                    {/* Pay Summary */}
                    <Card variant="outlined" sx={{ p: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                            <AttachMoney sx={{ fontSize: 16, color: 'success.main' }} />
                            <Typography variant="caption" fontWeight={900}>PAY SUMMARY</Typography>
                        </Box>
                        {payroll.basePay != null ? (
                            <Stack spacing={1}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Typography variant="caption" color="text.secondary">Base Pay</Typography>
                                    <Typography variant="caption" fontWeight={800}>${payroll.basePay?.toLocaleString() || '—'}</Typography>
                                </Box>
                                {payroll.overtimePay != null && (
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <Typography variant="caption" color="text.secondary">OT Pay</Typography>
                                        <Typography variant="caption" fontWeight={800}>${payroll.overtimePay?.toLocaleString() || '0'}</Typography>
                                    </Box>
                                )}
                                <Divider />
                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Typography variant="body2" fontWeight={900}>Net Pay</Typography>
                                    <Typography variant="body2" fontWeight={900} color="success.main">${payroll.netPay?.toLocaleString() || '—'}</Typography>
                                </Box>
                            </Stack>
                        ) : (
                            <Typography variant="caption" color="text.secondary">No payroll data available</Typography>
                        )}
                    </Card>

                    {/* Certifications */}
                    <Card variant="outlined" sx={{ p: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                            <Badge sx={{ fontSize: 16, color: 'primary.main' }} />
                            <Typography variant="caption" fontWeight={900}>MY CERTIFICATIONS</Typography>
                        </Box>
                        {certifications.length > 0 ? certifications.map((c, i) => (
                            <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: 0.5, borderBottom: i < certifications.length - 1 ? '1px solid var(--color-border)' : 'none' }}>
                                <Box>
                                    <Typography variant="caption" fontWeight={700} display="block">{c.name}</Typography>
                                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.6rem' }}>Exp: {c.expiry || c.expiryDate || 'N/A'}</Typography>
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
