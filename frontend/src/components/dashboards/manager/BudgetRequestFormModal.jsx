import { useState } from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions,
    Button, TextField, Box, Typography, MenuItem,
    FormControl, InputLabel, Select, Alert,
    InputAdornment, Chip
} from '@mui/material';
import { AttachMoney, Description, Warning } from '@mui/icons-material';

export default function BudgetRequestFormModal({ open, onClose, projects, onSubmit }) {
    const [formData, setFormData] = useState({
        projectId: '',
        amount: '',
        category: 'MATERIAL',
        reason: '',
        urgency: 'NORMAL'
    });

    const categories = [
        { value: 'INVENTORY', label: 'Inventory / Materials' },
        { value: 'SALARY', label: 'Labor / Salary' },
        { value: 'TRANSPORTATION', label: 'Transportation / Logistics' },
        { value: 'EQUIPMENT', label: 'Equipment Rental' },
        { value: 'SUBCONTRACTOR', label: 'Subcontractor' },
        { value: 'OTHER', label: 'Other' },
    ];

    const handleChange = (field) => (e) => {
        setFormData({ ...formData, [field]: e.target.value });
    };

    const handleSubmit = () => {
        // Validation could go here
        onSubmit({
            ...formData,
            amount: parseFloat(formData.amount),
            date: new Date().toISOString()
        });
        onClose();
        setFormData({ projectId: '', amount: '', category: 'MATERIAL', reason: '', urgency: 'NORMAL' }); // Reset
    };

    const selectedProject = projects.find(p => p.id === formData.projectId);
    const isOverBudget = selectedProject && formData.amount &&
        (parseFloat(formData.amount) > (selectedProject.totalBudget - selectedProject.spentBudget));

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant="h6" fontWeight={700}>Request Additional Budget</Typography>
                <Chip label="Financial Approval" size="small" variant="outlined" />
            </DialogTitle>

            <DialogContent dividers>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
                    {/* Project Selection */}
                    <FormControl fullWidth size="small">
                        <InputLabel>Project</InputLabel>
                        <Select
                            value={formData.projectId}
                            label="Project"
                            onChange={handleChange('projectId')}
                        >
                            {projects.map((p) => (
                                <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    {/* Amount & Category */}
                    <Box sx={{ display: 'flex', gap: 2 }}>
                        <TextField
                            label="Amount Needed"
                            type="number"
                            fullWidth
                            size="small"
                            value={formData.amount}
                            onChange={handleChange('amount')}
                            InputProps={{
                                startAdornment: <InputAdornment position="start">$</InputAdornment>,
                            }}
                        />
                        <FormControl fullWidth size="small">
                            <InputLabel>Category</InputLabel>
                            <Select
                                value={formData.category}
                                label="Category"
                                onChange={handleChange('category')}
                            >
                                {categories.map((c) => (
                                    <MenuItem key={c.value} value={c.value}>{c.label}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Box>

                    {/* Over-Budget Warning */}
                    {isOverBudget && (
                        <Alert severity="warning" icon={<Warning fontSize="inherit" />}>
                            <strong>Over Budget Alert:</strong> This amount exceeds the remaining budget.
                            This request will require <strong>Owner Approval</strong> before funds are released.
                        </Alert>
                    )}

                    {/* Justification */}
                    <TextField
                        label="Justification / Reason"
                        multiline
                        rows={3}
                        fullWidth
                        size="small"
                        placeholder="Why is this extra budget needed? Be specific."
                        value={formData.reason}
                        onChange={handleChange('reason')}
                    />

                    {/* Urgency */}
                    <FormControl fullWidth size="small">
                        <InputLabel>Urgency</InputLabel>
                        <Select
                            value={formData.urgency}
                            label="Urgency"
                            onChange={handleChange('urgency')}
                        >
                            <MenuItem value="NORMAL">Normal (Standard Processing)</MenuItem>
                            <MenuItem value="HIGH">High (Site Impacted)</MenuItem>
                            <MenuItem value="CRITICAL">Critical (Work Stoppage Risk)</MenuItem>
                        </Select>
                    </FormControl>
                </Box>
            </DialogContent>

            <DialogActions sx={{ px: 3, py: 2 }}>
                <Button onClick={onClose} color="inherit">Cancel</Button>
                <Button
                    onClick={handleSubmit}
                    variant="contained"
                    color={isOverBudget ? "warning" : "primary"}
                    startIcon={<AttachMoney />}
                >
                    {isOverBudget ? "Submit for Owner Review" : "Submit Request"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
