import { useState, useEffect } from 'react';
import { Box, Typography, Button } from '@mui/material';
import { Add } from '@mui/icons-material';
import { DataGrid } from '@mui/x-data-grid';
import workerService from '../../../services/workerService';

export default function HRWorkersPage() {
    const [workers, setWorkers] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => { loadWorkers(); }, []);

    const loadWorkers = async () => {
        setLoading(true);
        try {
            const data = await workerService.getAllWorkers();
            setWorkers(data);
        } finally {
            setLoading(false);
        }
    };

    const columns = [
        { field: 'firstName', headerName: 'First Name', width: 150 },
        { field: 'lastName', headerName: 'Last Name', width: 150 },
        { field: 'role', headerName: 'Role', width: 150 },
        { field: 'status', headerName: 'Status', width: 120 }
    ];

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="h4" fontWeight={700}>Workforce Management</Typography>
                <Button variant="contained" startIcon={<Add />}>Onboard Worker</Button>
            </Box>
            <DataGrid rows={workers} columns={columns} loading={loading} autoHeight />
        </Box>
    );
}
