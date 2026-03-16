import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Box, Typography, Paper, Grid, Chip, Button, Alert, Card, CardContent, CircularProgress,
    List, ListItem, ListItemText, ListItemAvatar, Avatar
} from '@mui/material';
import { ArrowBack, Work } from '@mui/icons-material';
import projectService from '../../../services/projectService';
import workerService from '../../../services/workerService';
import ProfitabilityDashboard from '../../../pages/billing/ProfitabilityDashboard';
import { usePermissions } from '../../../hooks/usePermissions';

const statusColors = { PLANNED: 'info', IN_PROGRESS: 'primary', ON_HOLD: 'warning', COMPLETED: 'success', CANCELLED: 'error' };

/**
 * OwnerProjectDetailsPage - Strategic project overview for ORGANIZATION_OWNER (read-only)
 * Purpose: High-level visibility of project status and workers (NO edit capability)
 */
export default function OwnerProjectDetailsPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { hasPermission } = usePermissions();

    const [project, setProject] = useState(null);
    const [workers, setWorkers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => { loadProject(); }, [id]);

    const loadProject = async () => {
        try {
            setLoading(true);
            const data = await projectService.getProjectById(id);
            setProject(data);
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

    if (loading) return <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px"><CircularProgress /></Box>;
    if (error) return <Alert severity="error">{error}</Alert>;
    if (!project) return <Alert severity="warning">Project not found</Alert>;

    return (
        <Box>
            <Button startIcon={<ArrowBack />} onClick={() => navigate('/app/owner/projects')} sx={{ mb: 2 }}>
                Back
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
                            </Grid>
                        </CardContent>
                    </Card>

                    {hasPermission('BILLING_READ') && (
                        <Box mt={4}>
                            <ProfitabilityDashboard projectId={id} />
                        </Box>
                    )}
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
                        </CardContent>
                    </Card>

                    <Card sx={{ borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', boxShadow: 'none' }}>
                        <CardContent>
                            <Typography variant="h6" mb={2}>Allocated Workers</Typography>
                            <List dense>
                                {workers.length === 0 ? (
                                    <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>No workers assigned</Typography>
                                ) : workers.map((worker) => (
                                    <ListItem key={worker.id}>
                                        <ListItemAvatar><Avatar><Work /></Avatar></ListItemAvatar>
                                        <ListItemText primary={`${worker.firstName} ${worker.lastName}`} secondary={worker.role} />
                                    </ListItem>
                                ))}
                            </List>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
}
