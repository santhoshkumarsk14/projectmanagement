import { useState, useEffect, useMemo } from 'react';
import {
    Box, Typography, Button, Card, CardContent, Chip, IconButton, Tooltip,
    TextField, InputAdornment, MenuItem, CircularProgress, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow, TablePagination,
    Dialog, DialogTitle, DialogContent, DialogActions, Divider, Stack,
    Snackbar, Alert, FormControl, InputLabel, Select, FormGroup, FormControlLabel,
    Checkbox, Grid, alpha
} from '@mui/material';
import {
    Add, Search, Edit, Visibility, Block, CheckCircle,
    Business, FilterList, Refresh
} from '@mui/icons-material';
import superAdminService from '../../services/superAdminService';

/* ═══════════════════════════════════════════════════════════════
   Malaysian States for address dropdown
   ═══════════════════════════════════════════════════════════════ */
const MALAYSIAN_STATES = [
    'Johor', 'Kedah', 'Kelantan', 'Melaka', 'Negeri Sembilan',
    'Pahang', 'Perak', 'Perlis', 'Pulau Pinang', 'Sabah',
    'Sarawak', 'Selangor', 'Terengganu',
    'Wilayah Persekutuan Kuala Lumpur',
    'Wilayah Persekutuan Putrajaya',
    'Wilayah Persekutuan Labuan'
];

/* ═══════════════════════════════════════════════════════════════
   Subscription Plans
   ═══════════════════════════════════════════════════════════════ */
const PLANS = [
    { value: 'FREE', label: 'Free Trial', desc: 'Basic access — 14 days', color: '#6B7280' },
    { value: 'BASIC', label: 'Basic', desc: 'RM 299/mo — up to 25 users', color: '#3B82F6' },
    { value: 'PREMIUM', label: 'Premium', desc: 'RM 799/mo — up to 100 users', color: '#8B5CF6' },
    { value: 'ENTERPRISE', label: 'Enterprise', desc: 'Custom pricing — unlimited', color: '#F59E0B' },
];

/* ═══════════════════════════════════════════════════════════════
   Feature Modules (toggleable during onboarding)
   ═══════════════════════════════════════════════════════════════ */
const FEATURE_MODULES = [
    { key: 'projects', label: 'Project Management', default: true },
    { key: 'workers', label: 'Workforce / HR Management', default: true },
    { key: 'attendance', label: 'Attendance & Time Tracking', default: true },
    { key: 'inventory', label: 'Inventory & Materials', default: false },
    { key: 'billing', label: 'Billing & Invoicing', default: false },
    { key: 'reports', label: 'Reports & Analytics', default: false },
    { key: 'subcontractors', label: 'Subcontractor Management', default: false },
    { key: 'documents', label: 'Document Management', default: false },
    { key: 'budgeting', label: 'Budget & Cost Control', default: false },
    { key: 'tasks', label: 'Task Assignment System', default: false },
];

/* ═══════════════════════════════════════════════════════════════
   Initial form state
   ═══════════════════════════════════════════════════════════════ */
const emptyForm = () => ({
    organizationName: '',
    ssmNumber: '',
    adminEmail: '',
    adminFirstName: '',
    adminLastName: '',
    tempPassword: '',
    phone: '',
    address: '',
    state: '',
    postcode: '',
    country: 'MALAYSIA',
    subscriptionPlan: 'BASIC',
    trialDays: 14,
    features: FEATURE_MODULES.reduce((acc, f) => ({ ...acc, [f.key]: f.default }), {}),
});

/* ═══════════════════════════════════════════════════════════════
   Helpers
   ═══════════════════════════════════════════════════════════════ */
const statusColor = (org) => {
    if (org.status === 'ACTIVE') return { bg: '#ECFDF5', fg: '#059669', label: 'Active' };
    if (org.status === 'TRIAL') return { bg: '#EFF6FF', fg: '#3B82F6', label: 'Trial' };
    if (org.status === 'SUSPENDED') return { bg: '#FEF2F2', fg: '#DC2626', label: 'Suspended' };
    if (org.status === 'PENDING_ACTIVATION') return { bg: '#FFFBEB', fg: '#D97706', label: 'Pending' };
    return { bg: '#F3F4F6', fg: '#6B7280', label: org.status || 'Unknown' };
};

