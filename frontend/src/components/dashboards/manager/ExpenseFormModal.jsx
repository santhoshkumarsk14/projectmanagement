import { useState } from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions,
    Button, TextField, Box, Typography, MenuItem,
    FormControl, InputLabel, Select, Alert, Chip,
    InputAdornment, Grid, Stepper, Step, StepLabel
} from '@mui/material';
import { Receipt, Warning, CheckCircle, CloudUpload } from '@mui/icons-material';

const CATEGORIES = [
    { value: 'INVENTORY', label: 'Inventory / Materials', icon: '📦' },
    { value: 'SALARY', label: 'Labor / Wages', icon: '👷' },
    { value: 'TRANSPORTATION', label: 'Transportation / Logistics', icon: '🚛' },
    { value: 'EQUIPMENT', label: 'Equipment Rental', icon: '🏗️' },
    { value: 'SUBCONTRACTOR', label: 'Subcontractor Payment', icon: '🤝' },
    { value: 'SAFETY', label: 'Safety / PPE', icon: '🦺' },
    { value: 'UTILITIES', label: 'Utilities / Fuel', icon: '⛽' },
    { value: 'OTHER', label: 'Other', icon: '📋' },
];

export default function ExpenseFormModal({ open, onClose, projects, onSubmit }) {
    const [activeStep, setActiveStep] = useState(0);
    const [formData, setFormData] = useState({
        projectId: '',
        amount: '',
        category: '',
        vendor: '',
        description: '',
        receiptRef: '',
        date: new Date().toISOString().split('T')[0],
    });

    const handleChange = (field) => (e) => {
        setFormData({ ...formData, [field]: e.target.value });
    };

    const selectedProject = projects.find(p => p.id === formData.projectId);
    const remaining = selectedProject
        ? (selectedProject.totalBudget || 0) - (selectedProject.spentBudget || 0)
        : 0;
    const isOverBudget = selectedProject && formData.amount && parseFloat(formData.amount) > remaining;
    const spentPercent = selectedProject && selectedProject.totalBudget
        ? Math.round((selectedProject.spentBudget / selectedProject.totalBudget) * 100)
        : 0;

    const handleSubmit = () => {
        if (onSubmit) {
            onSubmit({
                ...formData,
                amount: parseFloat(formData.amount),
                status: 'PENDING_ACCOUNTS_APPROVAL',
                submittedAt: new Date().toISOString(),
            });
        }
        onClose();
        setFormData({ projectId: '', amount: '', category: '', vendor: '', description: '', receiptRef: '', date: new Date().toISOString().split('T')[0] });
        setActiveStep(0);
    };

    const canProceed = activeStep === 0
        ? formData.projectId && formData.category
        : formData.amount && formData.description;

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle sx={{ pb: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Receipt color="primary" />
                        <Typography variant="h6" fontWeight={700}>Log Expense</Typography>
                    </Box>
                    <Chip label="Needs Accounts Approval" size="small" color="warning" variant="outlined" />
                </Box>
                <Stepper activeStep={activeStep} sx={{ mt: 2 }} alternativeLabel>
                    <Step><StepLabel>Project & Category</StepLabel></Step>
                    <Step><StepLabel>Details & Amount</StepLabel></Step>
                </Stepper>
            </DialogTitle>

            <DialogContent dividers>
                {activeStep === 0 ? (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
                        <FormControl fullWidth size="small">
                            <InputLabel>Select Project</InputLabel>
                            <Select value={formData.projectId} label="Select Project" onChange={handleChange('projectId')}>
                                {projects.map((p) => (
                                    <MenuItem key={p.id} value={p.id}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                                            <span>{p.name}</span>
                                            <Typography variant="caption" color="text.secondary">
                                                Budget: ${((p.totalBudget || 0) / 1000).toFixed(0)}K
                                            </Typography>
                                        </Box>
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        {selectedProject && (
                            <Box sx={{ p: 2, bgcolor: '#F0F9FF', borderRadius: 2, border: '1px solid #BAE6FD' }}>
                                <Typography variant="caption" color="text.secondary" fontWeight={600}>BUDGET STATUS</Typography>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
                                    <Typography variant="body2">Allocated: <strong>${(selectedProject.totalBudget / 1000).toFixed(0)}K</strong></Typography>
                                    <Typography variant="body2">Spent: <strong>${(selectedProject.spentBudget / 1000).toFixed(0)}K ({spentPercent}%)</strong></Typography>
                                    <Typography variant="body2" color={remaining < 50000 ? 'error' : 'success.main'}>
                                        Remaining: <strong>${(remaining / 1000).toFixed(0)}K</strong>
                                    </Typography>
                                </Box>
                            </Box>
                        )}

                        <Typography variant="subtitle2" fontWeight={600} sx={{ mt: 1 }}>Expense Category</Typography>
                        <Grid container spacing={1}>
                            {CATEGORIES.map((cat) => (
                                <Grid size={{ xs: 6 }} key={cat.value}>
                                    <Box
                                        onClick={() => setFormData({ ...formData, category: cat.value })}
                                        sx={{
                                            p: 1.5, borderRadius: 2, cursor: 'pointer',
                                            border: formData.category === cat.value ? '2px solid #3B82F6' : '1px solid #E2E8F0',
                                            bgcolor: formData.category === cat.value ? '#EFF6FF' : 'transparent',
                                            '&:hover': { bgcolor: '#F8FAFC' },
                                            display: 'flex', alignItems: 'center', gap: 1,
                                        }}
                                    >
                                        <Typography fontSize="1.2rem">{cat.icon}</Typography>
                                        <Typography variant="body2" fontWeight={formData.category === cat.value ? 700 : 400}>{cat.label}</Typography>
                                    </Box>
                                </Grid>
                            ))}
                        </Grid>
                    </Box>
                ) : (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
                        <Box sx={{ display: 'flex', gap: 2 }}>
                            <TextField
                                label="Amount"
                                type="number"
                                fullWidth
                                size="small"
                                value={formData.amount}
                                onChange={handleChange('amount')}
                                InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }}
                            />
                            <TextField
                                label="Date"
                                type="date"
                                fullWidth
                                size="small"
                                value={formData.date}
                                onChange={handleChange('date')}
                                InputLabelProps={{ shrink: true }}
                            />
                        </Box>

                        {isOverBudget && (
                            <Alert severity="error" icon={<Warning fontSize="inherit" />}>
                                <strong>Over Budget!</strong> This expense exceeds the remaining ${(remaining / 1000).toFixed(0)}K.
                                You'll need to submit a <strong>Budget Extension Request</strong> to the Owner first.
                            </Alert>
                        )}

                        <TextField
                            label="Vendor / Supplier"
                            size="small"
                            fullWidth
                            value={formData.vendor}
                            onChange={handleChange('vendor')}
                            placeholder="e.g. ABC Building Suppliers Pte Ltd"
                        />

                        <TextField
                            label="Description"
                            multiline
                            rows={3}
                            fullWidth
                            size="small"
                            value={formData.description}
                            onChange={handleChange('description')}
                            placeholder="What was this expense for? Include PO number if applicable."
                        />

                        <TextField
                            label="Receipt / Invoice Reference"
                            size="small"
                            fullWidth
                            value={formData.receiptRef}
                            onChange={handleChange('receiptRef')}
                            placeholder="e.g. INV-2026-0412"
                            InputProps={{
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <CloudUpload fontSize="small" color="action" />
                                    </InputAdornment>
                                ),
                            }}
                        />

                        <Alert severity="info" icon={<CheckCircle fontSize="inherit" />}>
                            This expense will be sent to the <strong>Accounts Team</strong> for approval before funds are released.
                        </Alert>
                    </Box>
                )}
            </DialogContent>

            <DialogActions sx={{ px: 3, py: 2 }}>
                <Button onClick={onClose} color="inherit">Cancel</Button>
                {activeStep > 0 && (
                    <Button onClick={() => setActiveStep(0)} color="inherit">Back</Button>
                )}
                {activeStep === 0 ? (
                    <Button variant="contained" disabled={!canProceed} onClick={() => setActiveStep(1)}>
                        Next
                    </Button>
                ) : (
                    <Button
                        variant="contained"
                        disabled={!canProceed || isOverBudget}
                        onClick={handleSubmit}
                        startIcon={<Receipt />}
                        color="primary"
                    >
                        Submit for Approval
                    </Button>
                )}
            </DialogActions>
        </Dialog>
    );
}
