import { useState, useEffect } from 'react';
import {
    Typography, Box, Card, CardContent, Grid, Divider,
    Chip, Button, LinearProgress, Stack, CircularProgress
} from '@mui/material';
import {
    People, Business, Security, VerifiedUser, Warning,
    Add, Terminal, Speed, Hub,
    TrendingUp, SettingsOutlined,
    DeveloperBoard, CloudQueue, Lan
} from '@mui/icons-material';
import superAdminService from '../../services/superAdminService';
import userService from '../../services/userService';
import auditLogService from '../../services/auditLogService';

const MetricTile = ({ label, value, trend, icon: Icon }) => (
    <Box sx={{ flex: 1, minWidth: 160 }}>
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

export default function AdminDashboardPage() {
    const [loading, setLoading] = useState(true);
    const [insights, setInsights] = useState(null);
    const [recentLogs, setRecentLogs] = useState([]);

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const [insightsData, logsData] = await Promise.all([
                superAdminService.getInsights().catch(() => null),
                auditLogService.getTenantAuditLogs(0, 5).catch(() => [])
            ]);
            setInsights(insightsData);
            setRecentLogs(Array.isArray(logsData) ? logsData : logsData?.content || []);
        } catch (error) {
            console.error('Failed to load admin dashboard:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CircularProgress />
            </Box>
        );
    }

    const totalCompanies = insights?.totalCompanies || 0;
    const activeCompanies = insights?.activeCompanies || 0;
    const totalUsers = insights?.totalUsers || 0;
    const planDist = insights?.planDistribution || {};

    return (
        <Box sx={{
            height: 'calc(100vh - 64px)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            p: 2,
            gap: 2,
            bgcolor: 'var(--color-bg)'
        }}>
            {/* ── Top Ribbon: Platform Metrics ── */}
            <Box sx={{
                p: 2, px: 3,
                bgcolor: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-lg)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 4, flex: 1 }}>
                    <Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Terminal sx={{ fontSize: 18, color: 'var(--color-primary)' }} />
                            <Typography variant="overline" sx={{ fontWeight: 900, color: 'var(--color-primary)' }}>PO COMMAND BRIDGE</Typography>
                        </Box>
                        <Typography variant="h5" fontWeight={900}>Operations Overview</Typography>
                    </Box>
                    <Divider orientation="vertical" flexItem sx={{ mx: 1 }} />
                    <MetricTile label="Total Tenants" value={totalCompanies} trend={activeCompanies > 0 ? `${activeCompanies} active` : undefined} icon={Business} />
                    <MetricTile label="Global Users" value={totalUsers.toLocaleString()} icon={People} />
                    <MetricTile label="Active Plans" value={Object.keys(planDist).length} icon={Speed} />
                </Box>
                <Stack direction="row" spacing={1.5}>
                    <Button variant="outlined" startIcon={<SettingsOutlined />} sx={{ fontWeight: 800, textTransform: 'none' }}>Control Plane</Button>
                    <Button variant="contained" startIcon={<Add />} sx={{ fontWeight: 800, textTransform: 'none' }}>Quick Invite</Button>
                </Stack>
            </Box>

            <Box sx={{ flex: 1, display: 'flex', gap: 2, overflow: 'hidden' }}>
                {/* ── Left Column: Plan Distribution ── */}
                <Box sx={{ width: 340, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Card variant="outlined" sx={{ flex: 1 }}>
                        <CardContent sx={{ p: 2 }}>
                            <Typography variant="caption" fontWeight={900} color="text.secondary" sx={{ display: 'block', mb: 2 }}>SUBSCRIPTION DISTRIBUTION</Typography>
                            <Stack spacing={2}>
                                {Object.keys(planDist).length > 0 ? Object.entries(planDist).map(([plan, count]) => (
                                    <Box key={plan}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                            <Typography variant="caption" fontWeight={800}>{plan}</Typography>
                                            <Typography variant="caption" fontWeight={900}>{count} tenants</Typography>
                                        </Box>
                                        <LinearProgress
                                            variant="determinate"
                                            value={totalCompanies > 0 ? (count / totalCompanies) * 100 : 0}
                                            sx={{ height: 4, borderRadius: 2, bgcolor: 'rgba(0,0,0,0.05)', '& .MuiLinearProgress-bar': { bgcolor: 'var(--color-primary)' } }}
                                        />
                                    </Box>
                                )) : (
                                    <Typography variant="caption" color="text.secondary">No subscription data</Typography>
                                )}
                            </Stack>
                        </CardContent>
                    </Card>

                    <Card variant="outlined" sx={{ p: 2 }}>
                        <Typography variant="caption" fontWeight={900} color="text.secondary" sx={{ display: 'block', mb: 2 }}>SECURITY STANCE</Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                            <Security sx={{ color: 'success.main', fontSize: 32 }} />
                            <Box>
                                <Typography variant="h6" fontWeight={900}>Shield Active</Typography>
                                <Typography variant="caption" color="text.secondary">All systems operational</Typography>
                            </Box>
                        </Box>
                        <Button fullWidth variant="outlined" size="small" sx={{ fontWeight: 800 }}>Audit Protocol</Button>
                    </Card>
                </Box>

                {/* ── Center Column: Recent Activity ── */}
                <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, overflow: 'hidden' }}>
                    <Card variant="outlined" sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                        <Box sx={{ p: 2, borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="subtitle2" fontWeight={900}>RECENT ACTIVITY</Typography>
                            <Chip label="LIVE" size="small" sx={{ height: 16, fontSize: '0.6rem', fontWeight: 900, bgcolor: 'error.main', color: 'white' }} />
                        </Box>
                        <Box sx={{ flex: 1, overflowY: 'auto', p: 2 }}>
                            {recentLogs.length > 0 ? recentLogs.map((log, i) => (
                                <Box key={log.id || i} sx={{ display: 'flex', gap: 2, mb: 1.5, opacity: 1 - (i * 0.1) }}>
                                    <Typography variant="caption" sx={{ fontFamily: 'var(--font-mono)', minWidth: 60, color: 'text.muted' }}>
                                        {log.timestamp ? new Date(log.timestamp).toLocaleTimeString() : '—'}
                                    </Typography>
                                    <Box sx={{ flex: 1 }}>
                                        <Typography variant="body2" fontWeight={700}>{log.actionType || log.action || 'Activity'}</Typography>
                                        <Typography variant="caption" color="text.secondary">{log.performedBy || log.newValue || '—'}</Typography>
                                    </Box>
                                    <Chip label={log.actionType?.toUpperCase() || 'EVENT'} size="small" variant="outlined" sx={{ height: 16, fontSize: '0.6rem', fontWeight: 900 }} />
                                </Box>
                            )) : (
                                <Box sx={{ py: 4, textAlign: 'center' }}>
                                    <Typography variant="caption" color="text.secondary">No recent activity</Typography>
                                </Box>
                            )}
                        </Box>
                    </Card>
                </Box>

                {/* ── Right Column: Quick Actions ── */}
                <Box sx={{ width: 320, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Card variant="outlined">
                        <CardContent sx={{ p: 2 }}>
                            <Typography variant="caption" fontWeight={900} color="text.secondary" sx={{ display: 'block', mb: 2 }}>PLATFORM OVERVIEW</Typography>
                            <Grid container spacing={2}>
                                <Grid item xs={6}>
                                    <Typography variant="caption" fontWeight={800} color="text.secondary">TENANTS</Typography>
                                    <Typography variant="h6" fontWeight={900}>{totalCompanies}</Typography>
                                </Grid>
                                <Grid item xs={6}>
                                    <Typography variant="caption" fontWeight={800} color="text.secondary">USERS</Typography>
                                    <Typography variant="h6" fontWeight={900}>{totalUsers.toLocaleString()}</Typography>
                                </Grid>
                                <Grid item xs={6}>
                                    <Typography variant="caption" fontWeight={800} color="text.secondary">ACTIVE</Typography>
                                    <Typography variant="h6" fontWeight={900}>{activeCompanies}</Typography>
                                </Grid>
                                <Grid item xs={6}>
                                    <Typography variant="caption" fontWeight={800} color="text.secondary">PLANS</Typography>
                                    <Typography variant="h6" fontWeight={900}>{Object.keys(planDist).length}</Typography>
                                </Grid>
                            </Grid>
                        </CardContent>
                    </Card>

                    <Card variant="outlined" sx={{ bgcolor: 'var(--color-surface)' }}>
                        <CardContent sx={{ p: 2 }}>
                            <Typography variant="caption" fontWeight={900} color="text.secondary" sx={{ display: 'block', mb: 2 }}>QUICK ACTION NODES</Typography>
                            <Stack spacing={1}>
                                <Button fullWidth variant="outlined" startIcon={<DeveloperBoard />} sx={{ justifyContent: 'flex-start', fontWeight: 800, textTransform: 'none' }}>Feature Flags</Button>
                                <Button fullWidth variant="outlined" startIcon={<CloudQueue />} sx={{ justifyContent: 'flex-start', fontWeight: 800, textTransform: 'none' }}>Scaling Rules</Button>
                                <Button fullWidth variant="outlined" startIcon={<Lan />} sx={{ justifyContent: 'flex-start', fontWeight: 800, textTransform: 'none' }}>Network Mesh</Button>
                            </Stack>
                        </CardContent>
                    </Card>

                    <Box sx={{ mt: 'auto', p: 2, textAlign: 'center' }}>
                        <Typography variant="caption" fontWeight={900} color="var(--color-primary)">BUILDPRO OS</Typography>
                        <Typography variant="caption" display="block" color="text.muted">SYSTEM OPERATIONAL</Typography>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}