const planChip = (plan) => {
    const p = PLANS.find(pl => pl.value === plan) || PLANS[0];
    return <Chip label={p.label} size="small" sx={{ fontWeight: 700, fontSize: '0.7rem', bgcolor: alpha(p.color, 0.1), color: p.color }} />;
};

const generateTempPassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789@#$!';
    let pw = '';
    for (let i = 0; i < 12; i++) pw += chars[Math.floor(Math.random() * chars.length)];
    return pw;
};

/* ═══════════════════════════════════════════════════════════════
   COMPONENT
   ═══════════════════════════════════════════════════════════════ */
export default function TenantsPage() {
    // ─── Data ───
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshKey, setRefreshKey] = useState(0);

    // ─── Filters ───
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [planFilter, setPlanFilter] = useState('ALL');

    // ─── Pagination ───
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    // ─── Dialogs ───
    const [createOpen, setCreateOpen] = useState(false);
    const [viewOpen, setViewOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [deactivateOpen, setDeactivateOpen] = useState(false);
    const [selectedOrg, setSelectedOrg] = useState(null);

    // ─── Form ───
    const [form, setForm] = useState(emptyForm());
    const [editForm, setEditForm] = useState({ subscriptionPlan: '', isActive: true });
    const [showPassword, setShowPassword] = useState(false);
    const [saving, setSaving] = useState(false);

    // ─── Snackbar ───
    const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' });

    /* ─── Load ─── */
    useEffect(() => { loadData(); }, [refreshKey]);

    const loadData = async () => {
        setLoading(true);
        try {
            const data = await superAdminService.getAllCompanies();
            const list = (Array.isArray(data) ? data : []).map(c => ({
                id: c.id,
                name: c.name || 'Unnamed',
                email: c.email || '-',
                phone: c.phone || '-',
                address: c.address || '-',
                country: c.country || 'MALAYSIA',
                status: c.status || 'UNKNOWN',
                isActive: c.isActive ?? false,
                subscriptionPlan: c.subscriptionPlan || 'BASIC',
                subscriptionStatus: c.subscriptionStatus || '-',
                subscriptionEndDate: c.subscriptionEndDate,
                trialEndsAt: c.trialEndsAt,
                onboardingDate: c.onboardingDate,
                userCount: c.userCount || 0,
                ssmNumber: c.businessRegistrationNumber || c.taxRegistrationNumber || '-',
            }));
            setCompanies(list);
        } catch (err) {
            console.error('Failed to load companies', err);
            setSnack({ open: true, message: 'Failed to load organizations', severity: 'error' });
        } finally { setLoading(false); }
    };

    /* ─── Filtered & searched list ─── */
    const filtered = useMemo(() => {
        return companies.filter(c => {
            if (statusFilter !== 'ALL' && c.status !== statusFilter) return false;
            if (planFilter !== 'ALL' && c.subscriptionPlan !== planFilter) return false;
            if (search) {
                const s = search.toLowerCase();
                return c.name.toLowerCase().includes(s) || c.email.toLowerCase().includes(s);
            }
            return true;
        });
    }, [companies, statusFilter, planFilter, search]);

    const paged = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

    /* ─── Handlers ─── */
    const handleOpenCreate = () => {
        const f = emptyForm();
        f.tempPassword = generateTempPassword();
        setForm(f);
        setShowPassword(false);
        setCreateOpen(true);
    };

    const handleCreate = async () => {
        if (!form.organizationName || !form.adminEmail || !form.adminFirstName || !form.adminLastName) {
            setSnack({ open: true, message: 'Please fill all required fields', severity: 'warning' });
            return;
        }
        setSaving(true);
        try {
            await superAdminService.onboardCompany({
                organizationName: form.organizationName,
                country: form.country,
                address: [form.address, form.postcode, form.state, form.country].filter(Boolean).join(', '),
                adminEmail: form.adminEmail,
                adminFirstName: form.adminFirstName,
                adminLastName: form.adminLastName,
                subscriptionPlan: form.subscriptionPlan,
                trialDays: form.subscriptionPlan === 'FREE' ? (form.trialDays || 14) : null,
            });
            setSnack({ open: true, message: 'Organization created! Activation email sent to admin.', severity: 'success' });
            setCreateOpen(false);
            setRefreshKey(k => k + 1);
        } catch (err) {
            const msg = err?.response?.data?.message || err?.response?.data?.error || 'Failed to create organization';
            setSnack({ open: true, message: msg, severity: 'error' });
        } finally { setSaving(false); }
    };

    const handleView = (org) => { setSelectedOrg(org); setViewOpen(true); };

    const handleOpenEdit = (org) => {
        setSelectedOrg(org);
        setEditForm({ subscriptionPlan: org.subscriptionPlan, isActive: org.isActive });
        setEditOpen(true);
    };

    const handleSaveEdit = async () => {
        setSaving(true);
        try {
            if (editForm.subscriptionPlan !== selectedOrg.subscriptionPlan) {
                await superAdminService.updateCompanySubscription(selectedOrg.id, editForm.subscriptionPlan);
            }
            if (editForm.isActive !== selectedOrg.isActive) {
                await superAdminService.updateCompanyStatus(selectedOrg.id, editForm.isActive);
            }
            const planChanged = editForm.subscriptionPlan !== selectedOrg.subscriptionPlan;
            setSnack({
                open: true,
                message: planChanged
                    ? `Organization updated! Plan changed to ${editForm.subscriptionPlan} — invoice auto-generated.`
                    : 'Organization updated successfully',
                severity: 'success'
            });
            setEditOpen(false);
            setRefreshKey(k => k + 1);
        } catch (err) {
            setSnack({ open: true, message: 'Failed to update organization', severity: 'error' });
        } finally { setSaving(false); }
    };

    const handleDeactivate = async () => {
        setSaving(true);
        try {
            await superAdminService.updateCompanyStatus(selectedOrg.id, false);
            setSnack({ open: true, message: `${selectedOrg.name} has been deactivated`, severity: 'success' });
            setDeactivateOpen(false);
            setRefreshKey(k => k + 1);
        } catch (err) {
            setSnack({ open: true, message: 'Failed to deactivate organization', severity: 'error' });
        } finally { setSaving(false); }
    };

    const handleCopyPassword = () => {
        navigator.clipboard.writeText(form.tempPassword);
        setSnack({ open: true, message: 'Password copied to clipboard', severity: 'info' });
    };

    const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-MY', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';

    /* ═══════════════════════════════════════════════════════════
       RENDER
       ═══════════════════════════════════════════════════════════ */
    return (
        <Box sx={{ p: { xs: 2, md: 4 } }}>

            {/* ─── Page Header ─── */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Box>
                    <Typography variant="h5" fontWeight={800}>Organizations</Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        Manage all registered organizations on the platform
                    </Typography>
                </Box>
                <Stack direction="row" spacing={1.5}>
                    <Tooltip title="Refresh">
                        <IconButton onClick={() => setRefreshKey(k => k + 1)} sx={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
                            <Refresh fontSize="small" />
                        </IconButton>
                    </Tooltip>
                    <Button variant="contained" startIcon={<Add />} onClick={handleOpenCreate}
                        sx={{ fontWeight: 700, px: 3, borderRadius: 'var(--radius-md)' }}>
                        Create Organization
                    </Button>
                </Stack>
            </Box>

            {/* ─── Filters Row ─── */}
            <Card sx={{ mb: 3, borderRadius: 'var(--radius-md)' }}>
                <CardContent sx={{ py: '12px !important', px: 3 }}>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
                        <TextField size="small" placeholder="Search by name or email…" value={search}
                            onChange={e => { setSearch(e.target.value); setPage(0); }}
                            InputProps={{ startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> }}
                            sx={{ minWidth: 280 }}
                        />
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <FilterList fontSize="small" color="action" />
                            <Typography variant="body2" color="text.secondary" fontWeight={600}>Filters:</Typography>
                        </Box>
                        <FormControl size="small" sx={{ minWidth: 140 }}>
                            <InputLabel>Status</InputLabel>
                            <Select value={statusFilter} label="Status" onChange={e => { setStatusFilter(e.target.value); setPage(0); }}>
                                <MenuItem value="ALL">All Status</MenuItem>
                                <MenuItem value="ACTIVE">Active</MenuItem>
                                <MenuItem value="TRIAL">Trial</MenuItem>
                                <MenuItem value="SUSPENDED">Suspended</MenuItem>
                                <MenuItem value="PENDING_ACTIVATION">Pending</MenuItem>
                            </Select>
                        </FormControl>
                        <FormControl size="small" sx={{ minWidth: 140 }}>
                            <InputLabel>Plan</InputLabel>
                            <Select value={planFilter} label="Plan" onChange={e => { setPlanFilter(e.target.value); setPage(0); }}>
                                <MenuItem value="ALL">All Plans</MenuItem>
                                {PLANS.map(p => <MenuItem key={p.value} value={p.value}>{p.label}</MenuItem>)}
                            </Select>
                        </FormControl>
                        <Chip label={`${filtered.length} result${filtered.length !== 1 ? 's' : ''}`} size="small" variant="outlined" sx={{ fontWeight: 700 }} />
                    </Stack>
                </CardContent>
            </Card>

            {/* ─── Table ─── */}
            <Card sx={{ borderRadius: 'var(--radius-md)' }}>
                {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>
                ) : (
                    <>
                        <TableContainer>
                            <Table size="small">
                                <TableHead>
                                    <TableRow sx={{ '& th': { fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', color: 'text.secondary', letterSpacing: '0.05em', bgcolor: 'var(--color-bg)' } }}>
                                        <TableCell>Organization Name</TableCell>
                                        <TableCell>Admin Email</TableCell>
                                        <TableCell align="center">Status</TableCell>
                                        <TableCell>Subscription</TableCell>
                                        <TableCell>Onboarded</TableCell>
                                        <TableCell align="center">Actions</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {paged.map((org) => {
                                        const sc = statusColor(org);
                                        return (
                                            <TableRow key={org.id} hover sx={{ '&:last-child td': { borderBottom: 0 } }}>
                                                <TableCell>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                                        <Box sx={{ width: 36, height: 36, borderRadius: 'var(--radius-md)', bgcolor: alpha('#3B82F6', 0.08), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                            <Business sx={{ fontSize: 18, color: '#3B82F6' }} />
                                                        </Box>
                                                        <Box>
                                                            <Typography variant="body2" fontWeight={700}>{org.name}</Typography>
                                                            <Typography variant="caption" color="text.secondary">{org.country}</Typography>
                                                        </Box>
                                                    </Box>
                                                </TableCell>
                                                <TableCell>
                                                    <Typography variant="body2" color="text.secondary">{org.email}</Typography>
                                                </TableCell>
                                                <TableCell align="center">
                                                    <Chip label={sc.label} size="small"
                                                        sx={{ fontWeight: 700, fontSize: '0.7rem', bgcolor: sc.bg, color: sc.fg, minWidth: 80 }}
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    <Stack spacing={0.5}>
                                                        {planChip(org.subscriptionPlan)}
                                                        {org.subscriptionEndDate && (
                                                            <Typography variant="caption" color="text.secondary">
                                                                Ends: {fmtDate(org.subscriptionEndDate)}
                                                            </Typography>
                                                        )}
                                                        {org.trialEndsAt && org.status === 'TRIAL' && (
                                                            <Typography variant="caption" color="warning.main" fontWeight={600}>
                                                                Trial ends: {fmtDate(org.trialEndsAt)}
                                                            </Typography>
                                                        )}
                                                    </Stack>
                                                </TableCell>
                                                <TableCell>
                                                    <Typography variant="body2" color="text.secondary">{fmtDate(org.onboardingDate)}</Typography>
                                                </TableCell>
                                                <TableCell align="center">
                                                    <Stack direction="row" spacing={0.5} justifyContent="center">
                                                        <Tooltip title="View Details">
                                                            <IconButton size="small" onClick={() => handleView(org)} sx={{ color: '#3B82F6' }}>
                                                                <Visibility fontSize="small" />
                                                            </IconButton>
                                                        </Tooltip>
                                                        <Tooltip title="Edit">
                                                            <IconButton size="small" onClick={() => handleOpenEdit(org)} sx={{ color: '#F59E0B' }}>
                                                                <Edit fontSize="small" />
                                                            </IconButton>
                                                        </Tooltip>
                                                        {org.isActive ? (
                                                            <Tooltip title="Deactivate">
                                                                <IconButton size="small" onClick={() => { setSelectedOrg(org); setDeactivateOpen(true); }} sx={{ color: '#EF4444' }}>
                                                                    <Block fontSize="small" />
                                                                </IconButton>
                                                            </Tooltip>
                                                        ) : (
                                                            <Tooltip title="Reactivate">
                                                                <IconButton size="small"
                                                                    onClick={async () => {
                                                                        try {
                                                                            await superAdminService.updateCompanyStatus(org.id, true);
                                                                            setSnack({ open: true, message: `${org.name} reactivated`, severity: 'success' });
                                                                            setRefreshKey(k => k + 1);
                                                                        } catch {
                                                                            setSnack({ open: true, message: 'Failed to reactivate', severity: 'error' });
                                                                        }
                                                                    }}
                                                                    sx={{ color: '#10B981' }}>
                                                                    <CheckCircle fontSize="small" />
                                                                </IconButton>
                                                            </Tooltip>
                                                        )}
                                                    </Stack>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                    {paged.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                                                <Business sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                                                <Typography color="text.secondary" fontWeight={600}>
                                                    {search || statusFilter !== 'ALL' || planFilter !== 'ALL'
                                                        ? 'No organizations match filters'
                                                        : 'No organizations yet'}
                                                </Typography>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                        <TablePagination component="div" count={filtered.length} page={page}
                            onPageChange={(_, p) => setPage(p)}
                            rowsPerPage={rowsPerPage}
                            onRowsPerPageChange={e => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
                            rowsPerPageOptions={[5, 10, 25, 50]}
                        />
                    </>
                )}
            </Card>

            {/* ═══════════════════════════════════════════════════════════
               DIALOG 1 — Create Organization (Malaysian Standard)
               ═══════════════════════════════════════════════════════════ */}
            <Dialog open={createOpen} onClose={() => setCreateOpen(false)} maxWidth="md" fullWidth
                PaperProps={{ sx: { borderRadius: 'var(--radius-lg)' } }}>
                <DialogTitle sx={{ fontWeight: 800, fontSize: '1.25rem', pb: 0 }}>
                    Create New Organization
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        Register a new company on the platform (Malaysian standard)
                    </Typography>
                </DialogTitle>
                <Divider sx={{ my: 2 }} />
                <DialogContent sx={{ pt: 0 }}>

                    {/* Section: Company Information */}
                    <Typography variant="subtitle2" fontWeight={700} color="text.secondary"
                        sx={{ mb: 2, mt: 1, textTransform: 'uppercase', fontSize: '0.7rem', letterSpacing: '0.1em' }}>
                        Company Information
                    </Typography>
                    <Grid container spacing={2}>
                        <Grid size={{ xs: 12, md: 8 }}>
                            <TextField fullWidth required label="Organization / Company Name"
                                placeholder="e.g. Bina Jaya Construction Sdn Bhd"
                                value={form.organizationName}
                                onChange={e => setForm({ ...form, organizationName: e.target.value })} />
                        </Grid>
                        <Grid size={{ xs: 12, md: 4 }}>
                            <TextField fullWidth label="SSM Registration No." placeholder="e.g. 202001012345"
                                value={form.ssmNumber}
                                onChange={e => setForm({ ...form, ssmNumber: e.target.value })}
                                helperText="Suruhanjaya Syarikat Malaysia" />
                        </Grid>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <TextField fullWidth label="Phone Number" placeholder="e.g. +60 12-345 6789"
                                value={form.phone}
                                onChange={e => setForm({ ...form, phone: e.target.value })} />
                        </Grid>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <FormControl fullWidth>
                                <InputLabel>Country</InputLabel>
                                <Select value={form.country} label="Country"
                                    onChange={e => setForm({ ...form, country: e.target.value })}>
                                    <MenuItem value="MALAYSIA">Malaysia</MenuItem>
                                    <MenuItem value="SINGAPORE">Singapore</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid size={{ xs: 12 }}>
                            <TextField fullWidth label="Address" multiline rows={2}
                                placeholder="e.g. No 12, Jalan Pembinaan 3, Taman Industri"
                                value={form.address}
                                onChange={e => setForm({ ...form, address: e.target.value })} />
                        </Grid>
                        <Grid size={{ xs: 12, md: 4 }}>
                            <TextField fullWidth label="Postcode" placeholder="e.g. 40000"
                                value={form.postcode}
                                onChange={e => setForm({ ...form, postcode: e.target.value })} />
                        </Grid>
                        <Grid size={{ xs: 12, md: 8 }}>
                            <FormControl fullWidth>
                                <InputLabel>State</InputLabel>
                                <Select value={form.state} label="State"
                                    onChange={e => setForm({ ...form, state: e.target.value })}>
                                    {MALAYSIAN_STATES.map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                                </Select>
                            </FormControl>
                        </Grid>
                    </Grid>

                    <Divider sx={{ my: 3 }} />

                    {/* Section: Admin Account */}
                    <Typography variant="subtitle2" fontWeight={700} color="text.secondary"
                        sx={{ mb: 2, textTransform: 'uppercase', fontSize: '0.7rem', letterSpacing: '0.1em' }}>
                        Admin Account Credentials
                    </Typography>
                    <Grid container spacing={2}>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <TextField fullWidth required label="Admin First Name" placeholder="e.g. Ahmad"
                                value={form.adminFirstName}
                                onChange={e => setForm({ ...form, adminFirstName: e.target.value })} />
                        </Grid>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <TextField fullWidth required label="Admin Last Name" placeholder="e.g. bin Ibrahim"
                                value={form.adminLastName}
                                onChange={e => setForm({ ...form, adminLastName: e.target.value })} />
                        </Grid>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <TextField fullWidth required label="Admin Email" type="email"
                                placeholder="e.g. admin@binajaya.com.my"
                                value={form.adminEmail}
                                onChange={e => setForm({ ...form, adminEmail: e.target.value })}
                                helperText="Activation email will be sent here" />
                        </Grid>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <TextField fullWidth label="Admin Password" value="(Set via activation email)"
                                disabled
                                helperText="Admin will set their own password via the activation link sent to their email."
                            />
                        </Grid>
                    </Grid>

                    <Divider sx={{ my: 3 }} />

                    {/* Section: Subscription Plan */}
                    <Typography variant="subtitle2" fontWeight={700} color="text.secondary"
                        sx={{ mb: 2, textTransform: 'uppercase', fontSize: '0.7rem', letterSpacing: '0.1em' }}>
                        Subscription Plan
                    </Typography>
                    <Grid container spacing={2}>
                        <Grid size={{ xs: 12, md: 6 }}>
                            <FormControl fullWidth>
                                <InputLabel>Plan</InputLabel>
                                <Select value={form.subscriptionPlan} label="Plan"
                                    onChange={e => setForm({ ...form, subscriptionPlan: e.target.value })}>
                                    {PLANS.map(p => (
                                        <MenuItem key={p.value} value={p.value}>
                                            <Box>
                                                <Typography variant="body2" fontWeight={700}>{p.label}</Typography>
                                                <Typography variant="caption" color="text.secondary">{p.desc}</Typography>
                                            </Box>
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>
                        {form.subscriptionPlan === 'FREE' && (
                            <Grid size={{ xs: 12, md: 6 }}>
                                <TextField fullWidth type="number" label="Trial Duration (days)"
                                    value={form.trialDays}
                                    onChange={e => setForm({ ...form, trialDays: parseInt(e.target.value) || 14 })}
                                    inputProps={{ min: 7, max: 90 }}
                                    helperText="Default 14 days free trial"
                                />
                            </Grid>
                        )}
                    </Grid>

                    <Divider sx={{ my: 3 }} />

                    {/* Section: Feature Modules */}
                    <Typography variant="subtitle2" fontWeight={700} color="text.secondary"
                        sx={{ mb: 1, textTransform: 'uppercase', fontSize: '0.7rem', letterSpacing: '0.1em' }}>
                        Feature Modules
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
                        Select the modules to enable for this organization
                    </Typography>
                    <FormGroup>
                        <Grid container spacing={0}>
                            {FEATURE_MODULES.map(f => (
                                <Grid size={{ xs: 12, sm: 6 }} key={f.key}>
                                    <FormControlLabel
                                        control={
                                            <Checkbox checked={form.features[f.key]}
                                                onChange={e => setForm({
                                                    ...form,
                                                    features: { ...form.features, [f.key]: e.target.checked }
                                                })}
                                                size="small" />
                                        }
                                        label={<Typography variant="body2" fontWeight={600}>{f.label}</Typography>}
                                    />
                                </Grid>
                            ))}
                        </Grid>
                    </FormGroup>
                </DialogContent>
                <Divider />
                <DialogActions sx={{ px: 3, py: 2 }}>
                    <Button onClick={() => setCreateOpen(false)} sx={{ fontWeight: 600 }}>Cancel</Button>
                    <Button variant="contained" onClick={handleCreate} disabled={saving}
                        startIcon={saving ? <CircularProgress size={16} /> : <Add />}
                        sx={{ fontWeight: 700, px: 4 }}>
                        {saving ? 'Creating…' : 'Create Organization'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* ═══════════════════════════════════════════════════════════
               DIALOG 2 — View Organization Details
               ═══════════════════════════════════════════════════════════ */}
            <Dialog open={viewOpen} onClose={() => setViewOpen(false)} maxWidth="sm" fullWidth
                PaperProps={{ sx: { borderRadius: 'var(--radius-lg)' } }}>
                <DialogTitle sx={{ fontWeight: 800 }}>Organization Details</DialogTitle>
                <Divider />
                {selectedOrg && (
                    <DialogContent>
                        <Stack spacing={2.5} sx={{ mt: 1 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                                <Box sx={{ width: 56, height: 56, borderRadius: 'var(--radius-md)', bgcolor: alpha('#3B82F6', 0.08), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Business sx={{ fontSize: 28, color: '#3B82F6' }} />
                                </Box>
                                <Box>
                                    <Typography variant="h6" fontWeight={800}>{selectedOrg.name}</Typography>
                                    <Chip label={statusColor(selectedOrg).label} size="small"
                                        sx={{ fontWeight: 700, bgcolor: statusColor(selectedOrg).bg, color: statusColor(selectedOrg).fg }} />
                                </Box>
                            </Box>

                            <Divider />

                            {[
                                { label: 'Registration No. (SSM)', value: selectedOrg.ssmNumber },
                                { label: 'Country', value: selectedOrg.country },
                                { label: 'Address', value: selectedOrg.address },
                                { label: 'Admin Email', value: selectedOrg.email },
                                { label: 'Phone', value: selectedOrg.phone },
                                { label: 'Subscription Plan', value: selectedOrg.subscriptionPlan },
                                { label: 'Subscription Status', value: selectedOrg.subscriptionStatus },
                                { label: 'Subscription End', value: fmtDate(selectedOrg.subscriptionEndDate) },
                                { label: 'Trial Ends', value: selectedOrg.trialEndsAt ? fmtDate(selectedOrg.trialEndsAt) : '-' },
                                { label: 'Onboarded', value: fmtDate(selectedOrg.onboardingDate) },
                            ].map((row, i) => (
                                <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Typography variant="body2" color="text.secondary" fontWeight={600}>{row.label}</Typography>
                                    <Typography variant="body2" fontWeight={700} sx={{ textAlign: 'right', maxWidth: '60%' }}>{row.value}</Typography>
                                </Box>
                            ))}
                        </Stack>
                    </DialogContent>
                )}
                <DialogActions sx={{ px: 3, py: 2 }}>
                    <Button onClick={() => setViewOpen(false)} sx={{ fontWeight: 600 }}>Close</Button>
                    <Button variant="outlined" onClick={() => { setViewOpen(false); handleOpenEdit(selectedOrg); }}
                        sx={{ fontWeight: 600 }}>
                        Edit
                    </Button>
                </DialogActions>
            </Dialog>

            {/* ═══════════════════════════════════════════════════════════
               DIALOG 3 — Edit Organization
               ═══════════════════════════════════════════════════════════ */}
            <Dialog open={editOpen} onClose={() => setEditOpen(false)} maxWidth="sm" fullWidth
                PaperProps={{ sx: { borderRadius: 'var(--radius-lg)' } }}>
                <DialogTitle sx={{ fontWeight: 800 }}>Edit Organization</DialogTitle>
                <Divider />
                {selectedOrg && (
                    <DialogContent>
                        <Stack spacing={3} sx={{ mt: 2 }}>
                            <TextField fullWidth label="Organization Name" value={selectedOrg.name} disabled
                                helperText="Organization name cannot be changed" />
                            <FormControl fullWidth>
                                <InputLabel>Subscription Plan</InputLabel>
                                <Select value={editForm.subscriptionPlan} label="Subscription Plan"
                                    onChange={e => setEditForm({ ...editForm, subscriptionPlan: e.target.value })}>
                                    {PLANS.map(p => (
                                        <MenuItem key={p.value} value={p.value}>
                                            <Typography variant="body2" fontWeight={700}>
                                                {p.label} — <span style={{ fontWeight: 400, color: '#6B7280' }}>{p.desc}</span>
                                            </Typography>
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                            <FormControl fullWidth>
                                <InputLabel>Status</InputLabel>
                                <Select value={editForm.isActive ? 'ACTIVE' : 'INACTIVE'} label="Status"
                                    onChange={e => setEditForm({ ...editForm, isActive: e.target.value === 'ACTIVE' })}>
                                    <MenuItem value="ACTIVE">Active</MenuItem>
                                    <MenuItem value="INACTIVE">Inactive / Suspended</MenuItem>
                                </Select>
                            </FormControl>
                        </Stack>
                    </DialogContent>
                )}
                <DialogActions sx={{ px: 3, py: 2 }}>
                    <Button onClick={() => setEditOpen(false)} sx={{ fontWeight: 600 }}>Cancel</Button>
                    <Button variant="contained" onClick={handleSaveEdit} disabled={saving}
                        sx={{ fontWeight: 700, px: 4 }}>
                        {saving ? 'Saving…' : 'Save Changes'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* ═══════════════════════════════════════════════════════════
               DIALOG 4 — Deactivate Confirmation
               ═══════════════════════════════════════════════════════════ */}
            <Dialog open={deactivateOpen} onClose={() => setDeactivateOpen(false)} maxWidth="xs" fullWidth
                PaperProps={{ sx: { borderRadius: 'var(--radius-lg)' } }}>
                <DialogTitle sx={{ fontWeight: 800, color: '#DC2626' }}>Deactivate Organization</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        Are you sure you want to deactivate <strong>{selectedOrg?.name}</strong>?
                        All users in this organization will lose access immediately.
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ px: 3, py: 2 }}>
                    <Button onClick={() => setDeactivateOpen(false)} sx={{ fontWeight: 600 }}>Cancel</Button>
                    <Button variant="contained" color="error" onClick={handleDeactivate} disabled={saving}
                        startIcon={<Block />} sx={{ fontWeight: 700 }}>
                        {saving ? 'Deactivating…' : 'Deactivate'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* ─── Snackbar ─── */}
            <Snackbar open={snack.open} autoHideDuration={5000}
                onClose={() => setSnack({ ...snack, open: false })}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
                <Alert onClose={() => setSnack({ ...snack, open: false })} severity={snack.severity}
                    variant="filled" sx={{ fontWeight: 600 }}>
                    {snack.message}
                </Alert>
            </Snackbar>
        </Box>
    );
}
