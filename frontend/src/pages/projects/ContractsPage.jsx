import { useState, useEffect } from 'react';
import {
    Box, Typography, Card, CardContent, Button, Chip,
    TextField, InputAdornment, Dialog, DialogTitle,
    DialogContent, DialogActions, Grid, Snackbar, Alert,
    FormControl, InputLabel, Select, MenuItem, Input
} from '@mui/material';
import { Search, Add, Assignment, AttachFile, Event, Payments } from '@mui/icons-material';
import { DataGrid } from '@mui/x-data-grid';
import contractService from '../../services/contractService';
import clientService from '../../services/clientService';

export default function ContractsPage() {
    const [contracts, setContracts] = useState([]);
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchText, setSearchText] = useState('');
    const [openDialog, setOpenDialog] = useState(false);
    const [selectedContract, setSelectedContract] = useState(null);
    const [formData, setFormData] = useState({
        clientId: '',
        contractName: '',
        startDate: '',
        endDate: '',
        basicRate: 0,
        otRateMultiplier: 1.5,
        holidayRateMultiplier: 2.0,
        documentPath: '',
        status: 'DRAFT'
    });
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const [contractsData, clientsData] = await Promise.all([
                contractService.getAllContracts(),
                clientService.getAllClients()
            ]);
            setContracts(contractsData);
            setClients(clientsData);
        } catch (error) {
            console.error("Failed to load data:", error);
            setSnackbar({ open: true, message: 'Failed to load contracts', severity: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleOpenDialog = (contract = null) => {
        if (contract) {
            setSelectedContract(contract);
            setFormData({
                clientId: contract.clientId,
                contractName: contract.contractName,
                startDate: contract.startDate,
                endDate: contract.endDate || '',
                basicRate: contract.basicRate,
                otRateMultiplier: contract.otRateMultiplier,
                holidayRateMultiplier: contract.holidayRateMultiplier,
                documentPath: contract.documentPath || '',
                status: contract.status
            });
        } else {
            setSelectedContract(null);
            setFormData({
                clientId: '',
                contractName: '',
                startDate: new Date().toISOString().split('T')[0],
                endDate: '',
                basicRate: 0,
                otRateMultiplier: 1.5,
                holidayRateMultiplier: 2.0,
                documentPath: '',
                status: 'DRAFT'
            });
        }
        setOpenDialog(true);
    };

    const handleSave = async () => {
        try {
            if (selectedContract) {
                await contractService.updateContract(selectedContract.id, formData);
                setSnackbar({ open: true, message: 'Contract updated successfully', severity: 'success' });
            } else {
                await contractService.createContract(formData);
                setSnackbar({ open: true, message: 'Contract created successfully', severity: 'success' });
            }
            setOpenDialog(false);
            loadData();
        } catch (error) {
            setSnackbar({ open: true, message: 'Failed to save contract', severity: 'error' });
        }
    };

    const columns = [
        {
            field: 'contractName', headerName: 'Contract Name', width: 250,
            renderCell: (params) => (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Assignment color="secondary" sx={{ fontSize: 20 }} />
                    <Typography variant="body2" fontWeight={600}>{params.value}</Typography>
                </Box>
            )
        },
        { field: 'clientName', headerName: 'Client', width: 200 },
        {
            field: 'basicRate', headerName: 'Rate (Basic)', width: 130,
            renderCell: (params) => `$${params.value}/hr`
        },
        { field: 'startDate', headerName: 'Start Date', width: 130 },
        { field: 'endDate', headerName: 'End Date', width: 130 },
        {
            field: 'status', headerName: 'Status', width: 120,
            renderCell: (params) => (
                <Chip
                    label={params.value}
                    size="small"
                    color={params.value === 'ACTIVE' ? 'success' : params.value === 'EXPIRED' ? 'error' : 'default'}
                    variant="filled"
                />
            )
        },
        {
            field: 'actions', headerName: 'Actions', width: 100,
            renderCell: (params) => (
                <Button size="small" onClick={() => handleOpenDialog(params.row)}>Edit</Button>
            )
        }
    ];

    return (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                    <Typography variant="h4" fontFamily="var(--font-display)" fontWeight={700} color="var(--color-text-primary)">Contracts</Typography>
                    <Typography variant="body2" color="var(--color-text-secondary)">Manage agreements and billing rates for each client.</Typography>
                </Box>
                <Button variant="contained" startIcon={<Add />} onClick={() => handleOpenDialog()} color="secondary">
                    New Contract
                </Button>
            </Box>

            <Card sx={{ borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', boxShadow: 'none' }}>
                <CardContent sx={{ py: 2 }}>
                    <TextField
                        placeholder="Search contracts..."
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
                <DataGrid
                    rows={contracts.filter(c => c.contractName.toLowerCase().includes(searchText.toLowerCase()))}
                    columns={columns}
                    loading={loading}
                    rowHeight={60}
                    sx={{ border: 'none' }}
                />
            </Card>

            <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
                <DialogTitle>{selectedContract ? 'Edit Contract' : 'Create New Contract'}</DialogTitle>
                <DialogContent>
                    <Grid container spacing={2} sx={{ mt: 1 }}>
                        <Grid item xs={12} md={6}>
                            <FormControl fullWidth size="small">
                                <InputLabel>Client</InputLabel>
                                <Select
                                    value={formData.clientId}
                                    label="Client"
                                    onChange={(e) => setFormData({ ...formData, clientId: e.target.value })}
                                >
                                    {clients.map(client => (
                                        <MenuItem key={client.id} value={client.id}>{client.clientName}</MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                label="Contract Name"
                                fullWidth
                                size="small"
                                value={formData.contractName}
                                onChange={(e) => setFormData({ ...formData, contractName: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                label="Start Date"
                                type="date"
                                fullWidth
                                size="small"
                                InputLabelProps={{ shrink: true }}
                                value={formData.startDate}
                                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                label="End Date"
                                type="date"
                                fullWidth
                                size="small"
                                InputLabelProps={{ shrink: true }}
                                value={formData.endDate}
                                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField
                                label="Basic Billing Rate ($/hr)"
                                type="number"
                                fullWidth
                                size="small"
                                value={formData.basicRate}
                                onChange={(e) => setFormData({ ...formData, basicRate: parseFloat(e.target.value) })}
                            />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField
                                label="OT Multiplier"
                                type="number"
                                fullWidth
                                size="small"
                                step="0.1"
                                value={formData.otRateMultiplier}
                                onChange={(e) => setFormData({ ...formData, otRateMultiplier: parseFloat(e.target.value) })}
                            />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField
                                label="Holiday Multiplier"
                                type="number"
                                fullWidth
                                size="small"
                                step="0.1"
                                value={formData.holidayRateMultiplier}
                                onChange={(e) => setFormData({ ...formData, holidayRateMultiplier: parseFloat(e.target.value) })}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <Box sx={{ p: 2, border: '1px dashed #E2E8F0', borderRadius: 1, textAlign: 'center' }}>
                                <input
                                    accept="application/pdf,image/*"
                                    style={{ display: 'none' }}
                                    id="contract-document"
                                    type="file"
                                />
                                <label htmlFor="contract-document">
                                    <Button variant="outlined" component="span" startIcon={<AttachFile />}>
                                        Upload Contract Document
                                    </Button>
                                </label>
                                {formData.documentPath && (
                                    <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                                        {formData.documentPath}
                                    </Typography>
                                )}
                            </Box>
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <FormControl fullWidth size="small">
                                <InputLabel>Status</InputLabel>
                                <Select
                                    value={formData.status}
                                    label="Status"
                                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                >
                                    <MenuItem value="DRAFT">Draft</MenuItem>
                                    <MenuItem value="ACTIVE">Active</MenuItem>
                                    <MenuItem value="EXPIRED">Expired</MenuItem>
                                    <MenuItem value="TERMINATED">Terminated</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
                    <Button variant="contained" onClick={handleSave} color="secondary">Save Contract</Button>
                </DialogActions>
            </Dialog>

            <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
                <Alert severity={snackbar.severity} sx={{ width: '100%' }}>{snackbar.message}</Alert>
            </Snackbar>
        </Box>
    );
}
