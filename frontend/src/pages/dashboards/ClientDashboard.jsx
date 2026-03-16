import { useState, useEffect } from 'react';
import {
    Box, Typography, Card, CardContent, Chip, Grid, Avatar,
    LinearProgress, Divider, Stack, CircularProgress, Alert,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow
} from '@mui/material';
import {
    Business, Receipt, Timeline, AccountBalance,
    TrendingUp, CheckCircle, Schedule, AttachMoney,
    ArrowForward
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import apiClient from '../../services/api';

const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount || 0);

const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
};

export default function ClientDashboard() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [projects, setProjects] = useState([]);
    const [financial, setFinancial] = useState(null);
    const [invoices, setInvoices] = useState([]);
    const [error, setError] = useState(null);

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const [projRes, finRes, invRes] = await Promise.all([
                apiClient.get('/client/projects').catch(() => ({ data: [] })),
                apiClient.get('/client/financial-summary').catch(() => ({ data: null })),
                apiClient.get('/client/invoices').catch(() => ({ data: [] })),
            ]);
            setProjects(projRes.data || []);
            setFinancial(finRes.data);
            setInvoices(invRes.data || []);
        } catch (e) {
            console.error('Failed to load client dashboard:', e);
            setError('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const activeProjects = projects.filter(p => p.status === 'IN_PROGRESS' || p.status === 'ACTIVE');
    const recentInvoices = invoices.slice(0, 5);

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
                    <Avatar sx={{ width: 40, height: 40, background: 'linear-gradient(135deg, #10B981, #059669)' }}>
                        {user?.firstName?.[0] || 'C'}
                    </Avatar>
                    <Box>
                        <Typography variant="overline" sx={{ fontWeight: 900, lineHeight: 1, display: 'block' }}>CLIENT PORTAL</Typography>
                        <Typography variant="h6" fontWeight={900} sx={{ lineHeight: 1 }}>{user?.firstName || 'Client'} {user?.lastName || ''}</Typography>
                    </Box>
                </Box>

                <Stack direction="row" spacing={4} sx={{ flex: 1 }}>
                    <Box sx={{ flex: 1, minWidth: 140 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                            <Business sx={{ fontSize: 14, color: 'text.secondary' }} />
                            <Typography variant="caption" fontWeight={800} color="text.secondary">PROJECTS</Typography>
                        </Box>
                        <Typography variant="h5" fontWeight={900}>{projects.length}</Typography>
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 140 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                            <TrendingUp sx={{ fontSize: 14, color: 'text.secondary' }} />
                            <Typography variant="caption" fontWeight={800} color="text.secondary">ACTIVE</Typography>
                        </Box>
                        <Typography variant="h5" fontWeight={900}>{activeProjects.length}</Typography>
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 140 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                            <Receipt sx={{ fontSize: 14, color: 'text.secondary' }} />
                            <Typography variant="caption" fontWeight={800} color="text.secondary">INVOICES</Typography>
                        </Box>
                        <Typography variant="h5" fontWeight={900}>{invoices.length}</Typography>
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 140 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                            <AccountBalance sx={{ fontSize: 14, color: 'text.secondary' }} />
                            <Typography variant="caption" fontWeight={800} color="text.secondary">OUTSTANDING</Typography>
                        </Box>
                        <Typography variant="h5" fontWeight={900} color="warning.main">
                            {financial ? formatCurrency(financial.outstandingBalance) : '$0'}
                        </Typography>
                    </Box>
                </Stack>
            </Box>

            {error && <Alert severity="error" sx={{ mx: 2, mt: 1 }}>{error}</Alert>}

            <Box sx={{ flex: 1, display: 'flex', gap: 2, p: 2, overflow: 'auto', bgcolor: 'var(--color-bg)' }}>
                {/* ── Column 1: Projects & Invoices ── */}
                <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, overflow: 'hidden' }}>
                    {/* My Projects */}
                    <Card variant="outlined" sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                        <Box sx={{ p: 2, borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="caption" fontWeight={900}>MY PROJECTS</Typography>
                            <Chip label={`${activeProjects.length} Active`} size="small" color="primary" sx={{ fontWeight: 900, height: 18, fontSize: '0.6rem' }} />
                        </Box>
                        <Box sx={{ flex: 1, overflow: 'auto', p: 0 }}>
                            {projects.length > 0 ? projects.map((p, i) => (
                                <Box key={p.id || i} sx={{ p: 2, borderBottom: '1px solid var(--color-border)' }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                                        <Box>
                                            <Typography variant="body2" fontWeight={800}>{p.name || p.projectName}</Typography>
                                            <Typography variant="caption" color="text.secondary">{p.location || ''}</Typography>
                                        </Box>
                                        <Chip
                                            label={p.status}
                                            size="small"
                                            variant="outlined"
                                            color={p.status === 'COMPLETED' ? 'success' : p.status === 'IN_PROGRESS' || p.status === 'ACTIVE' ? 'primary' : 'default'}
                                            sx={{ fontWeight: 800, fontSize: '0.55rem', height: 18 }}
                                        />
                                    </Box>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <LinearProgress
                                            variant="determinate"
                                            value={p.progress || p.completionPercentage || 0}
                                            sx={{ flex: 1, height: 6, borderRadius: 3 }}
                                        />
                                        <Typography variant="caption" fontWeight={800}>
                                            {p.progress || p.completionPercentage || 0}%
                                        </Typography>
                                    </Box>
                                    <Box sx={{ display: 'flex', gap: 2, mt: 0.5 }}>
                                        <Typography variant="caption" color="text.secondary">
                                            Start: {formatDate(p.startDate)}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            End: {formatDate(p.endDate || p.expectedEndDate)}
                                        </Typography>
                                    </Box>
                                </Box>
                            )) : (
                                <Box sx={{ p: 4, textAlign: 'center' }}>
                                    <Typography variant="caption" color="text.secondary">No projects assigned</Typography>
                                </Box>
                            )}
                        </Box>
                    </Card>
                </Box>

                {/* ── Column 2: Financial & Invoices ── */}
                <Box sx={{ width: 380, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {/* Financial Summary */}
                    <Card variant="outlined" sx={{ p: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                            <AttachMoney sx={{ fontSize: 16, color: 'success.main' }} />
                            <Typography variant="caption" fontWeight={900}>FINANCIAL SUMMARY</Typography>
                        </Box>
                        {financial ? (
                            <Stack spacing={1}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Typography variant="caption" color="text.secondary">Total Invoiced</Typography>
                                    <Typography variant="caption" fontWeight={800}>{formatCurrency(financial.totalInvoiced)}</Typography>
                                </Box>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Typography variant="caption" color="text.secondary">Total Paid</Typography>
                                    <Typography variant="caption" fontWeight={800} color="success.main">{formatCurrency(financial.totalPaid)}</Typography>
                                </Box>
                                <Divider />
                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Typography variant="body2" fontWeight={900}>Outstanding</Typography>
                                    <Typography variant="body2" fontWeight={900} color="warning.main">{formatCurrency(financial.outstandingBalance)}</Typography>
                                </Box>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Typography variant="caption" color="text.secondary">Invoices</Typography>
                                    <Typography variant="caption" fontWeight={800}>{financial.invoiceCount}</Typography>
                                </Box>
                            </Stack>
                        ) : (
                            <Typography variant="caption" color="text.secondary">No financial data available</Typography>
                        )}
                    </Card>

                    {/* Recent Invoices */}
                    <Card variant="outlined" sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                        <Box sx={{ p: 2, borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="caption" fontWeight={900}>RECENT INVOICES</Typography>
                        </Box>
                        <Box sx={{ flex: 1, overflow: 'auto' }}>
                            {recentInvoices.length > 0 ? recentInvoices.map((inv, i) => (
                                <Box key={inv.id || i} sx={{ p: 1.5, px: 2, borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Box>
                                        <Typography variant="caption" fontWeight={700} display="block">
                                            {inv.invoiceNumber || `INV-${String(i + 1).padStart(3, '0')}`}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.6rem' }}>
                                            {formatDate(inv.invoiceDate || inv.createdAt)}
                                        </Typography>
                                    </Box>
                                    <Box sx={{ textAlign: 'right' }}>
                                        <Typography variant="caption" fontWeight={800} display="block">
                                            {formatCurrency(inv.totalAmount || inv.amount)}
                                        </Typography>
                                        <Chip
                                            label={inv.status}
                                            size="small"
                                            color={inv.status === 'PAID' ? 'success' : inv.status === 'OVERDUE' ? 'error' : 'warning'}
                                            sx={{ fontWeight: 800, fontSize: '0.5rem', height: 16 }}
                                        />
                                    </Box>
                                </Box>
                            )) : (
                                <Box sx={{ p: 3, textAlign: 'center' }}>
                                    <Typography variant="caption" color="text.secondary">No invoices</Typography>
                                </Box>
                            )}
                        </Box>
                    </Card>
                </Box>
            </Box>
        </Box>
    );
}
