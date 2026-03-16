import { useState, useEffect } from 'react';
import {
    Box, Typography, Card, Button, IconButton, TextField,
    Dialog, DialogTitle, DialogContent, DialogActions,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    Chip, Stack, CircularProgress, InputAdornment, Snackbar, Alert
} from '@mui/material';
import {
    Add, Edit, Delete, Search, CorporateFare, Business
} from '@mui/icons-material';
import companyService from '../../../services/companyService';

export default function CompanyManagementPage() {
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingCompany, setEditingCompany] = useState(null);
    const [searchText, setSearchText] = useState('');
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    const [form, setForm] = useState({
        name: '', registrationNumber: '', address: '',
        phone: '', email: '', industry: ''
    });

    useEffect(() => { loadCompanies(); }, []);

    const loadCompanies = async () => {
        setLoading(true);
        try {
            const data = await companyService.getAllCompanies();
            setCompanies(data || []);
        } catch (err) {
            setSnackbar({ open: true, message: 'Failed to load companies', severity: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleOpenDialog = (company = null) => {
        if (company) {
            setEditingCompany(company);
            setForm({
                name: company.name || '',
                registrationNumber: company.registrationNumber || '',
                address: company.address || '',
                phone: company.phone || '',
                email: company.email || '',
                industry: company.industry || '',
            });
        } else {
            setEditingCompany(null);
            setForm({ name: '', registrationNumber: '', address: '', phone: '', email: '', industry: '' });
        }
        setDialogOpen(true);
    };

    const handleSave = async () => {
        try {
            if (editingCompany) {
                await companyService.updateCompany(editingCompany.id, form);
                setSnackbar({ open: true, message: 'Company updated successfully', severity: 'success' });
            } else {
                await companyService.createCompany(form);
                setSnackbar({ open: true, message: 'Company created successfully', severity: 'success' });
            }
            setDialogOpen(false);
            loadCompanies();
        } catch (err) {
            setSnackbar({ open: true, message: err.response?.data?.message || 'Operation failed', severity: 'error' });
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this company?')) return;
        try {
            await companyService.deleteCompany(id);
            setSnackbar({ open: true, message: 'Company deleted', severity: 'success' });
            loadCompanies();
        } catch (err) {
            setSnackbar({ open: true, message: 'Failed to delete company', severity: 'error' });
        }
    };

    const filtered = companies.filter(c =>
        c.name?.toLowerCase().includes(searchText.toLowerCase()) ||
        c.industry?.toLowerCase().includes(searchText.toLowerCase())
    );

    if (loading) return (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
            <CircularProgress />
        </Box>
    );

    return (
        <Box sx={{ height: 'calc(100vh - 64px)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {/* Header */}
            <Box sx={{
                p: 2, px: 3,
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                bgcolor: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)'
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ p: 1, bgcolor: 'primary.main', borderRadius: 'var(--radius-sm)' }}>
                        <CorporateFare sx={{ color: '#fff', fontSize: 20 }} />
                    </Box>
                    <Box>
                        <Typography variant="overline" sx={{ fontWeight: 900, lineHeight: 1, display: 'block' }}>ENTERPRISE</Typography>
                        <Typography variant="h6" fontWeight={900} sx={{ lineHeight: 1 }}>Company Management</Typography>
                    </Box>
                </Box>
                <Stack direction="row" spacing={1.5}>
                    <TextField
                        size="small" placeholder="Search companies..."
                        value={searchText} onChange={(e) => setSearchText(e.target.value)}
                        InputProps={{ startAdornment: <InputAdornment position="start"><Search /></InputAdornment> }}
                    />
                    <Button variant="contained" startIcon={<Add />} onClick={() => handleOpenDialog()} sx={{ fontWeight: 800 }}>
                        New Company
                    </Button>
                </Stack>
            </Box>

            {/* Table */}
            <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
                <TableContainer component={Card} variant="outlined">
                    <Table size="small" stickyHeader>
                        <TableHead>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>NAME</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>REGISTRATION</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>INDUSTRY</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>CONTACT</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>STATUS</TableCell>
                                <TableCell align="right" sx={{ fontWeight: 900, fontSize: '0.65rem' }}>ACTIONS</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filtered.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} sx={{ textAlign: 'center', py: 4 }}>
                                        <Typography color="text.secondary">No companies found</Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filtered.map(c => (
                                    <TableRow key={c.id} hover>
                                        <TableCell>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <Business sx={{ fontSize: 16, color: 'primary.main' }} />
                                                <Typography variant="body2" fontWeight={800}>{c.name}</Typography>
                                            </Box>
                                        </TableCell>
                                        <TableCell><Typography variant="body2">{c.registrationNumber || '-'}</Typography></TableCell>
                                        <TableCell><Typography variant="body2">{c.industry || '-'}</Typography></TableCell>
                                        <TableCell>
                                            <Typography variant="caption">{c.email || '-'}</Typography>
                                            <br />
                                            <Typography variant="caption" color="text.secondary">{c.phone || '-'}</Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Chip label={c.isActive ? 'Active' : 'Inactive'}
                                                size="small" color={c.isActive ? 'success' : 'default'}
                                                sx={{ fontWeight: 800, fontSize: '0.6rem', height: 18 }} />
                                        </TableCell>
                                        <TableCell align="right">
                                            <IconButton size="small" onClick={() => handleOpenDialog(c)}><Edit fontSize="small" /></IconButton>
                                            <IconButton size="small" color="error" onClick={() => handleDelete(c.id)}><Delete fontSize="small" /></IconButton>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Box>

            {/* Create/Edit Dialog */}
            <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ fontWeight: 900 }}>
                    {editingCompany ? 'Edit Company' : 'Add New Company'}
                </DialogTitle>
                <DialogContent>
                    <Stack spacing={2} sx={{ mt: 1 }}>
                        <TextField label="Company Name" required fullWidth size="small"
                            value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                        <TextField label="Registration Number" fullWidth size="small"
                            value={form.registrationNumber} onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })} />
                        <TextField label="Industry" fullWidth size="small" placeholder="e.g., Residential Construction"
                            value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} />
                        <TextField label="Address" fullWidth size="small" multiline rows={2}
                            value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
                        <Stack direction="row" spacing={2}>
                            <TextField label="Email" fullWidth size="small"
                                value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                            <TextField label="Phone" fullWidth size="small"
                                value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                        </Stack>
                    </Stack>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
                    <Button variant="contained" onClick={handleSave} disabled={!form.name} sx={{ fontWeight: 800 }}>
                        {editingCompany ? 'Update' : 'Create'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Snackbar */}
            <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
                <Alert severity={snackbar.severity} variant="filled">{snackbar.message}</Alert>
            </Snackbar>
        </Box>
    );
}
