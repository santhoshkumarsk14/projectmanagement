
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Box, Typography, Paper, Grid, Chip, Button, Divider, CircularProgress, Alert, Card, CardContent,
    Dialog, DialogTitle, DialogContent, DialogActions, TextField, List, ListItem, ListItemText, ListItemAvatar, Avatar, IconButton, MenuItem, Select, FormControl, InputLabel
} from '@mui/material';
import { ArrowBack, Edit, Delete, PersonAdd, PersonRemove, Work } from '@mui/icons-material';
import projectService from '../../services/projectService';
import workerService from '../../services/workerService';
import ProfitabilityDashboard from '../billing/ProfitabilityDashboard';

const statusColors = { PLANNED: 'info', IN_PROGRESS: 'primary', ON_HOLD: 'warning', COMPLETED: 'success', CANCELLED: 'error' };

export default function ProjectDetailsPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [project, setProject] = useState(null);
    const [workers, setWorkers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [openWorkerDialog, setOpenWorkerDialog] = useState(false);
    const [availableWorkers, setAvailableWorkers] = useState([]);
    const [newWorkerMode, setNewWorkerMode] = useState(false);
    const [workerFormData, setWorkerFormData] = useState({ firstName: '', lastName: '', role: '', phoneNumber: '', email: '', status: 'AVAILABLE' });
    const [selectedWorkerId, setSelectedWorkerId] = useState('');

    useEffect(() => {
        loadProject();
    }, [id]);

    const loadProject = async () => {
        try {
            setLoading(true);
            const data = await projectService.getProjectById(id);
            setProject(data);

            // Fetch assigned workers
            const workersData = await workerService.getWorkersByProject(id);
            setWorkers(workersData);

            setError(null);
        } catch (err) {
            console.error('Error loading project details:', err);
            setError(err.response?.data?.message || 'Failed to load project details');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenWorkerDialog = async () => {
        try {
            const allWorkers = await workerService.getAllWorkers();
            // Filter out workers already assigned to this project
            const unassigned = allWorkers.filter(w => w.assignedProjectId !== id && w.assignedProjectId !== project.id);
            // Note: checks both ID strings just in case
            setAvailableWorkers(unassigned);
            setNewWorkerMode(false);
            setWorkerFormData({ firstName: '', lastName: '', role: '', phoneNumber: '', email: '', status: 'AVAILABLE' });
            setSelectedWorkerId('');
            setOpenWorkerDialog(true);
        } catch (err) {
            console.error("Failed to load available workers", err);
            alert("Failed to load workers list");
        }
    };

    const handleAddWorker = async () => {
        try {
            if (newWorkerMode) {
                // Create new worker and assign
                await workerService.createWorker({ ...workerFormData, assignedProjectId: id, status: 'ASSIGNED' });
            } else {
                // Assign existing worker
                if (!selectedWorkerId) return;
                await workerService.assignWorker(selectedWorkerId, id);
            }
            setOpenWorkerDialog(false);
            loadProject(); // Reload to see new worker
        } catch (err) {
            console.error("Failed to assign worker", err);
            alert("Failed to assign worker");
        }
    };

    const handleRemoveWorker = async (workerId) => {
        if (window.confirm("Are you sure you want to remove this worker from the project?")) {
            try {
                await workerService.unassignWorker(workerId);
                loadProject();
            } catch (err) {
                console.error("Failed to remove worker", err);
            }
        }
    };

    if (loading) return <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px"><CircularProgress /></Box>;
    if (error) return <Alert severity="error">{error}</Alert>;
    if (!project) return <Alert severity="warning">Project not found</Alert>;

    return (
        <Box>
            <Button startIcon={<ArrowBack />} onClick={() => navigate('/dashboard/projects')} sx={{ mb: 2 }}>
                Back to Projects
            </Button>

            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Box>
                    <Typography variant="h4" fontFamily="var(--font-display)" fontWeight={700} color="var(--color-text-primary)" gutterBottom>{project.name}</Typography>
                    <Typography variant="subtitle1" color="var(--color-text-secondary)">{project.projectCode}</Typography>
                </Box>
                <Chip label={project.status} color={statusColors[project.status]} />
            </Box>

            <Grid container spacing={3}>
                <Grid item xs={12} md={8}>
                    <Card sx={{ mb: 3, borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', boxShadow: 'none' }}>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>Description</Typography>
                            <Typography variant="body1">{project.description || 'No description provided.'}</Typography>
                        </CardContent>
                    </Card>

                    <Card sx={{ borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', boxShadow: 'none' }}>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>Details</Typography>
                            <Grid container spacing={2}>
                                <Grid item xs={6}>
                                    <Typography variant="subtitle2" color="text.secondary">Client</Typography>
                                    <Typography variant="body1">{project.clientName}</Typography>
                                </Grid>
                                <Grid item xs={6}>
                                    <Typography variant="subtitle2" color="text.secondary">Location</Typography>
                                    <Typography variant="body1">{project.location || 'N/A'}</Typography>
                                </Grid>
                                <Grid item xs={6}>
                                    <Typography variant="subtitle2" color="text.secondary">Start Date</Typography>
                                    <Typography variant="body1">{project.startDate || 'N/A'}</Typography>
                                </Grid>
                                <Grid item xs={6}>
                                    <Typography variant="subtitle2" color="text.secondary">Planned End Date</Typography>
                                    <Typography variant="body1">{project.plannedEndDate || 'N/A'}</Typography>
                                </Grid>
                                <Grid item xs={6}>
                                    <Typography variant="subtitle2" color="text.secondary">Project Manager</Typography>
                                    <Typography variant="body1">{project.projectManagerName || 'Unassigned'}</Typography>
                                </Grid>
                                <Grid item xs={6}>
                                    <Typography variant="subtitle2" color="text.secondary">Manager Role</Typography>
                                    <Typography variant="body1">{project.projectManagerRole || 'N/A'}</Typography>
                                </Grid>
                            </Grid>
                        </CardContent>
                    </Card>

                    <Box mt={4}>
                        <ProfitabilityDashboard projectId={id} />
                    </Box>
                </Grid>

                <Grid item xs={12} md={4}>
                    <Card sx={{ mb: 3, borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', boxShadow: 'none' }}>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>Financials</Typography>
                            <Box mb={2}>
                                <Typography variant="subtitle2" color="text.secondary">Total Budget</Typography>
                                <Typography variant="h5">${project.totalBudget?.toLocaleString()}</Typography>
                            </Box>
                            <Box mb={2}>
                                <Typography variant="subtitle2" color="text.secondary">Actual Cost</Typography>
                                <Typography variant="h5" color={project.actualCost > project.totalBudget ? 'error.main' : 'text.primary'}>
                                    ${project.actualCost?.toLocaleString() || '0'}
                                </Typography>
                            </Box>
                            <Divider sx={{ my: 1 }} />
                            <Box>
                                <Typography variant="subtitle2" color="text.secondary">Progress</Typography>
                                <Box display="flex" alignItems="center" gap={1}>
                                    <CircularProgress variant="determinate" value={project.progressPercentage || 0} size={24} />
                                    <Typography variant="body1">{project.progressPercentage || 0}%</Typography>
                                </Box>
                            </Box>
                        </CardContent>
                    </Card>

                    <Card sx={{ borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', boxShadow: 'none' }}>
                        <CardContent>
                            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                                <Typography variant="h6">Allocated Workers</Typography>
                                <Button startIcon={<PersonAdd />} size="small" onClick={handleOpenWorkerDialog}>
                                    Assign Worker
                                </Button>
                            </Box>

                            {workers.length === 0 ? (
                                <Typography variant="body2" color="text.secondary">No workers assigned to this project.</Typography>
                            ) : (
                                <List dense>
                                    {workers.map((worker) => (
                                        <div key={worker.id}>
                                            <ListItem
                                                secondaryAction={
                                                    <IconButton edge="end" aria-label="delete" onClick={() => handleRemoveWorker(worker.id)}>
                                                        <PersonRemove color="error" />
                                                    </IconButton>
                                                }
                                            >
                                                <ListItemAvatar>
                                                    <Avatar>
                                                        <Work />
                                                    </Avatar>
                                                </ListItemAvatar>
                                                <ListItemText
                                                    primary={worker.firstName + " " + worker.lastName}
                                                    secondary={worker.role}
                                                />
                                            </ListItem>
                                            <Divider variant="inset" component="li" />
                                        </div>
                                    ))}
                                </List>
                            )}
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Add/Assign Worker Dialog */}
            <Dialog open={openWorkerDialog} onClose={() => setOpenWorkerDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Assign Worker to Project</DialogTitle>
                <DialogContent>
                    <Box sx={{ mt: 2 }}>
                        {!newWorkerMode ? (
                            <Box>
                                <FormControl fullWidth sx={{ mb: 2 }}>
                                    <InputLabel>Select Worker</InputLabel>
                                    <Select
                                        value={selectedWorkerId}
                                        label="Select Worker"
                                        onChange={(e) => setSelectedWorkerId(e.target.value)}
                                    >
                                        {availableWorkers.map((w) => (
                                            <MenuItem key={w.id} value={w.id}>
                                                {w.firstName} {w.lastName} ({w.role}) - {w.status}
                                            </MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                                <Button onClick={() => setNewWorkerMode(true)}>Or Create New Worker</Button>
                            </Box>
                        ) : (
                            <Grid container spacing={2}>
                                <Grid item xs={6}>
                                    <TextField label="First Name" fullWidth value={workerFormData.firstName} onChange={(e) => setWorkerFormData({ ...workerFormData, firstName: e.target.value })} />
                                </Grid>
                                <Grid item xs={6}>
                                    <TextField label="Last Name" fullWidth value={workerFormData.lastName} onChange={(e) => setWorkerFormData({ ...workerFormData, lastName: e.target.value })} />
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField label="Role" fullWidth value={workerFormData.role} onChange={(e) => setWorkerFormData({ ...workerFormData, role: e.target.value })} />
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField label="Phone" fullWidth value={workerFormData.phoneNumber} onChange={(e) => setWorkerFormData({ ...workerFormData, phoneNumber: e.target.value })} />
                                </Grid>
                                <Grid item xs={12}>
                                    <Button onClick={() => setNewWorkerMode(false)}>Cancel Creation (Select Existing)</Button>
                                </Grid>
                            </Grid>
                        )}
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenWorkerDialog(false)}>Cancel</Button>
                    <Button variant="contained" onClick={handleAddWorker}>Assign</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
