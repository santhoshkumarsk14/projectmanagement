import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    Box, Typography, Button, Card, Grid, TextField, MenuItem,
    Stepper, Step, StepLabel, IconButton, Alert, CircularProgress,
    Divider, InputAdornment, FormControl, InputLabel, Select
} from '@mui/material';
import {
    ArrowBack, Save, PersonalVideo, Engineering,
    AccountBalance, UploadFile, CheckCircle
} from '@mui/icons-material';
import workerService from '../../services/workerService';

const steps = ['Personal Details', 'Classification', 'Banking & Rates'];

export default function WorkerFormPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEdit = Boolean(id);
    const [activeStep, setActiveStep] = useState(0);
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState([]);
    const [error, setError] = useState(null);

    const [formData, setFormData] = useState({
        fullName: '',
        icPassportNo: '',
        nationality: '',
        dateOfBirth: '',
        gender: 'Male',
        phone: '',
        email: '',
        address: '',
        emergencyContactName: '',
        emergencyContactPhone: '',
        bankName: '',
        bankAccountNo: '',
        employmentType: 'FULL_TIME',
        categoryId: '',
        skillLevel: 'UNSKILLED',
        basicPayRate: 0,
        joinDate: new Date().toISOString().split('T')[0],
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

    const handleNext = () => setActiveStep((prev) => prev + 1);
    const handleBack = () => setActiveStep((prev) => prev - 1);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async () => {
        try {
            setLoading(true);
            if (isEdit) {
                await workerService.updateWorker(id, formData);
            } else {
                await workerService.createWorker(formData);
            }
            navigate('/dashboard/workers');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save worker');
        } finally {
            setLoading(false);
        }
    };

    if (loading && isEdit) return <Box display="flex" justifyContent="center" py={10}><CircularProgress /></Box>;

    return (
        <Box maxWidth="1000px" mx="auto">
            <Box display="flex" alignItems="center" gap={2} mb={4}>
                <IconButton onClick={() => navigate('/dashboard/workers')}>
                    <ArrowBack />
                </IconButton>
                <Box>
                    <Typography variant="h4" fontFamily="var(--font-display)" fontWeight={700} color="var(--color-text-primary)">
                        {isEdit ? 'Update Worker Profile' : 'Worker Onboarding'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        {isEdit ? `Editing record for ${formData.fullName}` : 'Register a new labour professional to the master list'}
                    </Typography>
                </Box>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

            <Card sx={{ p: 4, borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', boxShadow: 'none' }}>
                <Stepper activeStep={activeStep} sx={{ mb: 5 }}>
                    {steps.map((label) => (
                        <Step key={label}>
                            <StepLabel>{label}</StepLabel>
                        </Step>
                    ))}
                </Stepper>

                <Divider sx={{ mb: 4 }} />

                {activeStep === 0 && (
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={8}>
                            <TextField fullWidth label="Full Name (as per IC/Passport)" name="fullName" value={formData.fullName} onChange={handleChange} required />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField fullWidth label="IC / Passport No." name="icPassportNo" value={formData.icPassportNo} onChange={handleChange} required />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField fullWidth label="Nationality" name="nationality" value={formData.nationality} onChange={handleChange} />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField fullWidth type="date" label="Date of Birth" name="dateOfBirth" InputLabelProps={{ shrink: true }} value={formData.dateOfBirth} onChange={handleChange} />
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <TextField select fullWidth label="Gender" name="gender" value={formData.gender} onChange={handleChange}>
                                <MenuItem value="Male">Male</MenuItem>
                                <MenuItem value="Female">Female</MenuItem>
                            </TextField>
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField fullWidth label="Phone Number" name="phone" value={formData.phone} onChange={handleChange} />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField fullWidth label="Email Address" name="email" value={formData.email} onChange={handleChange} />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField fullWidth multiline rows={2} label="Permanent Address" name="address" value={formData.address} onChange={handleChange} />
                        </Grid>
                    </Grid>
                )}

                {activeStep === 1 && (activeStep === 1) && (
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={6}>
                            <FormControl fullWidth>
                                <InputLabel>Worker Trade / Category</InputLabel>
                                <Select label="Worker Trade / Category" name="categoryId" value={formData.categoryId} onChange={handleChange}>
                                    {categories.map(cat => <MenuItem key={cat.id} value={cat.id}>{cat.name}</MenuItem>)}
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <FormControl fullWidth>
                                <InputLabel>Skill Level</InputLabel>
                                <Select label="Skill Level" name="skillLevel" value={formData.skillLevel} onChange={handleChange}>
                                    <MenuItem value="SKILLED">Skilled</MenuItem>
                                    <MenuItem value="SEMI_SKILLED">Semi-Skilled</MenuItem>
                                    <MenuItem value="UNSKILLED">Unskilled</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <FormControl fullWidth>
                                <InputLabel>Employment Type</InputLabel>
                                <Select label="Employment Type" name="employmentType" value={formData.employmentType} onChange={handleChange}>
                                    <MenuItem value="FULL_TIME">Full-time</MenuItem>
                                    <MenuItem value="CONTRACT">Contract</MenuItem>
                                    <MenuItem value="FOREIGN">Foreign Worker</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField fullWidth type="date" label="Join Date" name="joinDate" InputLabelProps={{ shrink: true }} value={formData.joinDate} onChange={handleChange} />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField fullWidth label="Emergency Contact Name" name="emergencyContactName" value={formData.emergencyContactName} onChange={handleChange} />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField fullWidth label="Emergency Contact Phone" name="emergencyContactPhone" value={formData.emergencyContactPhone} onChange={handleChange} />
                        </Grid>
                    </Grid>
                )}

                {activeStep === 2 && (
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={6}>
                            <TextField fullWidth label="Bank Name" name="bankName" value={formData.bankName} onChange={handleChange} />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField fullWidth label="Bank Account No." name="bankAccountNo" value={formData.bankAccountNo} onChange={handleChange} />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                type="number"
                                label="Basic Pay Rate"
                                name="basicPayRate"
                                value={formData.basicPayRate}
                                onChange={handleChange}
                                InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment>, endAdornment: <InputAdornment position="end">/ hr</InputAdornment> }}
                                helperText="Standard cost to company for regular hours"
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <FormControl fullWidth>
                                <InputLabel>System Status</InputLabel>
                                <Select label="System Status" name="status" value={formData.status} onChange={handleChange}>
                                    <MenuItem value="ACTIVE">Active</MenuItem>
                                    <MenuItem value="INACTIVE">Inactive / On Leave</MenuItem>
                                    <MenuItem value="TERMINATED">Archive / Terminated</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                    </Grid>
                )}

                <Box display="flex" justifyContent="space-between" mt={5}>
                    <Button disabled={activeStep === 0} onClick={handleBack} sx={{ textTransform: 'none' }}>
                        Back
                    </Button>
                    <Box>
                        {activeStep === steps.length - 1 ? (
                            <Button
                                variant="contained"
                                startIcon={<Save />}
                                onClick={handleSubmit}
                                disabled={loading}
                                sx={{ borderRadius: '8px', textTransform: 'none', px: 4 }}
                            >
                                {loading ? 'Saving...' : (isEdit ? 'Update Record' : 'Complete Onboarding')}
                            </Button>
                        ) : (
                            <Button variant="contained" onClick={handleNext} sx={{ borderRadius: '8px', textTransform: 'none', px: 4 }}>
                                Next: {steps[activeStep + 1]}
                            </Button>
                        )}
                    </Box>
                </Box>
            </Card>
        </Box>
    );
}
