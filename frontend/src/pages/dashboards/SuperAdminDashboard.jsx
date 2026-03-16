import { useState, useEffect, useMemo, useCallback } from 'react';
import {
    Box, Typography, Grid, Card, CardContent, Chip,
    CircularProgress, Stack, alpha, Dialog, DialogTitle,
    DialogContent, IconButton, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, Paper, TextField,
    MenuItem, InputAdornment, TablePagination, Button,
    Badge, Divider, Snackbar, Alert
} from '@mui/material';
import {
    Business, AccountBalanceWallet, Close, Search,
    TrendingUp, TrendingDown, CalendarMonth,
    Warning, HourglassBottom, Block, MailOutline,
    PersonAdd, Refresh, CheckCircle,
    Groups, Speed
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import superAdminService from '../../services/superAdminService';
import platformBillingService from '../../services/platformBillingService';

/* ───────────── Pure-CSS Bar Chart ───────────── */
const SimpleBarChart = ({ data }) => {
    const max = Math.max(...data.map(d => d.value), 1);
    return (
        <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 1.5, height: 200, px: 1 }}>
            {data.map((item, i) => (
                <Box key={i} sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5 }}>
                    <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ fontSize: '0.65rem' }}>
                        {item.value > 0 ? `RM${(item.value / 1000).toFixed(1)}k` : 'RM0'}
                    </Typography>
                    <Box sx={{
                        width: '100%', maxWidth: 48,
                        height: `${Math.max((item.value / max) * 160, 4)}px`,
                        bgcolor: item.isCurrent ? 'var(--color-primary)' : alpha('#3B82F6', 0.15),
                        borderRadius: '5px 5px 0 0', transition: 'height 0.4s ease',
                        '&:hover': { bgcolor: item.isCurrent ? 'var(--color-primary)' : alpha('#3B82F6', 0.3) }
                    }} />
                    <Typography variant="caption" fontWeight={700} sx={{
                        fontSize: '0.65rem', color: item.isCurrent ? 'var(--color-primary)' : 'text.secondary'
                    }}>{item.label}</Typography>
                </Box>
            ))}
        </Box>
    );
};

/* ───────────── Reusable helpers ───────────── */
const planChip = (plan) => {
    const cfg = { ENTERPRISE: ['#7C3AED', '#8B5CF6'], PREMIUM: ['#2563EB', '#3B82F6'], BASIC: ['#059669', '#10B981'] };
    const [color, bg] = cfg[plan] || ['#71717A', '#A1A1AA'];
    return <Chip label={plan || 'NONE'} size="small" sx={{ fontWeight: 700, fontSize: '0.65rem', bgcolor: alpha(bg, 0.12), color }} />;
};
const statusChip = (status) => {
    const cfg = {
        ACTIVE: ['#059669', '#10B981'], TRIAL: ['#2563EB', '#3B82F6'], SUSPENDED: ['#DC2626', '#EF4444'],
        PENDING_ACTIVATION: ['#D97706', '#F59E0B'], GRACE_PERIOD: ['#EA580C', '#F97316']
    };
    const [color, bg] = cfg[status] || ['#71717A', '#A1A1AA'];
    return <Chip label={status || 'UNKNOWN'} size="small" sx={{ fontWeight: 700, fontSize: '0.6rem', bgcolor: alpha(bg, 0.12), color }} />;
};
const fmtDate = (d) => d ? new Date(d).toLocaleDateString() : '—';
const emptyRow = (cols, msg) => (
    <TableRow><TableCell colSpan={cols} align="center" sx={{ py: 5, color: 'text.secondary' }}>{msg}</TableCell></TableRow>
);
const thCell = (label) => <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap', fontSize: '0.8rem' }}>{label}</TableCell>;

/* ───────────── Period filter options ───────────── */
const PERIOD_OPTIONS = [
    { value: 3, label: 'Last 3 months' },
    { value: 6, label: 'Last 6 months' },
    { value: 12, label: 'Last 12 months' },
];

