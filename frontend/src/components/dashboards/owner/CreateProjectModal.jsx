import { useState, useEffect } from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions,
    Button, TextField, Box, Typography, MenuItem,
    FormControl, InputLabel, Select, InputAdornment, Grid
} from '@mui/material';
import { AddBusiness, PersonSearch, AttachMoney } from '@mui/icons-material';
import employeeService from '../../../services/employeeService';
import projectService from '../../../services/projectService';

export default function CreateProjectModal({ open, onClose, onProjectCreated }) {
    const [formData, setFormData] = useState({
        name: '',
        projectCode: '',
        location: '',
        clientName: '',
        clientContact: '',
        status: 'PLANNING',
        startDate: new Date().toISOString().split('T')[0],
        plannedEndDate: '',
        totalBudget: '',
        projectManagerId: ''
    });

    const [managers, setManagers] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (open) {
            loadManagers();
        }
    }, [open]);

    const loadManagers = async () => {
        try {
            // Fetch employees with position 'Project Manager'
            // We use the new endpoint we just created
            const data = await employeeService.getEmployeesByPosition('Project Manager');
            setManagers(data);
        } catch (error) {
            console.error("Failed to load managers", error);
        }
    };

    const handleChange = (field) => (e) => {
        setFormData({ ...formData, [field]: e.target.value });
    };

    const handleSubmit = async () => {
        setLoading(true);
        try {
            await projectService.createProject({
                ...formData,
                totalBudget: parseFloat(formData.totalBudget) || 0,
                // Ensure dates are LocalDate format (YYYY-MM-DD)
                startDate: formData.startDate,
                plannedEndDate: formData.plannedEndDate || null
            });
            if (onProjectCreated) onProjectCreated();
            onClose();
            // Reset form
            setFormData({
                name: '', projectCode: '', location: '', clientName: '', clientContact: '',
                status: 'PLANNING', startDate: new Date().toISOString().split('T')[0],
                plannedEndDate: '', totalBudget: '', projectManagerId: ''
            });
        } catch (error) {
            console.error("Failed to create project", error);
            // Ideally show error toast
        } finally {
            setLoading(false);
        }
    };

    const isFormValid = formData.name && formData.projectCode && formData.totalBudget && formData.projectManagerId;

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.5, pb: 1 }}>
                <AddBusiness color="primary" />
                <Box>
                    <Typography variant="h6" fontWeight={700}>Create New Project</Typography>
                    <Typography variant="caption" color="text.secondary"> Define project scope, budget, and assign leadership.</Typography>
                </Box>
            </DialogTitle>

            <DialogContent dividers>
                <Grid container spacing={2.5} sx={{ pt: 1 }}>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            label="Project Name"
                            fullWidth size="small"
                            value={formData.name}
                            onChange={handleChange('name')}
                            required
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            label="Project Code"
                            fullWidth size="small"
                            value={formData.projectCode}
                            onChange={handleChange('projectCode')}
                            placeholder="e.g. PRJ-2026-001"
                            required
                        />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                        <TextField
                            label="Client Name"
                            fullWidth size="small"
                            value={formData.clientName}
                            onChange={handleChange('clientName')}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            label="Location"
                            fullWidth size="small"
                            value={formData.location}
                            onChange={handleChange('location')}
                        />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                        <TextField
                            label="Start Date"
                            type="date"
                            fullWidth size="small"
                            value={formData.startDate}
                            onChange={handleChange('startDate')}
                            InputLabelProps={{ shrink: true }}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                        <TextField
                            label="Planned End Date"
                            type="date"
                            fullWidth size="small"
                            value={formData.plannedEndDate}
                            onChange={handleChange('plannedEndDate')}
                            InputLabelProps={{ shrink: true }}
                        />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                        <TextField
                            label="Total Budget Plan"
                            type="number"
                            fullWidth size="small"
                            value={formData.totalBudget}
                            onChange={handleChange('totalBudget')}
                            InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }}
                            required
                            helperText="Initial financial baseline"
                        />
                    </Grid>

                    <Grid item xs={12} sm={6}>
                        <TextField
                            select
                            fullWidth size="small"
                            label="Assign Project Manager"
                            value={formData.projectManagerId}
                            onChange={handleChange('projectManagerId')}
                            required
                        >
                            {managers.length > 0 ? (
                                managers.map((m) => (
                                    <MenuItem key={m.id} value={m.id}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                                            <Typography variant="body2" fontWeight={600}>{m.fullName}</Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {m.assignedProjectsCount} Active Projects
                                            </Typography>
                                        </Box>
                                    </MenuItem>
                                ))
                            ) : (
                                <MenuItem disabled value="">
                                    <em>No Project Managers found</em>
                                </MenuItem>
                            )}
                        </TextField>
                    </Grid>
                </Grid>
            </DialogContent>

            <DialogActions sx={{ px: 3, py: 2 }}>
                <Button onClick={onClose} color="inherit">Cancel</Button>
                <Button
                    variant="contained"
                    onClick={handleSubmit}
                    disabled={!isFormValid || loading}
                >
                    Create & Assign
                </Button>
            </DialogActions>
        </Dialog>
    );
}
