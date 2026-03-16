import { useState, useEffect, useCallback } from 'react';
import {
    Box, Typography, Button, Card, CardContent, Chip, IconButton, Tooltip,
    TextField, InputAdornment, MenuItem, CircularProgress, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow, TablePagination,
    Dialog, DialogTitle, DialogContent, DialogActions, Divider, Stack,
    Snackbar, Alert, FormControl, InputLabel, Select, Grid, alpha, Paper, Avatar
} from '@mui/material';
import {
    Add, Search, Visibility, Receipt, Send, Payment,
    Refresh, AccountBalanceWallet, TrendingUp, WarningAmber,
    ReceiptLong, FilterList, AttachMoney, CreditCard,
    CheckCircle, Cancel, Schedule, ErrorOutline, MoreVert
} from '@mui/icons-material';
import platformBillingService from '../../services/platformBillingService';
import superAdminService from '../../services/superAdminService';

/* ═══════════════════════════════════════════════════════════════
   CONSTANTS
   ═══════════════════════════════════════════════════════════════ */
const PLANS = [
    { value: 'FREE', label: 'Free Trial', price: 0, color: '#6B7280' },
    { value: 'BASIC', label: 'Basic', price: 299, color: '#3B82F6' },
    { value: 'PREMIUM', label: 'Premium', price: 799, color: '#8B5CF6' },
    { value: 'ENTERPRISE', label: 'Enterprise', price: 1999, color: '#F59E0B' },
];

const INVOICE_STATUSES = [
    { value: '', label: 'All Statuses' },
    { value: 'DRAFT', label: 'Draft', color: '#9CA3AF' },
    { value: 'ISSUED', label: 'Issued', color: '#3B82F6' },
    { value: 'SENT', label: 'Sent', color: '#6366F1' },
    { value: 'PAID', label: 'Paid', color: '#10B981' },
    { value: 'OVERDUE', label: 'Overdue', color: '#EF4444' },
    { value: 'CANCELLED', label: 'Cancelled', color: '#9CA3AF' },
    { value: 'REFUNDED', label: 'Refunded', color: '#F59E0B' },
    { value: 'VOID', label: 'Void', color: '#6B7280' },
];

const INVOICE_TYPES = [
    { value: '', label: 'All Types' },
    { value: 'NEW_SUBSCRIPTION', label: 'New Subscription' },
    { value: 'RENEWAL', label: 'Renewal' },
    { value: 'PLAN_CHANGE', label: 'Plan Change' },
    { value: 'CANCELLATION', label: 'Cancellation' },
    { value: 'ADJUSTMENT', label: 'Adjustment' },
    { value: 'CREDIT_NOTE', label: 'Credit Note' },
];

const BILLING_PERIODS = [
    { value: 'MONTHLY', label: 'Monthly' },
    { value: 'QUARTERLY', label: 'Quarterly (3 months)' },
    { value: 'YEARLY', label: 'Yearly (10% discount)' },
];

const PAYMENT_METHODS = [
    'BANK_TRANSFER', 'CREDIT_CARD', 'DEBIT_CARD', 'FPX', 'CHEQUE', 'CASH'
];

/* ═══════════════════════════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════════════════════════ */
const getStatusChip = (status) => {
    const s = INVOICE_STATUSES.find(st => st.value === status) || { label: status, color: '#6B7280' };
    return (
        <Chip
            label={s.label || status}
            size="small"
            sx={{ fontWeight: 700, fontSize: '0.7rem', bgcolor: alpha(s.color, 0.1), color: s.color }}
        />
    );
};

const getTypeLabel = (type) => {
    const t = INVOICE_TYPES.find(it => it.value === type);
    return t ? t.label : (type || '').replace(/_/g, ' ');
};

const fmtRM = (amount) => {
    if (amount == null) return 'RM 0.00';
    const num = parseFloat(amount);
    const prefix = num < 0 ? '-RM ' : 'RM ';
    return prefix + Math.abs(num).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const fmtDate = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-MY', { day: '2-digit', month: 'short', year: 'numeric' });
};

