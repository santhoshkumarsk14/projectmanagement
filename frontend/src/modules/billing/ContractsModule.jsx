import { useState, useEffect } from 'react';
import {
    Box, Typography, Card, CardContent, Button, Chip,
    TextField, InputAdornment, Dialog, DialogTitle,
    DialogContent, DialogActions, Grid, Snackbar, Alert,
    FormControl, InputLabel, Select, MenuItem
} from '@mui/material';
import { Search, Add, Assignment, AttachFile } from '@mui/icons-material';
import { DataGrid } from '@mui/x-data-grid';
import contractService from '../../services/contractService';
import clientService from '../../services/clientService';
import { usePermissions } from '../../hooks/usePermissions';

export default function ContractsModule({ config = {} }) {
    const { hasPermission } = usePermissions();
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
        status: 'DRAFT'
    });
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    const canWrite = config.canWrite !== false && hasPermission('BILLING_WRITE');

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
            setSnackbar({ open: true, message: 'Failed to load data', severity: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleOpenDialog = (contract = null) => {
        if (contract) {
            setSelectedContract(contract);
            setFormData({ ...contract });
        } else {
            setSelectedContract(null);
            setFormData({ clientId: '', contractName: '', startDate: new Date().toISOString().split('T')[0], status: 'DRAFT' });
        }
        setOpenDialog(true);
    };

    const handleSave = async () => {
        try {
            if (selectedContract) {
                await contractService.updateContract(selectedContract.id, formData);
            } else {
                await contractService.createContract(formData);
            }
            setOpenDialog(false);
            loadData();
            setSnackbar({ open: true, message: 'Saved successfully', severity: 'success' });
        } catch (error) {
            setSnackbar({ open: true, message: 'Failed to save', severity: 'error' });
        }
    };

    const columns = [
        { field: 'contractName', headerName: 'Contract', width: 250 },
        { field: 'clientName', headerName: 'Client', width: 200 },
        { field: 'startDate', headerName: 'Start Date', width: 130 },
        { field: 'status', headerName: 'Status', width: 120 },
        {
            field: 'actions', headerName: 'Actions', width: 100,
            renderCell: (params) => canWrite && <Button size="small" onClick={() => handleOpenDialog(params.row)}>Edit</Button>
        }
    ];

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h4" fontWeight={700}>Contracts</Typography>
                {canWrite && <Button variant="contained" startIcon={<Add />} onClick={() => handleOpenDialog()}>New Contract</Button>}
            </Box>
            <Card variant="outlined"><CardContent><TextField placeholder="Search..." fullWidth onChange={e => setSearchText(e.target.value)} /></CardContent></Card>
            <DataGrid rows={contracts.filter(c => c.contractName.toLowerCase().includes(searchText.toLowerCase()))} columns={columns} loading={loading} autoHeight />

            <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle>{selectedContract ? 'Edit' : 'New'} Contract</DialogTitle>
                <DialogContent>
                    <Grid container spacing={2} sx={{ mt: 1 }}>
                        <Grid item xs={12}><TextField label="Contract Name" fullWidth value={formData.contractName} onChange={e => setFormData({ ...formData, contractName: e.target.value })} /></Grid>
                    </Grid>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
                    <Button variant="contained" onClick={handleSave}>Save</Button>
                </DialogActions>
            </Dialog>
            <Snackbar open={snackbar.open} onClose={() => setSnackbar({ ...snackbar, open: false })}><Alert severity={snackbar.severity}>{snackbar.message}</Alert></Snackbar>
        </Box>
    );
}
