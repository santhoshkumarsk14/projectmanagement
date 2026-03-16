import { useState, useEffect } from 'react';
import {
    Box, Typography, Card, CardContent, Chip,
    TextField, InputAdornment
} from '@mui/material';
import { Search, Business } from '@mui/icons-material';
import { DataGrid } from '@mui/x-data-grid';
import clientService from '../../../services/clientService';

export default function ManagerClientsPage() {
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchText, setSearchText] = useState('');

    useEffect(() => { loadClients(); }, []);

    const loadClients = async () => {
        setLoading(true);
        try {
            const data = await clientService.getAllClients();
            setClients(data);
        } catch (error) {
            console.error("Failed to load clients:", error);
        } finally {
            setLoading(false);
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
        }
    ];

    return (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Box>
                <Typography variant="h4" fontFamily="var(--font-display)" fontWeight={700} color="var(--color-text-primary)">Clients</Typography>
                <Typography variant="body2" color="var(--color-text-secondary)">View client contact information</Typography>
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
        </Box>
    );
}