const fmtDateTime = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleString('en-MY', {
        day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
};

/* ═══════════════════════════════════════════════════════════════
   COMPONENT
   ═══════════════════════════════════════════════════════════════ */
export default function BillingPlansPage() {
    // ── State ──
    const [stats, setStats] = useState(null);
    const [invoices, setInvoices] = useState([]);
    const [totalElements, setTotalElements] = useState(0);
    const [orgs, setOrgs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [snack, setSnack] = useState({ open: false, msg: '', severity: 'success' });

    // Filters & Pagination
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [typeFilter, setTypeFilter] = useState('');
    const [orgFilter, setOrgFilter] = useState('');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    // Dialogs
    const [generateOpen, setGenerateOpen] = useState(false);
    const [detailOpen, setDetailOpen] = useState(false);
    const [paymentOpen, setPaymentOpen] = useState(false);
    const [selectedInvoice, setSelectedInvoice] = useState(null);
    const [invoiceDetail, setInvoiceDetail] = useState(null);
    const [detailLoading, setDetailLoading] = useState(false);

    // Generate Invoice form
    const [genForm, setGenForm] = useState({
        organizationId: '', invoiceType: 'NEW_SUBSCRIPTION', planName: 'BASIC',
        previousPlan: '', billingPeriod: 'MONTHLY'
    });

    // Record Payment form
    const [payForm, setPayForm] = useState({
        amount: '', paymentMethod: 'BANK_TRANSFER', paymentRef: '', notes: ''
    });

    const [actionLoading, setActionLoading] = useState(false);

    // ── Data Fetching ──
    const fetchStats = useCallback(async () => {
        try {
            const data = await platformBillingService.getBillingStats();
            setStats(data);
        } catch (err) {
            console.error('Stats fetch error:', err);
        }
    }, []);

    const fetchInvoices = useCallback(async () => {
        try {
            setLoading(true);
            const data = await platformBillingService.getInvoices({
                status: statusFilter || undefined,
                type: typeFilter || undefined,
                orgId: orgFilter || undefined,
                page,
                size: rowsPerPage,
            });
            setInvoices(data.content || []);
            setTotalElements(data.totalElements || 0);
        } catch (err) {
            console.error('Invoice fetch error:', err);
            setInvoices([]);
        } finally {
            setLoading(false);
        }
    }, [statusFilter, typeFilter, orgFilter, page, rowsPerPage]);

    const fetchOrgs = useCallback(async () => {
        try {
            const data = await superAdminService.getAllCompanies();
            setOrgs(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('Org fetch error:', err);
        }
    }, []);

    useEffect(() => { fetchStats(); fetchInvoices(); fetchOrgs(); }, [fetchStats, fetchInvoices, fetchOrgs]);

    const refreshAll = () => { fetchStats(); fetchInvoices(); };

    const showSnack = (msg, severity = 'success') => setSnack({ open: true, msg, severity });

    // ── Filter by search text (client-side on loaded page) ──
    const filteredInvoices = invoices.filter(inv => {
        if (!search) return true;
        const s = search.toLowerCase();
        return (
            (inv.invoiceNumber || '').toLowerCase().includes(s) ||
            (inv.orgName || '').toLowerCase().includes(s) ||
            (inv.planName || '').toLowerCase().includes(s)
        );
    });

    // ── View Detail ──
    const openDetail = async (inv) => {
        setDetailOpen(true);
        setDetailLoading(true);
        try {
            const detail = await platformBillingService.getInvoiceDetail(inv.id);
            setInvoiceDetail(detail);
            setSelectedInvoice(inv);
        } catch (err) {
            showSnack('Failed to load invoice detail', 'error');
            setDetailOpen(false);
        } finally {
            setDetailLoading(false);
        }
    };

    // ── Generate Invoice ──
    const handleGenerate = async () => {
        if (!genForm.organizationId || !genForm.invoiceType || !genForm.planName) {
            showSnack('Please fill all required fields', 'warning');
            return;
        }
        setActionLoading(true);
        try {
            await platformBillingService.generateInvoice(genForm);
            showSnack('Invoice generated successfully');
            setGenerateOpen(false);
            setGenForm({ organizationId: '', invoiceType: 'NEW_SUBSCRIPTION', planName: 'BASIC', previousPlan: '', billingPeriod: 'MONTHLY' });
            refreshAll();
        } catch (err) {
            showSnack(err.response?.data?.message || 'Failed to generate invoice', 'error');
        } finally {
            setActionLoading(false);
        }
    };

    // ── Record Payment ──
    const openPaymentDialog = (inv) => {
        setSelectedInvoice(inv);
        setPayForm({
            amount: inv.totalAmount || '',
            paymentMethod: 'BANK_TRANSFER',
            paymentRef: '',
            notes: ''
        });
        setPaymentOpen(true);
    };

    const handleRecordPayment = async () => {
        if (!payForm.amount || parseFloat(payForm.amount) <= 0) {
            showSnack('Enter a valid payment amount', 'warning');
            return;
        }
        setActionLoading(true);
        try {
            await platformBillingService.recordPayment(selectedInvoice.id, {
                amount: parseFloat(payForm.amount),
                paymentMethod: payForm.paymentMethod,
                paymentRef: payForm.paymentRef,
                notes: payForm.notes,
            });
            showSnack('Payment recorded successfully');
            setPaymentOpen(false);
            refreshAll();
            if (detailOpen && invoiceDetail) {
                const updated = await platformBillingService.getInvoiceDetail(selectedInvoice.id);
                setInvoiceDetail(updated);
            }
        } catch (err) {
            showSnack(err.response?.data?.message || 'Failed to record payment', 'error');
        } finally {
            setActionLoading(false);
        }
    };

    // ── Send Invoice ──
    const handleSendInvoice = async (invoiceId) => {
        try {
            await platformBillingService.sendInvoice(invoiceId);
            showSnack('Invoice sent to organization admin');
            refreshAll();
        } catch (err) {
            showSnack(err.response?.data?.message || 'Failed to send invoice', 'error');
        }
    };

    // ════════════════════════════════════════════════════════════
    // RENDER
    // ════════════════════════════════════════════════════════════
    return (
        <Box sx={{ p: { xs: 2, md: 3 } }}>
            {/* ── Page Header ── */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Box>
                    <Typography variant="h5" fontWeight={800}>Billing & Invoicing</Typography>
                    <Typography variant="body2" color="text.secondary">
                        Platform subscription invoices, payments & revenue
                    </Typography>
                </Box>
                <Stack direction="row" spacing={1}>
                    <Button variant="contained" startIcon={<Add />} onClick={() => setGenerateOpen(true)}
                        sx={{ fontWeight: 700, textTransform: 'none', borderRadius: 2 }}>
                        Generate Invoice
                    </Button>
                    <IconButton onClick={refreshAll} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                        <Refresh />
                    </IconButton>
                </Stack>
            </Box>

            {/* ── KPI Stats Cards ── */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
                {[
                    {
                        label: 'Total Revenue',
                        value: stats ? fmtRM(stats.totalRevenue) : '—',
                        icon: AccountBalanceWallet,
                        color: '#10B981',
                        sub: `${stats?.totalInvoices || 0} total invoices`
                    },
                    {
                        label: 'This Month',
                        value: stats ? fmtRM(stats.monthlyRevenue) : '—',
                        icon: TrendingUp,
                        color: '#3B82F6',
                        sub: `${stats?.invoicesThisMonth || 0} invoices this month`
                    },
                    {
                        label: 'Outstanding',
                        value: stats ? fmtRM(stats.outstandingAmount) : '—',
                        icon: Schedule,
                        color: '#F59E0B',
                        sub: 'Unpaid invoices total'
                    },
                    {
                        label: 'Overdue',
                        value: stats?.overdueCount ?? '—',
                        icon: WarningAmber,
                        color: '#EF4444',
                        sub: 'Past due date'
                    },
                ].map((kpi, i) => (
                    <Grid key={i} size={{ xs: 12, sm: 6, md: 3 }}>
                        <Card sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', height: '100%' }}>
                            <CardContent sx={{ p: 2.5 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                                    <Avatar sx={{ bgcolor: alpha(kpi.color, 0.1), color: kpi.color, width: 44, height: 44, borderRadius: 2 }}>
                                        <kpi.icon fontSize="small" />
                                    </Avatar>
                                </Box>
                                <Typography variant="h5" fontWeight={800} sx={{ mb: 0.5 }}>{kpi.value}</Typography>
                                <Typography variant="body2" fontWeight={600} color="text.secondary">{kpi.label}</Typography>
                                <Typography variant="caption" color="text.disabled">{kpi.sub}</Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            {/* ── Filter Bar ── */}
            <Card sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider', mb: 3 }}>
                <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                    <Grid container spacing={2} alignItems="center">
                        <Grid size={{ xs: 12, sm: 4 }}>
                            <TextField
                                fullWidth size="small" placeholder="Search invoice #, org name..."
                                value={search} onChange={(e) => setSearch(e.target.value)}
                                InputProps={{
                                    startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment>
                                }}
                            />
                        </Grid>
                        <Grid size={{ xs: 6, sm: 2.5 }}>
                            <FormControl fullWidth size="small">
                                <InputLabel>Status</InputLabel>
                                <Select value={statusFilter} label="Status"
                                    onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }}>
                                    {INVOICE_STATUSES.map(s => (
                                        <MenuItem key={s.value} value={s.value}>{s.label}</MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid size={{ xs: 6, sm: 2.5 }}>
                            <FormControl fullWidth size="small">
                                <InputLabel>Type</InputLabel>
                                <Select value={typeFilter} label="Type"
                                    onChange={(e) => { setTypeFilter(e.target.value); setPage(0); }}>
                                    {INVOICE_TYPES.map(t => (
                                        <MenuItem key={t.value} value={t.value}>{t.label}</MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid size={{ xs: 12, sm: 3 }}>
                            <FormControl fullWidth size="small">
                                <InputLabel>Organization</InputLabel>
                                <Select value={orgFilter} label="Organization"
                                    onChange={(e) => { setOrgFilter(e.target.value); setPage(0); }}>
                                    <MenuItem value="">All Organizations</MenuItem>
                                    {orgs.map(o => (
                                        <MenuItem key={o.id} value={o.id}>{o.name}</MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>

            {/* ── Invoice Table ── */}
            <Card sx={{ borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                        <CircularProgress />
                    </Box>
                ) : filteredInvoices.length === 0 ? (
                    <Box sx={{ textAlign: 'center', py: 8 }}>
                        <ReceiptLong sx={{ fontSize: 56, color: 'text.disabled', mb: 2 }} />
                        <Typography variant="h6" color="text.secondary" fontWeight={600}>No invoices found</Typography>
                        <Typography variant="body2" color="text.disabled">
                            Generate your first invoice to get started
                        </Typography>
                    </Box>
                ) : (
                    <>
                        <TableContainer>
                            <Table size="small">
                                <TableHead>
                                    <TableRow sx={{ bgcolor: 'action.hover' }}>
                                        <TableCell sx={{ fontWeight: 700 }}>Invoice #</TableCell>
                                        <TableCell sx={{ fontWeight: 700 }}>Organization</TableCell>
                                        <TableCell sx={{ fontWeight: 700 }}>Type</TableCell>
                                        <TableCell sx={{ fontWeight: 700 }}>Plan</TableCell>
                                        <TableCell sx={{ fontWeight: 700 }}>Amount</TableCell>
                                        <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                                        <TableCell sx={{ fontWeight: 700 }}>Due Date</TableCell>
                                        <TableCell sx={{ fontWeight: 700 }}>Created</TableCell>
                                        <TableCell align="right" sx={{ fontWeight: 700 }}>Actions</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {filteredInvoices.map((inv) => (
                                        <TableRow key={inv.id} hover sx={{ '&:hover': { bgcolor: alpha('#3B82F6', 0.03) } }}>
                                            <TableCell sx={{ fontWeight: 700, color: 'primary.main', fontSize: '0.8rem' }}>
                                                {inv.invoiceNumber}
                                            </TableCell>
                                            <TableCell>
                                                <Typography variant="body2" fontWeight={600}>{inv.orgName}</Typography>
                                                <Typography variant="caption" color="text.disabled">{inv.orgEmail}</Typography>
                                            </TableCell>
                                            <TableCell>
                                                <Chip label={getTypeLabel(inv.invoiceType)} size="small"
                                                    sx={{ fontWeight: 600, fontSize: '0.65rem' }} />
                                            </TableCell>
                                            <TableCell sx={{ fontWeight: 600, fontSize: '0.8rem' }}>
                                                {inv.planName || '—'}
                                            </TableCell>
                                            <TableCell sx={{ fontWeight: 700 }}>{fmtRM(inv.totalAmount)}</TableCell>
                                            <TableCell>{getStatusChip(inv.status)}</TableCell>
                                            <TableCell sx={{ fontSize: '0.8rem' }}>{fmtDate(inv.dueDate)}</TableCell>
                                            <TableCell sx={{ fontSize: '0.8rem' }}>{fmtDate(inv.createdAt)}</TableCell>
                                            <TableCell align="right">
                                                <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                                                    <Tooltip title="View Detail">
                                                        <IconButton size="small" onClick={() => openDetail(inv)}
                                                            sx={{ color: 'primary.main' }}>
                                                            <Visibility fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                    {['ISSUED', 'SENT', 'OVERDUE'].includes(inv.status) && (
                                                        <Tooltip title="Record Payment">
                                                            <IconButton size="small" onClick={() => openPaymentDialog(inv)}
                                                                sx={{ color: '#10B981' }}>
                                                                <Payment fontSize="small" />
                                                            </IconButton>
                                                        </Tooltip>
                                                    )}
                                                    {['ISSUED', 'DRAFT'].includes(inv.status) && (
                                                        <Tooltip title="Send to Org Admin">
                                                            <IconButton size="small" onClick={() => handleSendInvoice(inv.id)}
                                                                sx={{ color: '#6366F1' }}>
                                                                <Send fontSize="small" />
                                                            </IconButton>
                                                        </Tooltip>
                                                    )}
                                                </Stack>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                        <TablePagination
                            component="div"
                            count={totalElements}
                            page={page}
                            onPageChange={(_, p) => setPage(p)}
                            rowsPerPage={rowsPerPage}
                            onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
                            rowsPerPageOptions={[5, 10, 25, 50]}
                        />
                    </>
                )}
            </Card>

            {/* ════════════════════════════════════════════════
                DIALOG 1: Generate Invoice
               ════════════════════════════════════════════════ */}
            <Dialog open={generateOpen} onClose={() => setGenerateOpen(false)} maxWidth="sm" fullWidth
                PaperProps={{ sx: { borderRadius: 3 } }}>
                <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Receipt sx={{ color: 'primary.main' }} />
                        Generate Invoice
                    </Box>
                </DialogTitle>
                <Divider />
                <DialogContent sx={{ pt: 3 }}>
                    <Stack spacing={2.5}>
                        <FormControl fullWidth size="small" required>
                            <InputLabel>Organization</InputLabel>
                            <Select value={genForm.organizationId} label="Organization"
                                onChange={(e) => setGenForm(f => ({ ...f, organizationId: e.target.value }))}>
                                {orgs.filter(o => o.status === 'ACTIVE' || o.status === 'TRIAL').map(o => (
                                    <MenuItem key={o.id} value={o.id}>
                                        {o.name} — {o.subscriptionPlan || 'No Plan'}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <FormControl fullWidth size="small" required>
                            <InputLabel>Invoice Type</InputLabel>
                            <Select value={genForm.invoiceType} label="Invoice Type"
                                onChange={(e) => setGenForm(f => ({ ...f, invoiceType: e.target.value }))}>
                                {INVOICE_TYPES.filter(t => t.value).map(t => (
                                    <MenuItem key={t.value} value={t.value}>{t.label}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <Grid container spacing={2}>
                            <Grid size={{ xs: 6 }}>
                                <FormControl fullWidth size="small" required>
                                    <InputLabel>Plan</InputLabel>
                                    <Select value={genForm.planName} label="Plan"
                                        onChange={(e) => setGenForm(f => ({ ...f, planName: e.target.value }))}>
                                        {PLANS.filter(p => p.value !== 'FREE').map(p => (
                                            <MenuItem key={p.value} value={p.value}>
                                                {p.label} — RM {p.price}/mo
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid size={{ xs: 6 }}>
                                <FormControl fullWidth size="small" required>
                                    <InputLabel>Billing Period</InputLabel>
                                    <Select value={genForm.billingPeriod} label="Billing Period"
                                        onChange={(e) => setGenForm(f => ({ ...f, billingPeriod: e.target.value }))}>
                                        {BILLING_PERIODS.map(b => (
                                            <MenuItem key={b.value} value={b.value}>{b.label}</MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>
                        </Grid>

                        {genForm.invoiceType === 'PLAN_CHANGE' && (
                            <FormControl fullWidth size="small">
                                <InputLabel>Previous Plan</InputLabel>
                                <Select value={genForm.previousPlan} label="Previous Plan"
                                    onChange={(e) => setGenForm(f => ({ ...f, previousPlan: e.target.value }))}>
                                    {PLANS.map(p => (
                                        <MenuItem key={p.value} value={p.value}>{p.label}</MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        )}

                        {/* Price Preview */}
                        <Card sx={{ bgcolor: alpha('#3B82F6', 0.04), border: '1px solid', borderColor: alpha('#3B82F6', 0.15), borderRadius: 2 }}>
                            <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                                <Typography variant="caption" fontWeight={700} color="text.secondary">ESTIMATED AMOUNT</Typography>
                                <Typography variant="h5" fontWeight={800} color="primary.main">
                                    {(() => {
                                        const plan = PLANS.find(p => p.value === genForm.planName);
                                        if (!plan) return 'RM 0.00';
                                        const months = genForm.billingPeriod === 'YEARLY' ? 12 : genForm.billingPeriod === 'QUARTERLY' ? 3 : 1;
                                        let total = plan.price * months;
                                        if (genForm.billingPeriod === 'YEARLY') total *= 0.9; // 10% discount
                                        const sst = total * 0.08;
                                        return fmtRM(total + sst);
                                    })()}
                                </Typography>
                                <Typography variant="caption" color="text.disabled">Including 8% SST</Typography>
                            </CardContent>
                        </Card>
                    </Stack>
                </DialogContent>
                <DialogActions sx={{ p: 2.5 }}>
                    <Button onClick={() => setGenerateOpen(false)} sx={{ fontWeight: 600 }}>Cancel</Button>
                    <Button variant="contained" onClick={handleGenerate} disabled={actionLoading}
                        startIcon={actionLoading ? <CircularProgress size={16} /> : <Receipt />}
                        sx={{ fontWeight: 700, textTransform: 'none', borderRadius: 2 }}>
                        Generate Invoice
                    </Button>
                </DialogActions>
            </Dialog>

            {/* ════════════════════════════════════════════════
                DIALOG 2: Invoice Detail
               ════════════════════════════════════════════════ */}
            <Dialog open={detailOpen} onClose={() => setDetailOpen(false)} maxWidth="md" fullWidth
                PaperProps={{ sx: { borderRadius: 3 } }}>
                <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <ReceiptLong sx={{ color: 'primary.main' }} />
                            Invoice Detail
                        </Box>
                        {invoiceDetail && getStatusChip(invoiceDetail.status)}
                    </Box>
                </DialogTitle>
                <Divider />
                <DialogContent sx={{ pt: 2 }}>
                    {detailLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}><CircularProgress /></Box>
                    ) : invoiceDetail ? (
                        <Box>
                            {/* Header Info */}
                            <Grid container spacing={3} sx={{ mb: 3 }}>
                                <Grid size={{ xs: 12, md: 6 }}>
                                    <Typography variant="subtitle2" fontWeight={700} color="text.secondary" gutterBottom>
                                        INVOICE
                                    </Typography>
                                    <Typography variant="h5" fontWeight={800} color="primary.main">
                                        {invoiceDetail.invoiceNumber}
                                    </Typography>
                                    <Stack spacing={0.5} sx={{ mt: 1 }}>
                                        <Typography variant="body2">
                                            <strong>Type:</strong> {getTypeLabel(invoiceDetail.invoiceType)}
                                        </Typography>
                                        <Typography variant="body2">
                                            <strong>Plan:</strong> {invoiceDetail.planName}
                                            {invoiceDetail.previousPlan && ` (from ${invoiceDetail.previousPlan})`}
                                        </Typography>
                                        <Typography variant="body2">
                                            <strong>Period:</strong> {invoiceDetail.billingPeriod}
                                        </Typography>
                                        <Typography variant="body2">
                                            <strong>Coverage:</strong> {fmtDate(invoiceDetail.periodStart)} — {fmtDate(invoiceDetail.periodEnd)}
                                        </Typography>
                                        <Typography variant="body2">
                                            <strong>Due:</strong> {fmtDate(invoiceDetail.dueDate)}
                                        </Typography>
                                        <Typography variant="body2">
                                            <strong>Issued by:</strong> {invoiceDetail.issuedBy || 'System'}
                                        </Typography>
                                    </Stack>
                                </Grid>
                                <Grid size={{ xs: 12, md: 6 }}>
                                    <Typography variant="subtitle2" fontWeight={700} color="text.secondary" gutterBottom>
                                        BILL TO
                                    </Typography>
                                    <Typography variant="h6" fontWeight={700}>{invoiceDetail.orgName}</Typography>
                                    <Stack spacing={0.5} sx={{ mt: 1 }}>
                                        <Typography variant="body2">{invoiceDetail.orgEmail}</Typography>
                                        {invoiceDetail.orgAddress && (
                                            <Typography variant="body2">{invoiceDetail.orgAddress}</Typography>
                                        )}
                                        {invoiceDetail.orgSsmNumber && (
                                            <Typography variant="body2">SSM: {invoiceDetail.orgSsmNumber}</Typography>
                                        )}
                                        {invoiceDetail.orgCountry && (
                                            <Typography variant="body2">{invoiceDetail.orgCountry}</Typography>
                                        )}
                                    </Stack>
                                </Grid>
                            </Grid>

                            <Divider sx={{ my: 2 }} />

                            {/* Line Items */}
                            <Typography variant="subtitle2" fontWeight={700} color="text.secondary" gutterBottom>
                                LINE ITEMS
                            </Typography>
                            <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2, mb: 2 }}>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow sx={{ bgcolor: 'action.hover' }}>
                                            <TableCell sx={{ fontWeight: 700 }}>Description</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }} align="center">Qty</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }} align="right">Unit Price</TableCell>
                                            <TableCell sx={{ fontWeight: 700 }} align="right">Amount</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {(invoiceDetail.items || []).map((item, idx) => (
                                            <TableRow key={item.id || idx}>
                                                <TableCell>
                                                    <Typography variant="body2" fontWeight={600}>{item.description}</Typography>
                                                    <Typography variant="caption" color="text.disabled">{item.itemType}</Typography>
                                                </TableCell>
                                                <TableCell align="center">{item.quantity}</TableCell>
                                                <TableCell align="right">{fmtRM(item.unitPrice)}</TableCell>
                                                <TableCell align="right" sx={{ fontWeight: 700 }}>{fmtRM(item.amount)}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>

                            {/* Totals */}
                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 3 }}>
                                <Box sx={{ width: 280 }}>
                                    <Stack spacing={1}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <Typography variant="body2" color="text.secondary">Subtotal</Typography>
                                            <Typography variant="body2" fontWeight={600}>{fmtRM(invoiceDetail.subtotal)}</Typography>
                                        </Box>
                                        {invoiceDetail.discountAmount > 0 && (
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <Typography variant="body2" color="success.main">Discount</Typography>
                                                <Typography variant="body2" fontWeight={600} color="success.main">
                                                    -{fmtRM(invoiceDetail.discountAmount)}
                                                </Typography>
                                            </Box>
                                        )}
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <Typography variant="body2" color="text.secondary">
                                                SST ({invoiceDetail.taxRate}%)
                                            </Typography>
                                            <Typography variant="body2" fontWeight={600}>{fmtRM(invoiceDetail.taxAmount)}</Typography>
                                        </Box>
                                        <Divider />
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <Typography variant="h6" fontWeight={800}>Total</Typography>
                                            <Typography variant="h6" fontWeight={800} color="primary.main">
                                                {fmtRM(invoiceDetail.totalAmount)}
                                            </Typography>
                                        </Box>
                                    </Stack>
                                </Box>
                            </Box>

                            {/* Payment History */}
                            {invoiceDetail.payments && invoiceDetail.payments.length > 0 && (
                                <>
                                    <Divider sx={{ my: 2 }} />
                                    <Typography variant="subtitle2" fontWeight={700} color="text.secondary" gutterBottom>
                                        PAYMENT HISTORY
                                    </Typography>
                                    <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2, mb: 2 }}>
                                        <Table size="small">
                                            <TableHead>
                                                <TableRow sx={{ bgcolor: 'action.hover' }}>
                                                    <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                                                    <TableCell sx={{ fontWeight: 700 }}>Method</TableCell>
                                                    <TableCell sx={{ fontWeight: 700 }}>Reference</TableCell>
                                                    <TableCell sx={{ fontWeight: 700 }} align="right">Amount</TableCell>
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {invoiceDetail.payments.map((pay, idx) => (
                                                    <TableRow key={pay.id || idx}>
                                                        <TableCell sx={{ fontSize: '0.8rem' }}>{fmtDateTime(pay.paymentDate)}</TableCell>
                                                        <TableCell>
                                                            <Chip label={pay.paymentMethod} size="small"
                                                                sx={{ fontWeight: 600, fontSize: '0.65rem' }} />
                                                        </TableCell>
                                                        <TableCell sx={{ fontSize: '0.8rem' }}>{pay.paymentRef || '—'}</TableCell>
                                                        <TableCell align="right" sx={{ fontWeight: 700, color: '#10B981' }}>
                                                            {fmtRM(pay.amount)}
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </TableContainer>
                                </>
                            )}

                            {/* Paid At */}
                            {invoiceDetail.paidAt && (
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 2, bgcolor: alpha('#10B981', 0.06),
                                    borderRadius: 2, border: '1px solid', borderColor: alpha('#10B981', 0.2) }}>
                                    <CheckCircle sx={{ color: '#10B981' }} />
                                    <Typography variant="body2" fontWeight={600}>
                                        Paid on {fmtDateTime(invoiceDetail.paidAt)}
                                        {invoiceDetail.paymentMethod && ` via ${invoiceDetail.paymentMethod}`}
                                    </Typography>
                                </Box>
                            )}

                            {/* Notes */}
                            {(invoiceDetail.notes || invoiceDetail.adminNotes) && (
                                <Box sx={{ mt: 2 }}>
                                    {invoiceDetail.notes && (
                                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                            <strong>Notes:</strong> {invoiceDetail.notes}
                                        </Typography>
                                    )}
                                    {invoiceDetail.adminNotes && (
                                        <Typography variant="body2" color="text.secondary">
                                            <strong>Admin Notes:</strong> {invoiceDetail.adminNotes}
                                        </Typography>
                                    )}
                                </Box>
                            )}
                        </Box>
                    ) : null}
                </DialogContent>
                <DialogActions sx={{ p: 2, gap: 1 }}>
                    {invoiceDetail && ['ISSUED', 'SENT', 'OVERDUE'].includes(invoiceDetail.status) && (
                        <Button variant="outlined" color="success" startIcon={<Payment />}
                            onClick={() => { setDetailOpen(false); openPaymentDialog(invoiceDetail); }}
                            sx={{ fontWeight: 600, textTransform: 'none', borderRadius: 2 }}>
                            Record Payment
                        </Button>
                    )}
                    {invoiceDetail && ['ISSUED', 'DRAFT'].includes(invoiceDetail.status) && (
                        <Button variant="outlined" startIcon={<Send />}
                            onClick={() => handleSendInvoice(invoiceDetail.id)}
                            sx={{ fontWeight: 600, textTransform: 'none', borderRadius: 2 }}>
                            Send to Org
                        </Button>
                    )}
                    <Box sx={{ flex: 1 }} />
                    <Button onClick={() => setDetailOpen(false)} sx={{ fontWeight: 600 }}>Close</Button>
                </DialogActions>
            </Dialog>

            {/* ════════════════════════════════════════════════
                DIALOG 3: Record Payment
               ════════════════════════════════════════════════ */}
            <Dialog open={paymentOpen} onClose={() => setPaymentOpen(false)} maxWidth="sm" fullWidth
                PaperProps={{ sx: { borderRadius: 3 } }}>
                <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CreditCard sx={{ color: '#10B981' }} />
                        Record Payment
                    </Box>
                    {selectedInvoice && (
                        <Typography variant="body2" color="text.secondary">
                            {selectedInvoice.invoiceNumber} — {selectedInvoice.orgName}
                        </Typography>
                    )}
                </DialogTitle>
                <Divider />
                <DialogContent sx={{ pt: 3 }}>
                    <Stack spacing={2.5}>
                        {selectedInvoice && (
                            <Card sx={{ bgcolor: alpha('#3B82F6', 0.04), border: '1px solid', borderColor: alpha('#3B82F6', 0.15), borderRadius: 2 }}>
                                <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                                    <Typography variant="caption" fontWeight={700} color="text.secondary">
                                        INVOICE TOTAL
                                    </Typography>
                                    <Typography variant="h5" fontWeight={800} color="primary.main">
                                        {fmtRM(selectedInvoice.totalAmount)}
                                    </Typography>
                                </CardContent>
                            </Card>
                        )}

                        <TextField fullWidth size="small" label="Payment Amount (RM)" type="number"
                            value={payForm.amount}
                            onChange={(e) => setPayForm(f => ({ ...f, amount: e.target.value }))}
                            InputProps={{
                                startAdornment: <InputAdornment position="start">RM</InputAdornment>
                            }}
                        />

                        <FormControl fullWidth size="small">
                            <InputLabel>Payment Method</InputLabel>
                            <Select value={payForm.paymentMethod} label="Payment Method"
                                onChange={(e) => setPayForm(f => ({ ...f, paymentMethod: e.target.value }))}>
                                {PAYMENT_METHODS.map(m => (
                                    <MenuItem key={m} value={m}>{m.replace(/_/g, ' ')}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <TextField fullWidth size="small" label="Payment Reference / Transaction ID"
                            value={payForm.paymentRef}
                            onChange={(e) => setPayForm(f => ({ ...f, paymentRef: e.target.value }))}
                            placeholder="e.g., TXN-20250615-001"
                        />

                        <TextField fullWidth size="small" label="Notes (optional)" multiline rows={2}
                            value={payForm.notes}
                            onChange={(e) => setPayForm(f => ({ ...f, notes: e.target.value }))}
                        />
                    </Stack>
                </DialogContent>
                <DialogActions sx={{ p: 2.5 }}>
                    <Button onClick={() => setPaymentOpen(false)} sx={{ fontWeight: 600 }}>Cancel</Button>
                    <Button variant="contained" color="success" onClick={handleRecordPayment}
                        disabled={actionLoading}
                        startIcon={actionLoading ? <CircularProgress size={16} /> : <CheckCircle />}
                        sx={{ fontWeight: 700, textTransform: 'none', borderRadius: 2 }}>
                        Confirm Payment
                    </Button>
                </DialogActions>
            </Dialog>

            {/* ── Snackbar ── */}
            <Snackbar open={snack.open} autoHideDuration={4000} onClose={() => setSnack(s => ({ ...s, open: false }))}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
                <Alert severity={snack.severity} variant="filled" onClose={() => setSnack(s => ({ ...s, open: false }))}>
                    {snack.msg}
                </Alert>
            </Snackbar>
        </Box>
    );
}
