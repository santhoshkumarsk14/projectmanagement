import { useState, useEffect } from 'react';
import {
    Box, Typography, Card, CardContent, Button, Chip,
    TextField, InputAdornment, Dialog, DialogTitle,
    DialogContent, DialogActions, Grid, Snackbar, Alert,
    FormControl, InputLabel, Select, MenuItem
} from '@mui/material';
import { Search, Add, Business } from '@mui/icons-material';
import { DataGrid } from '@mui/x-data-grid';
import clientService from '../../services/clientService';

export default function ClientsModule({ config }) {
    const {
        title = 'Clients',
        subtitle = 'Manage your clients and their contact information.',
        permissions = {}
    } = config || {};

    const {
        canCreate = false,
        canEdit = false
    } = permissions;

    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchText, setSearchText] = useState('');
    const [openDialog, setOpenDialog] = useState(false);
    const [selectedClient, setSelectedClient] = useState(null);
    const [formData, setFormData] = useState({
        clientName: '',
        companyRegNo: '',
        contactPerson: '',
        contactPhone: '',
        contactEmail: '',
        billingAddress: '',
        paymentTermsDays: 30,
        status: 'ACTIVE'
    });
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    useEffect(() => {
        loadClients();
    }, []);

    const loadClients = async () => {
        setLoading(true);
        try {
            const data = await clientService.getAllClients();
            setClients(data);
        } catch (error) {
            console.error("Failed to load clients:", error);
            setSnackbar({ open: true, message: 'Failed to load clients', severity: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleOpenDialog = (client = null) => {
        if (client) {
            setSelectedClient(client);
            setFormData({
                clientName: client.clientName,
                companyRegNo: client.companyRegNo || '',
                contactPerson: client.contactPerson || '',
                contactPhone: client.contactPhone || '',
                contactEmail: client.contactEmail || '',
                billingAddress: client.billingAddress || '',
                paymentTermsDays: client.paymentTermsDays || 30,
                status: client.status
            });
        } else {
            setSelectedClient(null);
            setFormData({
                clientName: '',
                companyRegNo: '',
                contactPerson: '',
                contactPhone: '',
                contactEmail: '',
                billingAddress: '',
                paymentTermsDays: 30,
                status: 'PROSPECT'
            });
        }
        setOpenDialog(true);
    };

    const handleSave = async () => {
        try {
            if (selectedClient) {
                await clientService.updateClient(selectedClient.id, formData);
                setSnackbar({ open: true, message: 'Client updated successfully', severity: 'success' });
            } else {
                await clientService.createClient(formData);
                setSnackbar({ open: true, message: 'Client created successfully', severity: 'success' });
            }
            setOpenDialog(false);
            loadClients();
        } catch (error) {
            setSnackbar({ open: true, message: 'Failed to save client', severity: 'error' });
        }
    };

    const columns = [
        {
            field: 'clientName', headerName: 'Client Name', width: 250,
            renderCell: (params) => (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Business color="primary" sx={{ fontSize: 20 }} />
                    <Typography variant="body2" fontWeight={600}>{params.value}</Typography>
                </Box>
            )
        },
        { field: 'contactPerson', headerName: 'Contact Person', width: 200 },
        { field: 'contactEmail', headerName: 'Email', width: 220 },
        { field: 'contactPhone', headerName: 'Phone', width: 150 },
        {
            field: 'status', headerName: 'Status', width: 120,
            renderCell: (params) => (
                <Chip
                    label={params.value}
                    size="small"
                    color={params.value === 'ACTIVE' ? 'success' : params.value === 'PROSPECT' ? 'info' : 'default'}
                    variant="filled"
                />
            )
        },
    ];

    if (canEdit) {
        columns.push({
            field: 'actions', headerName: 'Actions', width: 100,
            renderCell: (params) => (
                <Button size="small" onClick={() => handleOpenDialog(params.row)}>Edit</Button>
            )
        });
    }

    return (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                    <Typography variant="h4" fontFamily="var(--font-display)" fontWeight={700} color="var(--color-text-primary)">{title}</Typography>
                    <Typography variant="body2" color="var(--color-text-secondary)">{subtitle}</Typography>
                </Box>
                {canCreate && (
                    <Button variant="contained" startIcon={<Add />} onClick={() => handleOpenDialog()}>
                        Add Client
                    </Button>
                )}
            </Box>

            <Card sx={{ borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', boxShadow: 'none' }}>
                <CardContent sx={{ py: 2 }}>
                    <TextField
                        placeholder="Search clients..."
                        size="small"
                        fullWidth
                        InputProps={{
                            startAdornment: <InputAdornment position="start"><Search /></InputAdornment>
                        }}
                        onChange={(e) => setSearchText(e.target.value)}
                    />
                </CardContent>
            </Card>

            <Card sx={{ flex: 1, borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', boxShadow: 'none' }}>
                <div style={{ height: 500, width: '100%' }}>
                    <DataGrid
                        rows={clients.filter(c => c.clientName?.toLowerCase().includes(searchText.toLowerCase()))}
                        columns={columns}
                        loading={loading}
                        rowHeight={60}
                        initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
                        sx={{ border: 'none' }}
                    />
                </div>
            </Card>

            <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
                <DialogTitle>{selectedClient ? 'Edit Client' : 'Add New Client'}</DialogTitle>
                <DialogContent>
                    <Grid container spacing={2} sx={{ mt: 1 }}>
                        <Grid item xs={12} md={6}>
                            <TextField
                                label="Client Name"
                                fullWidth
                                size="small"
                                value={formData.clientName}
                                onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                label="Company Registration No"
                                fullWidth
                                size="small"
                                value={formData.companyRegNo}
                                onChange={(e) => setFormData({ ...formData, companyRegNo: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                label="Contact Person"
                                fullWidth
                                size="small"
                                value={formData.contactPerson}
                                onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                label="Contact Email"
                                fullWidth
                                size="small"
                                value={formData.contactEmail}
                                onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                label="Contact Phone"
                                fullWidth
                                size="small"
                                value={formData.contactPhone}
                                onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                label="Payment Terms (Days)"
                                type="number"
                                fullWidth
                                size="small"
                                value={formData.paymentTermsDays}
                                onChange={(e) => setFormData({ ...formData, paymentTermsDays: parseInt(e.target.value) })}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                label="Billing Address"
                                fullWidth
                                multiline
                                rows={3}
                                size="small"
                                value={formData.billingAddress}
                                onChange={(e) => setFormData({ ...formData, billingAddress: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <FormControl fullWidth size="small">
                                <InputLabel>Status</InputLabel>
                                <Select
                                    value={formData.status}
                                    label="Status"
                                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                >
                                    <MenuItem value="ACTIVE">Active</MenuItem>
                                    <MenuItem value="INACTIVE">Inactive</MenuItem>
                                    <MenuItem value="PROSPECT">Prospect</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
                    <Button variant="contained" onClick={handleSave}>Save Client</Button>
                </DialogActions>
            </Dialog>

            <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
                <Alert severity={snackbar.severity} sx={{ width: '100%' }}>{snackbar.message}</Alert>
            </Snackbar>
        </Box>
    );
}