/* ═══════════════════════════════════════════════════════════════════════ */
/*  MAIN COMPONENT                                                        */
/* ═══════════════════════════════════════════════════════════════════════ */
export default function SuperAdminDashboard() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [insights, setInsights] = useState(null);
    const [companies, setCompanies] = useState([]);

    /* ── Dialog visibility ── */
    const [orgDialogOpen, setOrgDialogOpen] = useState(false);
    const [revenueDialogOpen, setRevenueDialogOpen] = useState(false);
    const [healthDialogOpen, setHealthDialogOpen] = useState(false);
    const [alertsDialogOpen, setAlertsDialogOpen] = useState(false);
    const [alertsTab, setAlertsTab] = useState('trials');

    /* ── Pagination state per table (all separate) ── */
    const [orgPage, setOrgPage] = useState(0);
    const [orgRpp, setOrgRpp] = useState(10);
    const [orgSearch, setOrgSearch] = useState('');
    const [healthPage, setHealthPage] = useState(0);
    const [healthRpp, setHealthRpp] = useState(10);
    const [alertPage, setAlertPage] = useState(0);
    const [alertRpp, setAlertRpp] = useState(10);
    const [revenuePeriod, setRevenuePeriod] = useState(6);
    const [quickSearch, setQuickSearch] = useState('');

    /* ── Billing stats (real API data) ── */
    const [billingStats, setBillingStats] = useState(null);
    const [revenueTrend, setRevenueTrend] = useState([]);

    /* ── Action feedback ── */
    const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' });
    const [resendingId, setResendingId] = useState(null);

    /* ── Data loading ── */
    const loadData = useCallback(async () => {
        try {
            const [ins, comps, stats, trend] = await Promise.all([
                superAdminService.getInsights(),
                superAdminService.getAllCompanies(),
                platformBillingService.getBillingStats().catch(() => null),
                platformBillingService.getRevenueTrend(revenuePeriod).catch(() => [])
            ]);
            if (ins) setInsights(ins);
            if (comps) setCompanies(Array.isArray(comps) ? comps : []);
            if (stats) setBillingStats(stats);
            if (trend) setRevenueTrend(Array.isArray(trend) ? trend : []);
        } catch (e) { console.error('Dashboard load:', e); }
        finally { setLoading(false); }
    }, [revenuePeriod]);

    useEffect(() => { loadData(); }, [loadData]);

    /* ── Derived data ── */
    const totalOrgs = insights?.totalCompanies ?? companies.length;
    const activeOrgs = insights?.activeCompanies ?? companies.filter(c => c.isActive).length;
    const totalUsers = insights?.totalUsers ?? 0;
    const activeCount = insights?.activeCount ?? 0;
    const trialCount = insights?.trialCount ?? 0;
    const suspendedCount = insights?.suspendedCount ?? 0;
    const pendingCount = insights?.pendingActivationCount ?? 0;
    const expiringTrials = insights?.expiringTrials ?? [];
    const endingSubs = insights?.endingSubscriptions ?? [];
    const orgSummaries = insights?.orgSummaries ?? [];
    const planDist = insights?.planDistribution ?? {};
    const totalAlerts = pendingCount + suspendedCount + expiringTrials.length + endingSubs.length;

    /* ── Revenue chart (REAL billing data) ── */
    const revenueData = useMemo(() => {
        const cm = new Date().getMonth();
        if (revenueTrend.length > 0) {
            return revenueTrend.map((entry, idx) => ({
                label: entry.label,
                value: parseFloat(entry.revenue) || 0,
                isCurrent: idx === revenueTrend.length - 1
            }));
        }
        // Fallback: empty chart with month labels
        const mo = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return Array.from({ length: revenuePeriod }, (_, k) => {
            const i = revenuePeriod - 1 - k;
            const mIdx = (cm - i + 12) % 12;
            return { label: mo[mIdx], value: 0, isCurrent: i === 0 };
        });
    }, [revenueTrend, revenuePeriod]);
    const thisMonthRev = billingStats?.monthlyRevenue ? parseFloat(billingStats.monthlyRevenue) : (revenueData[revenueData.length - 1]?.value ?? 0);
    const lastMonthRev = revenueData.length >= 2 ? (revenueData[revenueData.length - 2]?.value ?? 0) : 0;
    const revTrend = lastMonthRev > 0 ? Math.round(((thisMonthRev - lastMonthRev) / lastMonthRev) * 100) : 0;
    const totalRevenue = billingStats?.totalRevenue ? parseFloat(billingStats.totalRevenue) : 0;
    const outstandingAmt = billingStats?.outstandingAmount ? parseFloat(billingStats.outstandingAmount) : 0;
    const overdueCount = billingStats?.overdueCount ?? 0;

    /* ── Filtered orgs for "Organizations" popup ── */
    const filteredOrgs = useMemo(() => {
        if (!orgSearch.trim()) return companies;
        const q = orgSearch.toLowerCase();
        return companies.filter(c => [c.name, c.subscriptionPlan, c.email].some(v => (v || '').toLowerCase().includes(q)));
    }, [companies, orgSearch]);

    /* ── Quick search results ── */
    const qsResults = useMemo(() => {
        if (!quickSearch.trim()) return [];
        const q = quickSearch.toLowerCase();
        return companies.filter(c => [c.name, c.email].some(v => (v || '').toLowerCase().includes(q))).slice(0, 5);
    }, [companies, quickSearch]);

    /* ── Lifecycle tab data ── */
    const suspendedOrgs = useMemo(() => companies.filter(c => c.status === 'SUSPENDED'), [companies]);
    const pendingOrgs = useMemo(() => companies.filter(c => c.status === 'PENDING_ACTIVATION'), [companies]);

    /* ── Handlers ── */
    const handleResendActivation = async (id) => {
        setResendingId(id);
        try {
            const r = await superAdminService.resendActivation(id);
            setSnack({ open: true, message: r?.message || 'Activation email resent!', severity: 'success' });
            loadData();
        } catch (e) {
            setSnack({ open: true, message: e?.response?.data?.message || 'Failed to resend', severity: 'error' });
        } finally { setResendingId(null); }
    };

    /* ── Loading state ── */
    if (loading) return (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '50vh' }}>
            <CircularProgress size={32} thickness={4} sx={{ color: 'var(--color-primary)' }} />
        </Box>
    );

    /* ═══════════════════════════════════════════════════════════════════ */
    /*  RENDER                                                             */
    /* ═══════════════════════════════════════════════════════════════════ */
    return (
        <Box sx={{ p: { xs: 2, sm: 2.5, lg: 3 } }}>
            <div>

                {/* ── Header ── */}
                <Box sx={{ mb: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                    <Box>
                        <Typography variant="h5" fontWeight={800} sx={{ letterSpacing: '-0.02em', lineHeight: 1.2 }}>Platform Dashboard</Typography>
                        <Typography variant="body2" color="text.secondary">Overview of organizations, users &amp; revenue</Typography>
                    </Box>
                    <Stack direction="row" spacing={1}>
                        <Button size="small" variant="outlined" startIcon={<PersonAdd sx={{ fontSize: 16 }} />}
                            onClick={() => navigate('/platform/tenants')}
                            sx={{ textTransform: 'none', fontWeight: 700, borderColor: 'var(--color-border)', color: 'text.primary', borderRadius: 'var(--radius-md)', '&:hover': { borderColor: '#3B82F6', bgcolor: alpha('#3B82F6', 0.04) } }}>
                            Onboard Org
                        </Button>
                        <Button size="small" variant="outlined" startIcon={<Refresh sx={{ fontSize: 16 }} />}
                            onClick={() => { setLoading(true); loadData(); }}
                            sx={{ textTransform: 'none', fontWeight: 700, borderColor: 'var(--color-border)', color: 'text.primary', borderRadius: 'var(--radius-md)', '&:hover': { borderColor: '#10B981', bgcolor: alpha('#10B981', 0.04) } }}>
                            Refresh
                        </Button>
                    </Stack>
                </Box>

                {/* ═══════════ TOP KPI ROW — 4 cards across full width ═══════════ */}
                <Grid container spacing={2} sx={{ mb: 2 }}>
                    {[
                        { label: 'Total Organizations', value: totalOrgs, sub: `${activeOrgs} active`, icon: Business, color: '#3B82F6', onClick: () => setOrgDialogOpen(true) },
                        { label: 'This Month Revenue', value: thisMonthRev > 0 ? `RM${(thisMonthRev / 1000).toFixed(1)}k` : 'RM0', sub: overdueCount > 0 ? `${overdueCount} overdue` : 'View trend', icon: AccountBalanceWallet, color: '#10B981', trend: revTrend, onClick: () => setRevenueDialogOpen(true) },
                        { label: 'Total Users', value: totalUsers, sub: `Across ${totalOrgs} orgs`, icon: Groups, color: '#8B5CF6', onClick: () => setHealthDialogOpen(true) },
                        { label: 'Outstanding', value: outstandingAmt > 0 ? `RM${(outstandingAmt / 1000).toFixed(1)}k` : 'RM0', sub: `${overdueCount} overdue invoices`, icon: HourglassBottom, color: '#F59E0B', onClick: () => { setAlertsTab('trials'); setAlertsDialogOpen(true); } },
                    ].map((c, i) => (
                        <Grid size={{ xs: 6, md: 3 }} key={i}>
                            <Card onClick={c.onClick} sx={{
                                cursor: 'pointer', height: '100%',
                                borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)',
                                bgcolor: 'var(--color-surface)', boxShadow: 'none',
                                transition: 'all 0.2s ease',
                                '&:hover': { transform: 'translateY(-2px)', boxShadow: 'var(--shadow-md)', borderColor: alpha(c.color, 0.3) }
                            }}>
                                <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
                                        <Box sx={{ p: 1, bgcolor: alpha(c.color, 0.08), color: c.color, borderRadius: '10px', display: 'flex' }}>
                                            <c.icon sx={{ fontSize: 20 }} />
                                        </Box>
                                        {c.trend !== undefined && (
                                            <Chip
                                                icon={c.trend >= 0 ? <TrendingUp sx={{ fontSize: 13 }} /> : <TrendingDown sx={{ fontSize: 13 }} />}
                                                label={`${c.trend >= 0 ? '+' : ''}${c.trend}%`} size="small"
                                                sx={{ fontWeight: 700, fontSize: '0.65rem', height: 22, bgcolor: alpha(c.trend >= 0 ? '#10B981' : '#EF4444', 0.1), color: c.trend >= 0 ? '#059669' : '#DC2626', '& .MuiChip-icon': { color: 'inherit' } }}
                                            />
                                        )}
                                    </Box>
                                    <Typography variant="h4" fontWeight={800} sx={{ lineHeight: 1.1, mb: 0.3, letterSpacing: '-0.02em' }}>{c.value}</Typography>
                                    <Typography variant="body2" fontWeight={600} color="text.secondary" sx={{ fontSize: '0.8rem' }}>{c.label}</Typography>
                                    <Typography variant="caption" color="text.disabled" sx={{ fontSize: '0.7rem' }}>{c.sub}</Typography>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>

                {/* ═══════════ ROW 2 — Lifecycle Alerts + Quick Search + Plan Dist ═══════════ */}
                <Grid container spacing={2} sx={{ mb: 2 }}>
                    {/* Lifecycle Alerts */}
                    <Grid size={{ xs: 12, md: 8 }}>
                        <Card sx={{
                            height: '100%', borderRadius: 'var(--radius-lg)',
                            border: totalAlerts > 0 ? `1px solid ${alpha('#F59E0B', 0.25)}` : '1px solid var(--color-border)',
                            bgcolor: 'var(--color-surface)', boxShadow: 'none'
                        }}>
                            <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <Badge badgeContent={totalAlerts} color="warning" sx={{ '& .MuiBadge-badge': { fontWeight: 700, fontSize: '0.65rem' } }}>
                                            <Box sx={{ p: 0.8, bgcolor: alpha('#F59E0B', 0.1), borderRadius: '8px', display: 'flex' }}>
                                                <Warning sx={{ fontSize: 18, color: '#D97706' }} />
                                            </Box>
                                        </Badge>
                                        <Typography variant="subtitle2" fontWeight={800}>Lifecycle Alerts</Typography>
                                    </Box>
                                    {totalAlerts === 0
                                        ? <Chip label="All clear" size="small" icon={<CheckCircle sx={{ fontSize: 13 }} />} sx={{ fontWeight: 600, fontSize: '0.6rem', bgcolor: alpha('#10B981', 0.08), color: '#059669' }} />
                                        : <Button size="small" onClick={() => setAlertsDialogOpen(true)} sx={{ textTransform: 'none', fontWeight: 700, fontSize: '0.7rem' }}>View all →</Button>
                                    }
                                </Box>
                                <Grid container spacing={1.5}>
                                    {[
                                        { label: 'Trials expiring ≤7d', count: expiringTrials.length, color: '#F59E0B', icon: HourglassBottom, tab: 'trials' },
                                        { label: 'Subs ending this month', count: endingSubs.length, color: '#3B82F6', icon: CalendarMonth, tab: 'subs' },
                                        { label: 'Suspended', count: suspendedCount, color: '#EF4444', icon: Block, tab: 'suspended' },
                                        { label: 'Pending activation', count: pendingCount, color: '#D97706', icon: MailOutline, tab: 'pending' },
                                    ].map((a, i) => (
                                        <Grid size={{ xs: 6, sm: 3 }} key={i}>
                                            <Box onClick={() => { setAlertsTab(a.tab); setAlertPage(0); setAlertsDialogOpen(true); }}
                                                sx={{
                                                    p: 1.5, borderRadius: 'var(--radius-md)', cursor: 'pointer',
                                                    bgcolor: a.count > 0 ? alpha(a.color, 0.05) : 'transparent',
                                                    border: `1px solid ${a.count > 0 ? alpha(a.color, 0.15) : 'var(--color-border)'}`,
                                                    transition: 'all 0.2s', '&:hover': { bgcolor: alpha(a.color, 0.08), borderColor: alpha(a.color, 0.3) }
                                                }}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                    <a.icon sx={{ fontSize: 18, color: a.count > 0 ? a.color : 'text.disabled' }} />
                                                    <Typography variant="h6" fontWeight={800} sx={{ lineHeight: 1 }}>{a.count}</Typography>
                                                </Box>
                                                <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ fontSize: '0.6rem', mt: 0.3, display: 'block' }}>{a.label}</Typography>
                                            </Box>
                                        </Grid>
                                    ))}
                                </Grid>
                            </CardContent>
                        </Card>
                    </Grid>

                    {/* Quick Search + Plan Distribution */}
                    <Grid size={{ xs: 12, md: 4 }}>
                        <Card sx={{ height: '100%', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', bgcolor: 'var(--color-surface)', boxShadow: 'none' }}>
                            <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                                <Typography variant="subtitle2" fontWeight={800} sx={{ mb: 1.5 }}>Quick Search</Typography>
                                <Box sx={{ position: 'relative', mb: 2 }}>
                                    <TextField size="small" placeholder="Search tenant..." value={quickSearch}
                                        onChange={e => setQuickSearch(e.target.value)} fullWidth
                                        InputProps={{
                                            startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 17, color: 'text.disabled' }} /></InputAdornment>,
                                            sx: { fontSize: '0.8rem', borderRadius: 'var(--radius-md)' }
                                        }} />
                                    {qsResults.length > 0 && (
                                        <Paper elevation={8} sx={{ position: 'absolute', top: 42, left: 0, right: 0, zIndex: 20, borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '1px solid var(--color-border)' }}>
                                            {qsResults.map(org => (
                                                <Box key={org.id}
                                                    onClick={() => { setQuickSearch(''); setOrgSearch(org.name); setOrgPage(0); setOrgDialogOpen(true); }}
                                                    sx={{ px: 2, py: 1.2, cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', '&:hover': { bgcolor: alpha('#3B82F6', 0.04) }, borderBottom: '1px solid var(--color-border)', '&:last-child': { borderBottom: 'none' } }}>
                                                    <Box>
                                                        <Typography variant="body2" fontWeight={700} sx={{ fontSize: '0.8rem' }}>{org.name}</Typography>
                                                        <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>{org.email || '—'}</Typography>
                                                    </Box>
                                                    {statusChip(org.status)}
                                                </Box>
                                            ))}
                                        </Paper>
                                    )}
                                </Box>
                                <Divider sx={{ mb: 1.5 }} />
                                <Typography variant="subtitle2" fontWeight={800} sx={{ mb: 1 }}>Plan Distribution</Typography>
                                <Stack spacing={0.8}>
                                    {Object.entries(planDist).length === 0
                                        ? <Typography variant="caption" color="text.disabled">No data</Typography>
                                        : Object.entries(planDist).sort(([, a], [, b]) => b - a).map(([plan, count]) => (
                                            <Box key={plan} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                                {planChip(plan)}
                                                <Typography variant="body2" fontWeight={700}>{count}</Typography>
                                            </Box>
                                        ))
                                    }
                                </Stack>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>

                {/* ═══════════ ROW 3 — Tenant Health (inline preview table) ═══════════ */}
                <Card sx={{ borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', bgcolor: 'var(--color-surface)', boxShadow: 'none' }}>
                    <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2 } }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Box sx={{ p: 0.8, bgcolor: alpha('#8B5CF6', 0.1), borderRadius: '8px', display: 'flex' }}>
                                    <Speed sx={{ fontSize: 18, color: '#8B5CF6' }} />
                                </Box>
                                <Typography variant="subtitle2" fontWeight={800}>Tenant Health</Typography>
                                <Chip label={`${orgSummaries.length} orgs`} size="small" sx={{ fontWeight: 600, fontSize: '0.6rem', height: 20 }} />
                            </Box>
                            <Button size="small" onClick={() => setHealthDialogOpen(true)} sx={{ textTransform: 'none', fontWeight: 700, fontSize: '0.7rem' }}>
                                View all →
                            </Button>
                        </Box>
                        <TableContainer sx={{ borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}>
                            <Table size="small">
                                <TableHead>
                                    <TableRow sx={{ bgcolor: 'var(--color-bg)' }}>
                                        {thCell('Organization')}
                                        {thCell('Users')}
                                        {thCell('Plan')}
                                        {thCell('Status')}
                                        {thCell('Sub. Ends')}
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {orgSummaries.length === 0 ? emptyRow(5, 'No organizations onboarded yet') : (
                                        orgSummaries.slice(0, 5).map((o, i) => (
                                            <TableRow key={o.id || i} hover sx={{ '&:last-child td': { borderBottom: 'none' } }}>
                                                <TableCell><Typography variant="body2" fontWeight={700} sx={{ fontSize: '0.8rem' }}>{o.name}</Typography></TableCell>
                                                <TableCell><Typography variant="body2" fontWeight={700}>{o.userCount ?? 0}</Typography></TableCell>
                                                <TableCell>{planChip(o.subscriptionPlan)}</TableCell>
                                                <TableCell>{statusChip(o.status)}</TableCell>
                                                <TableCell><Typography variant="caption" color="text.secondary">{fmtDate(o.subscriptionEndDate)}</Typography></TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </CardContent>
                </Card>

            </div>

            {/* ═══════════════════════════════════════════════════════════════════ */}
            {/*  DIALOG 1 — All Organizations (full detail, searchable, paginated) */}
            {/* ═══════════════════════════════════════════════════════════════════ */}
            <Dialog open={orgDialogOpen} onClose={() => { setOrgDialogOpen(false); setOrgSearch(''); setOrgPage(0); }}
                maxWidth="lg" fullWidth PaperProps={{ sx: { borderRadius: 'var(--radius-lg)', maxHeight: '85vh' } }}>
                <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
                    <Box>
                        <Typography variant="h6" fontWeight={800}>All Organizations</Typography>
                        <Typography variant="caption" color="text.secondary">{filteredOrgs.length} organization(s)</Typography>
                    </Box>
                    <IconButton onClick={() => { setOrgDialogOpen(false); setOrgSearch(''); setOrgPage(0); }} size="small"><Close /></IconButton>
                </DialogTitle>
                <DialogContent sx={{ px: 3, pb: 1 }}>
                    <TextField size="small" placeholder="Search by name, email or plan..." value={orgSearch}
                        onChange={e => { setOrgSearch(e.target.value); setOrgPage(0); }} fullWidth sx={{ mb: 2, mt: 1 }}
                        InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 18, color: 'text.disabled' }} /></InputAdornment> }} />
                    <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 'var(--radius-md)' }}>
                        <Table size="small">
                            <TableHead>
                                <TableRow sx={{ bgcolor: 'var(--color-bg)' }}>
                                    {['#', 'Organization', 'Email', 'Country', 'Plan', 'Status', 'Sub. Start', 'Sub. End'].map(h => thCell(h))}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {filteredOrgs.length === 0 ? emptyRow(8, 'No organizations found') : (
                                    filteredOrgs.slice(orgPage * orgRpp, orgPage * orgRpp + orgRpp).map((org, idx) => (
                                        <TableRow key={org.id || idx} hover>
                                            <TableCell>{orgPage * orgRpp + idx + 1}</TableCell>
                                            <TableCell><Typography variant="body2" fontWeight={700}>{org.name}</Typography></TableCell>
                                            <TableCell><Typography variant="body2" color="text.secondary">{org.email || '—'}</Typography></TableCell>
                                            <TableCell>{org.country || '—'}</TableCell>
                                            <TableCell>{planChip(org.subscriptionPlan)}</TableCell>
                                            <TableCell>{statusChip(org.status || (org.isActive ? 'ACTIVE' : 'SUSPENDED'))}</TableCell>
                                            <TableCell><Typography variant="caption" color="text.secondary">{fmtDate(org.subscriptionStartDate)}</Typography></TableCell>
                                            <TableCell><Typography variant="caption" color="text.secondary">{fmtDate(org.subscriptionEndDate)}</Typography></TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                    <TablePagination component="div" count={filteredOrgs.length} page={orgPage}
                        onPageChange={(_, p) => setOrgPage(p)} rowsPerPage={orgRpp}
                        onRowsPerPageChange={e => { setOrgRpp(+e.target.value); setOrgPage(0); }}
                        rowsPerPageOptions={[5, 10, 25]} sx={{ mt: 0.5 }} />
                </DialogContent>
            </Dialog>

            {/* ═══════════════════════════════════════════════════════════════════ */}
            {/*  DIALOG 2 — Revenue Trend (chart + KPI summary)                    */}
            {/* ═══════════════════════════════════════════════════════════════════ */}
            <Dialog open={revenueDialogOpen} onClose={() => setRevenueDialogOpen(false)}
                maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: 'var(--radius-lg)' } }}>
                <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 0 }}>
                    <Box>
                        <Typography variant="h6" fontWeight={800}>Revenue Trend</Typography>
                        <Typography variant="caption" color="text.secondary">Monthly revenue across all tenants</Typography>
                    </Box>
                    <IconButton onClick={() => setRevenueDialogOpen(false)} size="small"><Close /></IconButton>
                </DialogTitle>
                <DialogContent sx={{ px: 3, pb: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1, mb: 1 }}>
                        <TextField select size="small" value={revenuePeriod} onChange={e => setRevenuePeriod(+e.target.value)} sx={{ minWidth: 160 }}
                            InputProps={{ startAdornment: <InputAdornment position="start"><CalendarMonth sx={{ fontSize: 16, color: 'text.disabled' }} /></InputAdornment> }}>
                            {PERIOD_OPTIONS.map(o => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
                        </TextField>
                    </Box>
                    <Stack direction="row" spacing={4} sx={{ mb: 2 }}>
                        <Box><Typography variant="caption" color="text.secondary" fontWeight={600}>This Month</Typography><Typography variant="h5" fontWeight={800}>RM{thisMonthRev > 0 ? (thisMonthRev / 1000).toFixed(1) + 'k' : '0'}</Typography></Box>
                        <Box><Typography variant="caption" color="text.secondary" fontWeight={600}>Last Month</Typography><Typography variant="h5" fontWeight={800} color="text.secondary">RM{lastMonthRev > 0 ? (lastMonthRev / 1000).toFixed(1) + 'k' : '0'}</Typography></Box>
                        <Box><Typography variant="caption" color="text.secondary" fontWeight={600}>Total Revenue</Typography><Typography variant="h5" fontWeight={800} color="#2563EB">RM{totalRevenue > 0 ? (totalRevenue / 1000).toFixed(1) + 'k' : '0'}</Typography></Box>
                        <Box><Typography variant="caption" color="text.secondary" fontWeight={600}>Change</Typography><Typography variant="h5" fontWeight={800} color={revTrend >= 0 ? '#059669' : '#DC2626'}>{revTrend >= 0 ? '+' : ''}{revTrend}%</Typography></Box>
                    </Stack>
                    <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 'var(--radius-md)' }}>
                        <SimpleBarChart data={revenueData} />
                    </Paper>
                </DialogContent>
            </Dialog>

            {/* ═══════════════════════════════════════════════════════════════════ */}
            {/*  DIALOG 3 — Tenant Health (user distribution, paginated)           */}
            {/* ═══════════════════════════════════════════════════════════════════ */}
            <Dialog open={healthDialogOpen} onClose={() => { setHealthDialogOpen(false); setHealthPage(0); }}
                maxWidth="lg" fullWidth PaperProps={{ sx: { borderRadius: 'var(--radius-lg)', maxHeight: '85vh' } }}>
                <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
                    <Box>
                        <Typography variant="h6" fontWeight={800}>Tenant Health — User Distribution</Typography>
                        <Typography variant="caption" color="text.secondary">Users per organization with plan &amp; lifecycle info</Typography>
                    </Box>
                    <IconButton onClick={() => { setHealthDialogOpen(false); setHealthPage(0); }} size="small"><Close /></IconButton>
                </DialogTitle>
                <DialogContent sx={{ px: 3, pb: 1 }}>
                    <Stack direction="row" spacing={1.5} sx={{ mb: 2, mt: 1, flexWrap: 'wrap', gap: 0.5 }}>
                        <Chip label={`${totalUsers} total users`} size="small" icon={<Groups sx={{ fontSize: 15 }} />} sx={{ fontWeight: 700, bgcolor: alpha('#3B82F6', 0.08), color: '#2563EB' }} />
                        <Chip label={`${activeCount} active orgs`} size="small" icon={<CheckCircle sx={{ fontSize: 15 }} />} sx={{ fontWeight: 700, bgcolor: alpha('#10B981', 0.08), color: '#059669' }} />
                        <Chip label={`${trialCount} on trial`} size="small" icon={<HourglassBottom sx={{ fontSize: 15 }} />} sx={{ fontWeight: 700, bgcolor: alpha('#F59E0B', 0.08), color: '#D97706' }} />
                        <Chip label={`${suspendedCount} suspended`} size="small" icon={<Block sx={{ fontSize: 15 }} />} sx={{ fontWeight: 700, bgcolor: alpha('#EF4444', 0.08), color: '#DC2626' }} />
                    </Stack>
                    <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 'var(--radius-md)' }}>
                        <Table size="small">
                            <TableHead>
                                <TableRow sx={{ bgcolor: 'var(--color-bg)' }}>
                                    {['#', 'Organization', 'Status', 'Users', 'Plan', 'Trial Ends', 'Sub. Ends'].map(h => thCell(h))}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {orgSummaries.length === 0 ? emptyRow(7, 'No organization data available') : (
                                    orgSummaries.slice(healthPage * healthRpp, healthPage * healthRpp + healthRpp).map((o, idx) => (
                                        <TableRow key={o.id || idx} hover>
                                            <TableCell>{healthPage * healthRpp + idx + 1}</TableCell>
                                            <TableCell><Typography variant="body2" fontWeight={700}>{o.name}</Typography></TableCell>
                                            <TableCell>{statusChip(o.status)}</TableCell>
                                            <TableCell align="center"><Typography variant="body2" fontWeight={800}>{o.userCount ?? 0}</Typography></TableCell>
                                            <TableCell>{planChip(o.subscriptionPlan)}</TableCell>
                                            <TableCell><Typography variant="caption" color="text.secondary">{fmtDate(o.trialEndsAt)}</Typography></TableCell>
                                            <TableCell><Typography variant="caption" color="text.secondary">{fmtDate(o.subscriptionEndDate)}</Typography></TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                    <TablePagination component="div" count={orgSummaries.length} page={healthPage}
                        onPageChange={(_, p) => setHealthPage(p)} rowsPerPage={healthRpp}
                        onRowsPerPageChange={e => { setHealthRpp(+e.target.value); setHealthPage(0); }}
                        rowsPerPageOptions={[5, 10, 25]} sx={{ mt: 0.5 }} />
                </DialogContent>
            </Dialog>

            {/* ═══════════════════════════════════════════════════════════════════ */}
            {/*  DIALOG 4 — Lifecycle Alerts (tabbed, unique columns per tab)      */}
            {/* ═══════════════════════════════════════════════════════════════════ */}
            <Dialog open={alertsDialogOpen} onClose={() => { setAlertsDialogOpen(false); setAlertPage(0); }}
                maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: 'var(--radius-lg)', maxHeight: '85vh' } }}>
                <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
                    <Box>
                        <Typography variant="h6" fontWeight={800}>Lifecycle Alerts</Typography>
                        <Typography variant="caption" color="text.secondary">Tenants requiring attention</Typography>
                    </Box>
                    <IconButton onClick={() => { setAlertsDialogOpen(false); setAlertPage(0); }} size="small"><Close /></IconButton>
                </DialogTitle>
                <DialogContent sx={{ px: 3, pb: 1 }}>
                    <Stack direction="row" spacing={1} sx={{ mt: 1, mb: 2, flexWrap: 'wrap', gap: 0.5 }}>
                        {[
                            { key: 'trials', label: `Trials Expiring (${expiringTrials.length})`, color: '#F59E0B' },
                            { key: 'subs', label: `Subs Ending (${endingSubs.length})`, color: '#3B82F6' },
                            { key: 'suspended', label: `Suspended (${suspendedOrgs.length})`, color: '#EF4444' },
                            { key: 'pending', label: `Pending (${pendingOrgs.length})`, color: '#D97706' },
                        ].map(t => (
                            <Chip key={t.key} label={t.label} onClick={() => { setAlertsTab(t.key); setAlertPage(0); }}
                                sx={{
                                    fontWeight: 700, fontSize: '0.7rem', cursor: 'pointer',
                                    bgcolor: alertsTab === t.key ? alpha(t.color, 0.12) : 'transparent',
                                    color: alertsTab === t.key ? t.color : 'text.secondary',
                                    border: `1px solid ${alertsTab === t.key ? alpha(t.color, 0.3) : 'var(--color-border)'}`,
                                    '&:hover': { bgcolor: alpha(t.color, 0.08) }
                                }} />
                        ))}
                    </Stack>
                    <Divider sx={{ mb: 2 }} />

                    {/* Tab: Trials Expiring — columns: #, Organization, Trial Ends, Days Left */}
                    {alertsTab === 'trials' && (
                        expiringTrials.length === 0
                            ? <Typography color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>No trials expiring within 7 days</Typography>
                            : <>
                                <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 'var(--radius-md)' }}>
                                    <Table size="small">
                                        <TableHead><TableRow sx={{ bgcolor: 'var(--color-bg)' }}>{['#', 'Organization', 'Trial Ends', 'Days Left'].map(h => thCell(h))}</TableRow></TableHead>
                                        <TableBody>
                                            {expiringTrials.slice(alertPage * alertRpp, alertPage * alertRpp + alertRpp).map((t, i) => (
                                                <TableRow key={t.id || i} hover>
                                                    <TableCell>{alertPage * alertRpp + i + 1}</TableCell>
                                                    <TableCell><Typography variant="body2" fontWeight={700}>{t.name}</Typography></TableCell>
                                                    <TableCell>{fmtDate(t.trialEndsAt)}</TableCell>
                                                    <TableCell>
                                                        <Chip label={`${t.daysLeft}d`} size="small" sx={{ fontWeight: 700, fontSize: '0.7rem', bgcolor: t.daysLeft <= 2 ? alpha('#EF4444', 0.1) : alpha('#F59E0B', 0.1), color: t.daysLeft <= 2 ? '#DC2626' : '#D97706' }} />
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                                <TablePagination component="div" count={expiringTrials.length} page={alertPage}
                                    onPageChange={(_, p) => setAlertPage(p)} rowsPerPage={alertRpp}
                                    onRowsPerPageChange={e => { setAlertRpp(+e.target.value); setAlertPage(0); }}
                                    rowsPerPageOptions={[5, 10, 25]} sx={{ mt: 0.5 }} />
                            </>
                    )}

                    {/* Tab: Subscriptions Ending — columns: #, Organization, Plan, Ends On */}
                    {alertsTab === 'subs' && (
                        endingSubs.length === 0
                            ? <Typography color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>No subscriptions ending this month</Typography>
                            : <>
                                <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 'var(--radius-md)' }}>
                                    <Table size="small">
                                        <TableHead><TableRow sx={{ bgcolor: 'var(--color-bg)' }}>{['#', 'Organization', 'Plan', 'Ends On'].map(h => thCell(h))}</TableRow></TableHead>
                                        <TableBody>
                                            {endingSubs.slice(alertPage * alertRpp, alertPage * alertRpp + alertRpp).map((s, i) => (
                                                <TableRow key={s.id || i} hover>
                                                    <TableCell>{alertPage * alertRpp + i + 1}</TableCell>
                                                    <TableCell><Typography variant="body2" fontWeight={700}>{s.name}</Typography></TableCell>
                                                    <TableCell>{planChip(s.subscriptionPlan)}</TableCell>
                                                    <TableCell>{fmtDate(s.subscriptionEndDate)}</TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                                <TablePagination component="div" count={endingSubs.length} page={alertPage}
                                    onPageChange={(_, p) => setAlertPage(p)} rowsPerPage={alertRpp}
                                    onRowsPerPageChange={e => { setAlertRpp(+e.target.value); setAlertPage(0); }}
                                    rowsPerPageOptions={[5, 10, 25]} sx={{ mt: 0.5 }} />
                            </>
                    )}

                    {/* Tab: Suspended — columns: #, Organization, Email, Plan, Action */}
                    {alertsTab === 'suspended' && (
                        suspendedOrgs.length === 0
                            ? <Typography color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>No suspended tenants</Typography>
                            : <>
                                <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 'var(--radius-md)' }}>
                                    <Table size="small">
                                        <TableHead><TableRow sx={{ bgcolor: 'var(--color-bg)' }}>{['#', 'Organization', 'Email', 'Plan', 'Action'].map(h => thCell(h))}</TableRow></TableHead>
                                        <TableBody>
                                            {suspendedOrgs.slice(alertPage * alertRpp, alertPage * alertRpp + alertRpp).map((org, i) => (
                                                <TableRow key={org.id || i} hover>
                                                    <TableCell>{alertPage * alertRpp + i + 1}</TableCell>
                                                    <TableCell><Typography variant="body2" fontWeight={700}>{org.name}</Typography></TableCell>
                                                    <TableCell><Typography variant="body2" color="text.secondary">{org.email || '—'}</Typography></TableCell>
                                                    <TableCell>{planChip(org.subscriptionPlan)}</TableCell>
                                                    <TableCell>
                                                        <Button size="small" variant="outlined"
                                                            onClick={async (e) => {
                                                                e.stopPropagation();
                                                                try { await superAdminService.updateCompanyStatus(org.id, true); setSnack({ open: true, message: `${org.name} reactivated!`, severity: 'success' }); loadData(); }
                                                                catch { setSnack({ open: true, message: 'Failed to reactivate', severity: 'error' }); }
                                                            }}
                                                            sx={{ fontWeight: 700, textTransform: 'none', fontSize: '0.7rem' }}>Reactivate</Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                                <TablePagination component="div" count={suspendedOrgs.length} page={alertPage}
                                    onPageChange={(_, p) => setAlertPage(p)} rowsPerPage={alertRpp}
                                    onRowsPerPageChange={e => { setAlertRpp(+e.target.value); setAlertPage(0); }}
                                    rowsPerPageOptions={[5, 10, 25]} sx={{ mt: 0.5 }} />
                            </>
                    )}

                    {/* Tab: Pending Activation — columns: #, Organization, Email, Action */}
                    {alertsTab === 'pending' && (
                        pendingOrgs.length === 0
                            ? <Typography color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>No pending activations</Typography>
                            : <>
                                <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 'var(--radius-md)' }}>
                                    <Table size="small">
                                        <TableHead><TableRow sx={{ bgcolor: 'var(--color-bg)' }}>{['#', 'Organization', 'Email', 'Action'].map(h => thCell(h))}</TableRow></TableHead>
                                        <TableBody>
                                            {pendingOrgs.slice(alertPage * alertRpp, alertPage * alertRpp + alertRpp).map((org, i) => (
                                                <TableRow key={org.id || i} hover>
                                                    <TableCell>{alertPage * alertRpp + i + 1}</TableCell>
                                                    <TableCell><Typography variant="body2" fontWeight={700}>{org.name}</Typography></TableCell>
                                                    <TableCell><Typography variant="body2" color="text.secondary">{org.email || '—'}</Typography></TableCell>
                                                    <TableCell>
                                                        <Button size="small" variant="outlined"
                                                            startIcon={resendingId === org.id ? <CircularProgress size={14} /> : <MailOutline sx={{ fontSize: 15 }} />}
                                                            disabled={resendingId === org.id}
                                                            onClick={(e) => { e.stopPropagation(); handleResendActivation(org.id); }}
                                                            sx={{ fontWeight: 700, textTransform: 'none', fontSize: '0.7rem' }}>Resend</Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                                <TablePagination component="div" count={pendingOrgs.length} page={alertPage}
                                    onPageChange={(_, p) => setAlertPage(p)} rowsPerPage={alertRpp}
                                    onRowsPerPageChange={e => { setAlertRpp(+e.target.value); setAlertPage(0); }}
                                    rowsPerPageOptions={[5, 10, 25]} sx={{ mt: 0.5 }} />
                            </>
                    )}
                </DialogContent>
            </Dialog>

            {/* ═══════════ Snackbar ═══════════ */}
            <Snackbar open={snack.open} autoHideDuration={4000} onClose={() => setSnack(s => ({ ...s, open: false }))} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
                <Alert severity={snack.severity} variant="filled" onClose={() => setSnack(s => ({ ...s, open: false }))}>{snack.message}</Alert>
            </Snackbar>
        </Box>
    );
}
