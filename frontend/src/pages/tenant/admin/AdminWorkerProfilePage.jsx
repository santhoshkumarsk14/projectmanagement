import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Box, Typography, Card, CardContent, Grid } from '@mui/material';
import workerService from '../../../services/workerService';

export default function AdminWorkerProfilePage() {
    const { id } = useParams();
    const [worker, setWorker] = useState(null);

    useEffect(() => {
        if (id) {
            workerService.getWorkerById(id).then(setWorker).catch(console.error);
        }
    }, [id]);

    if (!worker) return <Box>Loading...</Box>;

    return (
        <Box>
            <Typography variant="h4" gutterBottom>{worker.firstName} {worker.lastName}</Typography>
            <Card><CardContent>
                <Grid container spacing={2}>
                    <Grid item xs={6}><Typography><strong>Role:</strong> {worker.role}</Typography></Grid>
                    <Grid item xs={6}><Typography><strong>Status:</strong> {worker.status}</Typography></Grid>
                    <Grid item xs={6}><Typography><strong>Phone:</strong> {worker.phoneNumber}</Typography></Grid>
                    <Grid item xs={6}><Typography><strong>Email:</strong> {worker.email}</Typography></Grid>
                </Grid>
            </CardContent></Card>
        </Box>
    );
}
