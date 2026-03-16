import { useState } from 'react';
import {
    Typography, Box, Card, CardContent, Grid, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, Chip, Button, Tab, Tabs,
    LinearProgress, Divider, Avatar, Snackbar, Alert
} from '@mui/material';
import {
    Assessment, TrendingUp, TrendingDown, Download, PictureAsPdf,
    Send, AccountBalance, Payments, Receipt, AccessTime, Business
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { getRoleConfig } from '../../config/roleConfig';
import reportService from '../../services/reportService';
import { useEffect } from 'react';
import { STATUS_CONFIG } from '../../config/constants';
import { alpha } from '@mui/material/styles';
import { DashboardSkeleton, TableSkeleton } from '../../components/ui/Skeleton';

/* ─── Stat Card ─── */
const StatCard = ({ title, value, subtitle, icon: Icon, gradient, delay = 0 }) => (
    <Card sx={{
        position: 'relative', overflow: 'hidden', border: 'none', background: gradient, color: '#fff',
        animation: `fadeInUp 0.5s var(--ease-out-expo) ${delay}ms both`,
        '&:hover': { transform: 'translateY(-2px)', boxShadow: 2 },
    }}>
        <Box sx={{ position: 'absolute', top: -15, right: -15, width: 70, height: 70, borderRadius: '50%', background: 'rgba(255,255,255,0.1)' }} />
        <CardContent sx={{ position: 'relative', p: 2, '&:last-child': { pb: 2 } }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                    <Typography variant="caption" sx={{ opacity: 0.85, fontWeight: 500, fontSize: '0.68rem' }}>{title}</Typography>
                    <Typography variant="h4" fontWeight={800} sx={{ lineHeight: 1.1 }}>{value}</Typography>
                    {subtitle && <Typography variant="caption" sx={{ opacity: 0.7, fontSize: '0.6rem' }}>{subtitle}</Typography>}
                </Box>
                <Box sx={{ width: 36, height: 36, borderRadius: '10px', background: 'rgba(255,255,255,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon sx={{ fontSize: 18 }} />
                </Box>
            </Box>
        </CardContent>
    </Card>
);

/* ─── Project P&L Data ─── */

const fmt = (v) => v >= 1e6 ? `$${(v / 1e6).toFixed(2)}M` : `$${(v / 1000).toFixed(0)}K`;

export default function ReportsPage() {
    const { user } = useAuth();
    const roleConfig = getRoleConfig(user?.role);
    const isAccountant = roleConfig.dashboardType === 'accounts';
    const isHR = roleConfig.dashboardType === 'hr';

    const [data, setData] = useState({
        pnl: [],
        expenses: [],
        ot: [],
        weekly: null,
        headcount: [],
        turnover: [],
        leaveUtil: [],
        permits: [],
        stats: null
    });
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState(0);
    const [snackbar, setSnackbar] = useState({ open: false, message: '' });

    useEffect(() => {
        loadData();
    }, [isHR]);

    const loadData = async () => {
        try {
            setLoading(true);
            if (isHR) {
                const [headcountData, docExpiry] = await Promise.all([
                    reportService.getHeadcountReport(),
                    reportService.getDocExpiryReport()
                ]);
                setData(prev => ({
                    ...prev,
                    headcount: Array.isArray(headcountData) ? headcountData : [],
                    turnover: [],
                    leaveUtil: [],
                    permits: Array.isArray(docExpiry) ? docExpiry : [],
                    stats: null
                }));
            } else {
                const [pnl, expenses, otData, trend] = await Promise.all([
                    reportService.getProjectPerformance(),
                    reportService.getFinancialSummary(),
                    reportService.getOTReport(),
                    reportService.getProfitabilityTrend()
                ]);
                setData(prev => ({
                    ...prev,
                    pnl: pnl?.projects || (Array.isArray(pnl) ? pnl : []),
                    expenses: expenses?.breakdown || (Array.isArray(expenses) ? expenses : []),
                    ot: Array.isArray(otData) ? otData : (pnl?.otReport || []),
                    weekly: trend
                }));
            }
        } catch (error) {
            console.error('Failed to load reports:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleShare = () => setSnackbar({ open: true, message: 'Weekly report sent to Owner (Noor Director) ✓' });

    if (loading) return <LinearProgress />;

    const { pnl, expenses, ot, weekly, headcount, turnover, leaveUtil, permits } = data;

    if (isHR) {
        const hrTab = tab;
        const totalWorkers = headcount.reduce((s, p) => s + (p.total || 0), 0);
        const totalR1 = headcount.reduce((s, p) => s + (p.r1 || 0), 0);
        const totalR2 = headcount.reduce((s, p) => s + (p.r2 || 0), 0);
        const totalLocal = headcount.reduce((s, p) => s + (p.local || 0), 0);
        const recentTurnover = turnover.length > 0 ? turnover[turnover.length - 1] : { exits: 0, headcount: 1, hires: 0, month: '-' };
        const totalExpiring = permits.reduce((s, p) => s + (p.expiring30 || 0), 0);
        const totalExpired = permits.reduce((s, p) => s + (p.expired || 0), 0);

        return (
            <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Box>
                        <Typography variant="h4" fontWeight={700}>HR — Workforce Reports</Typography>
                        <Typography variant="body2" color="text.secondary">Headcount analytics · Turnover · Leave utilization · Permit compliance</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                        <Button variant="outlined" size="small" startIcon={<PictureAsPdf sx={{ fontSize: 16 }} />} sx={{ textTransform: 'none', fontWeight: 600 }}>Export PDF</Button>
                        <Button variant="outlined" size="small" startIcon={<Download sx={{ fontSize: 16 }} />} sx={{ textTransform: 'none', fontWeight: 600 }}>Export Excel</Button>
                    </Box>
                </Box>

                <Grid container spacing={1.5} sx={{ mb: 2 }}>
                    {[
                        { title: 'Total Headcount', value: totalWorkers, subtitle: `${totalLocal} local · ${totalWorkers - totalLocal} foreign`, icon: Assessment, gradient: 'linear-gradient(135deg, #3B82F6 0%, #6366F1 100%)' },
                        { title: 'Monthly Turnover', value: `${((recentTurnover.exits / Math.max(1, recentTurnover.headcount)) * 100).toFixed(1)}%`, subtitle: `${recentTurnover.hires} hires · ${recentTurnover.exits} exits (${recentTurnover.month})`, icon: TrendingDown, gradient: 'linear-gradient(135deg, #10B981 0%, #059669 100%)' },
                        { title: 'Skill Tier Mix', value: `${totalR1}:${totalR2}`, subtitle: `R1 (${((totalR1 / Math.max(1, totalR1 + totalR2)) * 100).toFixed(0)}%) · R2 (${((totalR2 / Math.max(1, totalR1 + totalR2)) * 100).toFixed(0)}%)`, icon: TrendingUp, gradient: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)' },
                        { title: 'Compliance Alerts', value: totalExpiring + totalExpired, subtitle: `${totalExpiring} expiring · ${totalExpired} expired`, icon: AccessTime, gradient: totalExpired > 0 ? 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)' : 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)' },
                    ].map((c, i) => (
                        <Grid item xs={6} sm={3} key={c.title}><StatCard {...c} delay={i * 50} /></Grid>
                    ))}
                </Grid>

                <Tabs value={hrTab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
                    <Tab label="Headcount by Project" />
                    <Tab label="Turnover Trend" />
                    <Tab label="Leave Utilization" />
                    <Tab label="Permit Compliance" />
                </Tabs>

                {hrTab === 0 && (
                    <Card>
                        <Box sx={{ px: 2, pt: 2, pb: 1 }}><Typography variant="subtitle2" fontWeight={700}>Workforce Distribution — By Project & Nationality</Typography></Box>
                        <TableContainer>
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Project</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="center">🇸🇬 SG</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="center">🇲🇾 MY</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="center">🇮🇳 IN</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="center">🇧🇩 BD</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="center">🇲🇲 MM</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="center">🇹🇭 TH</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="center">Total</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="center">R1</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="center">R2</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="center">Local</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {headcount.map(p => (
                                        <TableRow key={p.project}>
                                            <TableCell><Typography variant="body2" fontWeight={600} fontSize="0.78rem">{p.project}</Typography></TableCell>
                                            {[p.sg, p.my, p.ind, p.bd, p.mm, p.th].map((v, i) => (
                                                <TableCell key={i} align="center"><Typography variant="body2">{v || 0}</Typography></TableCell>
                                            ))}
                                            <TableCell align="center"><Chip label={p.total || 0} size="small" /></TableCell>
                                            <TableCell align="center"><Chip label={p.r1 || 0} size="small" color="success" /></TableCell>
                                            <TableCell align="center"><Chip label={p.r2 || 0} size="small" /></TableCell>
                                            <TableCell align="center"><Chip label={p.local || 0} size="small" color="primary" /></TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Card>
                )}

                {hrTab === 1 && (
                    <Card>
                        <Box sx={{ px: 2, pt: 2, pb: 1 }}><Typography variant="subtitle2" fontWeight={700}>Hiring & Turnover — Last 6 Months</Typography></Box>
                        <TableContainer>
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Month</TableCell>
                                        <TableCell align="center">Hires</TableCell>
                                        <TableCell align="center">Exits</TableCell>
                                        <TableCell align="center">Net</TableCell>
                                        <TableCell align="right">Headcount</TableCell>
                                        <TableCell align="right">Turnover %</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {turnover.map(m => (
                                        <TableRow key={m.month}>
                                            <TableCell>{m.month}</TableCell>
                                            <TableCell align="center">+{m.hires}</TableCell>
                                            <TableCell align="center">-{m.exits}</TableCell>
                                            <TableCell align="center">{m.hires - m.exits}</TableCell>
                                            <TableCell align="right">{m.headcount}</TableCell>
                                            <TableCell align="right">{((m.exits / Math.max(1, m.headcount)) * 100).toFixed(1)}%</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Card>
                )}

                {hrTab === 2 && (
                    <Card>
                        <Box sx={{ px: 2, pt: 2, pb: 1 }}><Typography variant="subtitle2" fontWeight={700}>Leave Utilization — Average per Worker (YTD)</Typography></Box>
                        <TableContainer>
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Type</TableCell>
                                        <TableCell align="center">Entitled</TableCell>
                                        <TableCell align="center">Used</TableCell>
                                        <TableCell>Util %</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {leaveUtil.map(l => (
                                        <TableRow key={l.type}>
                                            <TableCell>{l.type}</TableCell>
                                            <TableCell align="center">{l.entitled}</TableCell>
                                            <TableCell align="center">{l.avgUsed}</TableCell>
                                            <TableCell><LinearProgress variant="determinate" value={l.utilPct} /></TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Card>
                )}

                {hrTab === 3 && (
                    <Card>
                        <Box sx={{ px: 2, pt: 2, pb: 1 }}><Typography variant="subtitle2" fontWeight={700}>Document & Permit Compliance Status</Typography></Box>
                        <TableContainer>
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Category</TableCell>
                                        <TableCell align="center">Total</TableCell>
                                        <TableCell align="center">Valid</TableCell>
                                        <TableCell align="center">Expiring</TableCell>
                                        <TableCell align="center">Expired</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {permits.map(p => (
                                        <TableRow key={p.category}>
                                            <TableCell>{p.category}</TableCell>
                                            <TableCell align="center">{p.total}</TableCell>
                                            <TableCell align="center">{p.valid}</TableCell>
                                            <TableCell align="center">{p.expiring30}</TableCell>
                                            <TableCell align="center" sx={{ color: 'error.main' }}>{p.expired}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Card>
                )}
            </Box>
        );
    }

    const totalBudget = pnl.reduce((s, p) => s + (p.budget || 0), 0);
    const totalSpent = pnl.reduce((s, p) => s + (p.spent || 0), 0);
    const totalCollected = pnl.reduce((s, p) => s + (p.collected || 0), 0);
    const totalPending = pnl.reduce((s, p) => s + (p.pendingInvoice || 0), 0);

    const weeklySummary = weekly || { totalIncome: 0, totalExpenses: 0, netCashflow: 0, invoicesSent: 0, invoicesPaid: 0, invoicesOverdue: 0, budgetRequestsPending: 0, totalOTHours: 0, totalOTCost: 0 };

    return (
        <Box>
            {loading ? (
                <DashboardSkeleton />
            ) : (
                <>
                    {/* Header */}
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                        <Box>
                            <Typography variant="h4" fontWeight={700}>
                                {isAccountant ? 'Financial Reports' : 'Reports & Analytics'}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                {isAccountant ? 'Project P&L, expenses, OT costs, and weekly owner summary' : 'Generate reports and view KPI dashboards'}
                            </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                            <Button variant="outlined" size="small" startIcon={<PictureAsPdf sx={{ fontSize: 16 }} />} onClick={() => setSnackbar({ open: true, message: 'Exporting PDF report...' })} sx={{ textTransform: 'none', fontWeight: 600 }}>Export PDF</Button>
                            <Button variant="outlined" size="small" startIcon={<Download sx={{ fontSize: 16 }} />} onClick={() => setSnackbar({ open: true, message: 'Exporting Excel report...' })} sx={{ textTransform: 'none', fontWeight: 600 }}>Export Excel</Button>
                            {isAccountant && (
                                <Button variant="contained" size="small" startIcon={<Send sx={{ fontSize: 16 }} />} onClick={handleShare} sx={{ textTransform: 'none', fontWeight: 600 }}>
                                    Share to Owner
                                </Button>
                            )}
                        </Box>
                    </Box>

                    {/* KPI Cards */}
                    <Grid container spacing={1.5} sx={{ mb: 2 }}>
                        {[
                            { title: 'Total Budget', value: fmt(totalBudget), subtitle: `${pnl.length} active projects`, icon: AccountBalance, gradient: 'linear-gradient(135deg, #0F172A 0%, #334155 100%)' },
                            { title: 'Total Spent', value: fmt(totalSpent), subtitle: `${totalBudget > 0 ? Math.round(totalSpent / totalBudget * 100) : 0}% utilized`, icon: Payments, gradient: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)' },
                            { title: 'Collected', value: fmt(totalCollected), subtitle: `${totalSpent > 0 ? Math.round(totalCollected / totalSpent * 100) : 0}% collection`, icon: Receipt, gradient: 'linear-gradient(135deg, #10B981 0%, #059669 100%)' },
                            { title: 'Pending', value: fmt(totalPending), subtitle: 'Outstanding invoices', icon: AccessTime, gradient: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)' },
                        ].map((c, i) => (
                            <Grid key={c.title} item xs={12} sm={6} lg={3}><StatCard {...c} delay={i * 50} /></Grid>
                        ))}
                    </Grid>

                    {/* Tabs */}
                    <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2, '& .MuiTab-root': { textTransform: 'none', fontWeight: 600, fontSize: '0.85rem' } }}>
                        <Tab label="Project P&L" />
                        <Tab label="Expense Breakdown" />
                        <Tab label="OT Report" />
                        <Tab label="Weekly Summary" />
                    </Tabs>

                    {/* ═══ TAB 0: PROJECT P&L ═══ */}
                    {tab === 0 && (
                        <Card>
                            <Box sx={{ p: 2, pb: 1 }}><Typography variant="h6" fontWeight={700} fontSize="1rem">Project Profit & Loss</Typography></Box>
                            <TableContainer>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Project</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="right">Budget</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="right">Spent</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="right">Invoiced</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="right">Collected</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="right">P&L</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem', minWidth: 100 }}>Progress</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Health</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {pnl.map(p => {
                                            const prof = (p.collected || 0) - (p.spent || 0);
                                            const health = (p.spent || 0) / (p.budget || 1) > 0.9 ? 'Critical' : (p.spent || 0) / (p.budget || 1) > 0.7 ? 'Warning' : 'Healthy';
                                            const healthColor = health === 'Critical' ? '#EF4444' : health === 'Warning' ? '#F59E0B' : '#10B981';
                                            return (
                                                <TableRow key={p.name} hover>
                                                    <TableCell>
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                            <Avatar sx={{ width: 24, height: 24, fontSize: '0.55rem', bgcolor: '#EEF2FF', color: '#6366F1' }}><Business sx={{ fontSize: 14 }} /></Avatar>
                                                            <Typography variant="body2" fontWeight={600} fontSize="0.78rem">{p.name}</Typography>
                                                        </Box>
                                                    </TableCell>
                                                    <TableCell align="right"><Typography variant="body2">{fmt(p.budget || 0)}</Typography></TableCell>
                                                    <TableCell align="right"><Typography variant="body2" fontWeight={500}>{fmt(p.spent || 0)}</Typography></TableCell>
                                                    <TableCell align="right"><Typography variant="body2">{fmt(p.invoiced || 0)}</Typography></TableCell>
                                                    <TableCell align="right"><Typography variant="body2" color="success.main" fontWeight={500}>{fmt(p.collected || 0)}</Typography></TableCell>
                                                    <TableCell align="right">
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, justifyContent: 'flex-end' }}>
                                                            {prof >= 0 ? <TrendingUp sx={{ fontSize: 14, color: '#10B981' }} /> : <TrendingDown sx={{ fontSize: 14, color: '#EF4444' }} />}
                                                            <Typography variant="body2" fontWeight={700} color={prof >= 0 ? 'success.main' : 'error.main'}>{fmt(Math.abs(prof))}</Typography>
                                                        </Box>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                            <LinearProgress variant="determinate" value={p.progress || 0} sx={{ flex: 1, height: 6, borderRadius: 3 }} />
                                                            <Typography variant="caption" fontWeight={600} sx={{ minWidth: 28 }}>{p.progress || 0}%</Typography>
                                                        </Box>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Chip label={health} size="small" sx={{ bgcolor: `${healthColor}20`, color: healthColor, fontWeight: 700, fontSize: '0.6rem', height: 20 }} />
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
                                        <TableRow sx={{ bgcolor: '#F8FAFC' }}>
                                            <TableCell><Typography variant="body2" fontWeight={700}>TOTAL</Typography></TableCell>
                                            <TableCell align="right"><Typography variant="body2" fontWeight={700}>{fmt(totalBudget)}</Typography></TableCell>
                                            <TableCell align="right"><Typography variant="body2" fontWeight={700}>{fmt(totalSpent)}</Typography></TableCell>
                                            <TableCell align="right"><Typography variant="body2" fontWeight={700}>{fmt(pnl.reduce((s, p) => s + (p.invoiced || 0), 0))}</Typography></TableCell>
                                            <TableCell align="right"><Typography variant="body2" fontWeight={700} color="success.main">{fmt(totalCollected)}</Typography></TableCell>
                                            <TableCell align="right"><Typography variant="body2" fontWeight={700} color={totalCollected - totalSpent >= 0 ? 'success.main' : 'error.main'}>{fmt(Math.abs(totalCollected - totalSpent))}</Typography></TableCell>
                                            <TableCell colSpan={2}></TableCell>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Card>
                    )}

                    {/* ═══ TAB 1: EXPENSE BREAKDOWN ═══ */}
                    {tab === 1 && (
                        <Card>
                            <Box sx={{ p: 2, pb: 1 }}><Typography variant="h6" fontWeight={700} fontSize="1rem">Total Expenses by Category</Typography></Box>
                            <TableContainer>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Category</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="right">Total Expense</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="right">% of Total</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem', minWidth: 200 }}>Distribution</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {expenses.map(cat => (
                                            <TableRow key={cat.category} hover>
                                                <TableCell>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                        <Box sx={{ width: 12, height: 12, borderRadius: 2, bgcolor: cat.color }} />
                                                        <Typography variant="body2" fontWeight={600}>{cat.category}</Typography>
                                                    </Box>
                                                </TableCell>
                                                <TableCell align="right"><Typography variant="body2" fontWeight={600}>{fmt(cat.total)}</Typography></TableCell>
                                                <TableCell align="right"><Typography variant="body2" fontWeight={500}>{cat.pct}%</Typography></TableCell>
                                                <TableCell>
                                                    <LinearProgress variant="determinate" value={cat.pct} sx={{ height: 10, borderRadius: 5, bgcolor: '#E2E8F0', '& .MuiLinearProgress-bar': { bgcolor: cat.color, borderRadius: 5 } }} />
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                        <TableRow sx={{ bgcolor: '#F8FAFC' }}>
                                            <TableCell><Typography variant="body2" fontWeight={700}>TOTAL</Typography></TableCell>
                                            <TableCell align="right"><Typography variant="body2" fontWeight={700}>{fmt(expenses.reduce((s, c) => s + c.total, 0))}</Typography></TableCell>
                                            <TableCell align="right"><Typography variant="body2" fontWeight={700}>100%</Typography></TableCell>
                                            <TableCell></TableCell>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </TableContainer>

                            {/* Per-project expense breakdown */}
                            <Box sx={{ p: 2, pt: 3 }}><Typography variant="subtitle2" fontWeight={700}>Per-Project Cost Split</Typography></Box>
                            <TableContainer>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Project</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="right">Materials</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="right">Labor</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="right">OT Cost</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="right">Subcontractor</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="right">Total</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {pnl.map(p => (
                                            <TableRow key={p.name} hover>
                                                <TableCell><Typography variant="body2" fontWeight={600} fontSize="0.78rem">{p.name}</Typography></TableCell>
                                                <TableCell align="right"><Typography variant="caption">{fmt(p.materialsCost || 0)}</Typography></TableCell>
                                                <TableCell align="right"><Typography variant="caption">{fmt(p.laborCost || 0)}</Typography></TableCell>
                                                <TableCell align="right"><Typography variant="caption" color="warning.main">{fmt(p.otCost || 0)}</Typography></TableCell>
                                                <TableCell align="right"><Typography variant="caption">{fmt(p.subcontractorCost || 0)}</Typography></TableCell>
                                                <TableCell align="right"><Typography variant="body2" fontWeight={700}>{fmt(p.spent || 0)}</Typography></TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Card>
                    )}

                    {/* ═══ TAB 2: OT REPORT ═══ */}
                    {tab === 2 && (
                        <Card>
                            <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Box>
                                    <Typography variant="h6" fontWeight={700} fontSize="1rem">Overtime Report</Typography>
                                    <Typography variant="caption" color="text.secondary">Total: {ot.reduce((s, p) => s + (p.totalHours || 0), 0)} hours · ${ot.reduce((s, p) => s + (p.totalCost || 0), 0).toLocaleString()} cost</Typography>
                                </Box>
                                <Chip label={`${ot.reduce((s, p) => s + (p.flags || 0), 0)} flags`} size="small" sx={{ bgcolor: '#FEF2F2', color: '#EF4444', fontWeight: 700 }} />
                            </Box>
                            <TableContainer>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Project</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="center">Workers</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="right">Total OT Hours</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="right">Avg/Worker</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="right">OT Cost</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Highest Worker</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="center">Flags</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {ot.map(p => (
                                            <TableRow key={p.project} hover>
                                                <TableCell><Typography variant="body2" fontWeight={600} fontSize="0.78rem">{p.project}</Typography></TableCell>
                                                <TableCell align="center"><Chip label={p.workers || 0} size="small" sx={{ bgcolor: '#EFF6FF', color: '#3B82F6', fontWeight: 700, fontSize: '0.7rem', height: 22 }} /></TableCell>
                                                <TableCell align="right"><Typography variant="body2" fontWeight={500}>{p.totalHours || 0}h</Typography></TableCell>
                                                <TableCell align="right"><Typography variant="caption">{p.avgPerWorker || 0}h</Typography></TableCell>
                                                <TableCell align="right"><Typography variant="body2" fontWeight={700} color="primary">${(p.totalCost || 0).toLocaleString()}</Typography></TableCell>
                                                <TableCell><Typography variant="caption">{p.topWorker || '-'}</Typography></TableCell>
                                                <TableCell align="center">
                                                    {(p.flags || 0) > 0 ? <Chip label={`⚠ ${p.flags}`} size="small" sx={{ bgcolor: '#FEF2F2', color: '#EF4444', fontWeight: 700, fontSize: '0.6rem', height: 20 }} /> : <Chip label="✓" size="small" sx={{ bgcolor: '#ECFDF5', color: '#059669', fontWeight: 700, fontSize: '0.6rem', height: 20 }} />}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                        <TableRow sx={{ bgcolor: '#F8FAFC' }}>
                                            <TableCell><Typography variant="body2" fontWeight={700}>TOTAL</Typography></TableCell>
                                            <TableCell align="center"><Typography variant="body2" fontWeight={700}>{ot.reduce((s, p) => s + (p.workers || 0), 0)}</Typography></TableCell>
                                            <TableCell align="right"><Typography variant="body2" fontWeight={700}>{ot.reduce((s, p) => s + (p.totalHours || 0), 0)}h</Typography></TableCell>
                                            <TableCell align="right"><Typography variant="caption" fontWeight={600}>{Math.round(ot.reduce((s, p) => s + (p.totalHours || 0), 0) / Math.max(1, ot.reduce((s, p) => s + (p.workers || 0), 0)))}h</Typography></TableCell>
                                            <TableCell align="right"><Typography variant="body2" fontWeight={700} color="primary">${ot.reduce((s, p) => s + (p.totalCost || 0), 0).toLocaleString()}</Typography></TableCell>
                                            <TableCell></TableCell>
                                            <TableCell align="center"><Typography variant="caption" fontWeight={700} color="error.main">{ot.reduce((s, p) => s + (p.flags || 0), 0)}</Typography></TableCell>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Card>
                    )}

                    {/* ═══ TAB 3: WEEKLY SUMMARY ═══ */}
                    {tab === 3 && (
                        <Card>
                            <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Box>
                                    <Typography variant="h6" fontWeight={700} fontSize="1rem">Weekly Financial Summary</Typography>
                                    <Typography variant="caption" color="text.secondary">{weeklySummary.period}</Typography>
                                </Box>
                                <Button variant="contained" size="small" startIcon={<Send sx={{ fontSize: 14 }} />} onClick={handleShare} sx={{ textTransform: 'none', fontWeight: 600 }}>
                                    Send to Owner
                                </Button>
                            </Box>
                            <Divider />
                            <Box sx={{ p: 2 }}>
                                <Grid container spacing={2}>
                                    {/* Income & Expenses */}
                                    <Grid size={{ xs: 12, md: 6 }}>
                                        <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>Cash Flow</Typography>
                                        {[
                                            { label: 'Income (payments received)', value: `$${(weeklySummary.totalIncome || 0).toLocaleString()}`, color: '#10B981', sign: '+' },
                                            { label: 'Expenses (logged this week)', value: `$${(weeklySummary.totalExpenses || 0).toLocaleString()}`, color: '#EF4444', sign: '-' },
                                            { label: 'Net Cash Flow', value: `$${(weeklySummary.netCashflow || 0).toLocaleString()}`, color: (weeklySummary.netCashflow || 0) >= 0 ? '#10B981' : '#EF4444', sign: (weeklySummary.netCashflow || 0) >= 0 ? '+' : '-', bold: true },
                                        ].map((row, i) => (
                                            <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.8, borderBottom: row.bold ? 'none' : '1px solid #F1F5F9' }}>
                                                <Typography variant="body2" fontWeight={row.bold ? 700 : 400}>{row.label}</Typography>
                                                <Typography variant="body2" fontWeight={row.bold ? 800 : 600} color={row.color}>{row.sign}{row.value}</Typography>
                                            </Box>
                                        ))}
                                    </Grid>

                                    {/* Invoices */}
                                    <Grid size={{ xs: 12, md: 6 }}>
                                        <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>Invoice Activity</Typography>
                                        {[
                                            { label: 'Sent this week', key: 'invoicesSent', chip: 'primary' },
                                            { label: 'Paid this week', key: 'invoicesPaid', chip: 'success' },
                                            { label: 'Overdue items', key: 'invoicesOverdue', chip: 'error' },
                                        ].map((row, i) => (
                                            <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.6 }}>
                                                <Typography variant="body2">{row.label}</Typography>
                                                <Chip label={weeklySummary[row.key] || 0} size="small" color={row.chip} sx={{ fontWeight: 700, fontSize: '0.7rem', minWidth: 28 }} />
                                            </Box>
                                        ))}
                                    </Grid>

                                    {/* Payroll */}
                                    <Grid size={{ xs: 12, md: 6 }}>
                                        <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5, mt: 1 }}>Payroll & OT</Typography>
                                        {[
                                            { label: 'Payroll Status', value: weeklySummary.payrollProcessed ? 'Processed' : 'Pending', color: weeklySummary.payrollProcessed ? '#10B981' : '#F59E0B' },
                                            { label: 'Total OT Hours', value: `${weeklySummary.totalOTHours || 0}h`, color: '#64748B' },
                                            { label: 'Total OT Cost', value: `$${(weeklySummary.totalOTCost || 0).toLocaleString()}`, color: '#F59E0B' },
                                        ].map((row, i) => (
                                            <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.8, borderBottom: '1px solid #F1F5F9' }}>
                                                <Typography variant="body2">{row.label}</Typography>
                                                <Typography variant="body2" fontWeight={600} color={row.color}>{row.value}</Typography>
                                            </Box>
                                        ))}
                                    </Grid>

                                    {/* Pending */}
                                    <Grid size={{ xs: 12, md: 6 }}>
                                        <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5, mt: 1 }}>Outstanding Items</Typography>
                                        {[
                                            { label: 'Budget Requests Pending', value: weeklySummary.budgetRequestsPending || 0, color: '#8B5CF6' },
                                            { label: 'Pending Invoice Payments', value: `$${(totalPending / 1000).toFixed(0)}K`, color: '#F59E0B' },
                                            { label: 'Budget Remaining', value: fmt(totalBudget - totalSpent), color: '#10B981' },
                                        ].map((row, i) => (
                                            <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.8, borderBottom: '1px solid #F1F5F9' }}>
                                                <Typography variant="body2">{row.label}</Typography>
                                                <Typography variant="body2" fontWeight={600} color={row.color}>{row.value}</Typography>
                                            </Box>
                                        ))}
                                    </Grid>
                                </Grid>
                            </Box>
                        </Card>
                    )
                    }
                </>
            )}
            <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar({ ...snackbar, open: false })} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
                <Alert severity="success" variant="filled" onClose={() => setSnackbar({ ...snackbar, open: false })}>{snackbar.message}</Alert>
            </Snackbar>
        </Box>
    );
}
