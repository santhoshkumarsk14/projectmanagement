import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    Box, Typography, Button, Card, Grid, TextField, MenuItem,
    Stepper, Step, StepLabel, IconButton, Alert, CircularProgress,
    Divider, InputAdornment, FormControl, InputLabel, Select
} from '@mui/material';
import { ArrowBack, Save } from '@mui/icons-material';
import workerService from '../../services/workerService';

const steps = ['Personal Details', 'Classification', 'Banking & Rates'];

export default function WorkerFormModule({ config = {} }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEdit = Boolean(id);
    const [activeStep, setActiveStep] = useState(0);
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState([]);
    const [error, setError] = useState(null);

    const backPath = config.backPath || '/dashboard/workers';

    const [formData, setFormData] = useState({
        fullName: '',
        icPassportNo: '',
        employmentType: 'FULL_TIME',
        status: 'ACTIVE'
    });

    useEffect(() => {
        loadData();
    }, [id]);

    const loadData = async () => {
        try {
            const cats = await workerService.getCategories();
            setCategories(cats);
            if (isEdit) {
                setLoading(true);
                const worker = await workerService.getWorkerById(id);
                setFormData(worker);
            }
        } catch (err) {
            setError('Failed to load form data');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async () => {
        try {
            setLoading(true);
            if (isEdit) {
                await workerService.updateWorker(id, formData);
            } else {
                await workerService.createWorker(formData);
            }
            navigate(backPath);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box maxWidth="800px" mx="auto">
            <Typography variant="h4" mb={4}>{isEdit ? 'Edit Worker' : 'New Worker'}</Typography>
            <Card variant="outlined" sx={{ p: 4 }}>
                <TextField fullWidth label="Full Name" value={formData.fullName} onChange={e => setFormData({ ...formData, fullName: e.target.value })} sx={{ mb: 2 }} />
                <Button variant="contained" onClick={handleSubmit} disabled={loading}>{loading ? 'Saving...' : 'Save'}</Button>
            </Card>
        </Box>
    );
}
