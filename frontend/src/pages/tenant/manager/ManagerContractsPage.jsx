import { useState, useEffect } from 'react';
import { Box, Typography, Card, TextField } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import contractService from '../../../services/contractService';

export default function ManagerContractsPage() {
    const [contracts, setContracts] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => { loadContracts(); }, []);

    const loadContracts = async () => {
        setLoading(true);
        try {
            const data = await contractService.getAllContracts();
            setContracts(data);
        } finally {
            setLoading(false);
        }
    };

    const columns = [
        { field: 'contractName', headerName: 'Contract', width: 250 },
        { field: 'clientName', headerName: 'Client', width: 200 },
        { field: 'startDate', headerName: 'Start Date', width: 130 },
        { field: 'status', headerName: 'Status', width: 120 }
    ];

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Typography variant="h4" fontWeight={700}>Contracts</Typography>
            <Card variant="outlined" sx={{ p: 2 }}><TextField placeholder="Search..." fullWidth /></Card>
            <DataGrid rows={contracts} columns={columns} loading={loading} autoHeight />
        </Box>
    );
}
