import { useState, useEffect } from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, MenuItem, Grid, Alert
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import employeeProjectService from '../../services/employeeProjectService';
import projectService from '../../services/projectService';

const statuses = ['ACTIVE', 'COMPLETED', 'ON_HOLD', 'CANCELLED'];

export default function ProjectAssignmentDialog({ open, onClose, employeeId, assignment, onSuccess }) {
    const [formData, setFormData] = useState({
        employeeId: employeeId || '',
        projectId: '',
        roleInProject: '',
        allocationPercentage: 100,
        startDate: new Date(),
        endDate: null,
        status: 'ACTIVE',
        notes: '',
    });
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (open) {
            loadProjects();
            if (assignment) {
                setFormData({
                    employeeId: assignment.employeeId,
                    projectId: assignment.projectId,
                    roleInProject: assignment.roleInProject || '',
                    allocationPercentage: assignment.allocationPercentage || 100,
                    startDate: assignment.startDate ? new Date(assignment.startDate) : new Date(),
                    endDate: assignment.endDate ? new Date(assignment.endDate) : null,
                    status: assignment.status || 'ACTIVE',
                    notes: assignment.notes || '',
                });
            }
        }
    }, [open, assignment, employeeId]);

    const loadProjects = async () => {
        try {
            const response = await projectService.getAllProjects({ page: 0, size: 100 });
            setProjects(response.content || []);
        } catch (err) {
            console.error('Failed to load projects:', err);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const data = {
                ...formData,
                startDate: formData.startDate?.toISOString().split('T')[0],
                endDate: formData.endDate?.toISOString().split('T')[0],
            };

            if (assignment) {
                await employeeProjectService.updateAssignment(assignment.id, data);
            } else {
                await employeeProjectService.assignToProject(data);
            }

            onSuccess();
            onClose();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save assignment');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>{assignment ? 'Edit Project Assignment' : 'Assign to Project'}</DialogTitle>
            <form onSubmit={handleSubmit}>
                <DialogContent>
                    {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                        <Grid container spacing={2}>
                            <Grid item xs={12}>
                                <TextField
                                    select
                                    fullWidth
                                    label="Project"
                                    name="projectId"
                                    value={formData.projectId}
                                    onChange={handleChange}
                                    required
                                    disabled={!!assignment}
                                >
                                    {projects.map((project) => (
                                        <MenuItem key={project.id} value={project.id}>
                                            {project.name}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    label="Role in Project"
                                    name="roleInProject"
                                    value={formData.roleInProject}
                                    onChange={handleChange}
                                    placeholder="e.g., Project Manager, Engineer"
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <TextField
                                    fullWidth
                                    type="number"
                                    label="Allocation %"
                                    name="allocationPercentage"
                                    value={formData.allocationPercentage}
                                    onChange={handleChange}
                                    inputProps={{ min: 0, max: 100 }}
                                    required
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <DatePicker
                                    label="Start Date"
                                    value={formData.startDate}
                                    onChange={(date) => setFormData(prev => ({ ...prev, startDate: date }))}
                                    renderInput={(params) => <TextField {...params} fullWidth required />}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <DatePicker
                                    label="End Date"
                                    value={formData.endDate}
                                    onChange={(date) => setFormData(prev => ({ ...prev, endDate: date }))}
                                    renderInput={(params) => <TextField {...params} fullWidth />}
                                />
                            </Grid>

                            <Grid item xs={12}>
                                <TextField
                                    select
                                    fullWidth
                                    label="Status"
                                    name="status"
                                    value={formData.status}
                                    onChange={handleChange}
                                    required
                                >
                                    {statuses.map((status) => (
                                        <MenuItem key={status} value={status}>
                                            {status.replace('_', ' ')}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Grid>

                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    multiline
                                    rows={3}
                                    label="Notes"
                                    name="notes"
                                    value={formData.notes}
                                    onChange={handleChange}
                                />
                            </Grid>
                        </Grid>
                    </LocalizationProvider>
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="contained" disabled={loading}>
                        {loading ? 'Saving...' : 'Save'}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
}
