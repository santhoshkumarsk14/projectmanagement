import { useState } from 'react';
import { Box, Typography, TextField, Button, Grid, Card, CardContent } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import workerService from '../../../services/workerService';

export default function AdminWorkerFormPage() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        firstName: '', lastName: '', role: '', phoneNumber: '', email: '', status: 'AVAILABLE'
    });

    const handleSubmit = async () => {
        try {
            await workerService.createWorker(formData);
            navigate('/app/admin/workers');
        } catch (error) {
            console.error('Failed to create worker:', error);
        }
    };

    return (
        <Box>
            <Typography variant="h4" gutterBottom>Add New Worker</Typography>
            <Card><CardContent>
                <Grid container spacing={2}>
                    <Grid item xs={6}><TextField label="First Name" fullWidth value={formData.firstName} onChange={e => setFormData({ ...formData, firstName: e.target.value })} /></Grid>
                    <Grid item xs={6}><TextField label="Last Name" fullWidth value={formData.lastName} onChange={e => setFormData({ ...formData, lastName: e.target.value })} /></Grid>
                    <Grid item xs={6}><TextField label="Role" fullWidth value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value })} /></Grid>
                    <Grid item xs={6}><TextField label="Phone" fullWidth value={formData.phoneNumber} onChange={e => setFormData({ ...formData, phoneNumber: e.target.value })} /></Grid>
                    <Grid item xs={12}><TextField label="Email" fullWidth value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} /></Grid>
                    <Grid item xs={12}><Button variant="contained" onClick={handleSubmit}>Save Worker</Button></Grid>
                </Grid>
            </CardContent></Card>
        </Box>
    );
}
