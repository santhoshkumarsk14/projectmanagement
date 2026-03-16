import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Typography, Box, Card, CardContent, Grid, LinearProgress, Chip, Alert
} from '@mui/material';
import { LocationOn, Person, CalendarToday, AttachMoney, Group } from '@mui/icons-material';
import projectService from '../../../services/projectService';
import { STATUS_CONFIG } from '../../../config/constants';

/**
 * SupervisorProjectPage - Single project view for SITE_SUPERVISOR
 * Features: View assigned project details, daily operations focus
 * Permissions: Read-only view of their single assigned project
 */
export default function SupervisorProjectPage() {
    const navigate = useNavigate();
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadAssignedProject();
    }, []);

    const loadAssignedProject = async () => {
        try {
            setLoading(true);
            // Supervisor typically assigned to one project - get first active project
            const data = await projectService.getAllProjects(0, 1, 'createdAt', 'DESC', 'IN_PROGRESS');
            if (data.content && data.content.length > 0) {
                setProject(data.content[0]);
            } else {
                setError('No active project assigned');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load project');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <Box sx={{ p: 3 }}>
                <Typography>Loading assigned project...</Typography>
            </Box>
        );
    }

    if (error || !project) {
        return (
            <Box sx={{ p: 3 }}>
                <Alert severity="warning">{error || 'No project assigned'}</Alert>
            </Box>
        );
    }

    const status = STATUS_CONFIG.PROJECT[project.status] || STATUS_CONFIG.PROJECT.PLANNED;

    return (
        <Box sx={{ width: '100%' }}>
            <Box mb={3}>
                <Typography variant="h4" fontFamily="var(--font-display)" fontWeight={700} color="var(--color-text-primary)">
                    My Assigned Project
                </Typography>
                <Typography variant="body2" color="var(--color-text-secondary)">
                    Daily site operations and worker management
                </Typography>
            </Box>

            <Card sx={{ mb: 3, borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', p: 3 }}>
                <Box display="flex" justifyContent="space-between" alignItems="start" mb={2}>
                    <Box>
                        <Typography variant="h5" fontWeight={700} gutterBottom>
                            {project.name}
                        </Typography>
                        <Box display="flex" alignItems="center" gap={0.5} mb={1}>
                            <LocationOn sx={{ fontSize: 16, color: 'text.secondary' }} />
                            <Typography variant="body2" color="text.secondary">{project.location}</Typography>
                        </Box>
                    </Box>
                    <Chip
                        label={status.label}
                        sx={{ bgcolor: status.bg, color: status.color, fontWeight: 700 }}
                    />
                </Box>

                <Box sx={{ mt: 3 }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        Project Progress
                    </Typography>
                    <Box display="flex" alignItems="center" gap={2} mt={1}>
                        <LinearProgress
                            variant="determinate"
                            value={project.progressPercentage || 0}
                            sx={{ flex: 1, height: 8, borderRadius: 4 }}
                        />
                        <Typography variant="h6" fontWeight={700}>
                            {project.progressPercentage || 0}%
                        </Typography>
                    </Box>
                </Box>
            </Card>

            <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={3}>
                    <Card sx={{ borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                        <CardContent>
                            <Box display="flex" alignItems="center" gap={1} mb={1}>
                                <Person sx={{ fontSize: 20, color: 'primary.main' }} />
                                <Typography variant="overline" color="text.secondary">
                                    Project Manager
                                </Typography>
                            </Box>
                            <Typography variant="h6" fontWeight={600}>
                                {project.managerName || 'Not Assigned'}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                    <Card sx={{ borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                        <CardContent>
                            <Box display="flex" alignItems="center" gap={1} mb={1}>
                                <Group sx={{ fontSize: 20, color: 'info.main' }} />
                                <Typography variant="overline" color="text.secondary">
                                    Headcount
                                </Typography>
                            </Box>
                            <Typography variant="h6" fontWeight={600}>
                                {project.headcountRequired || 0} Workers
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                    <Card sx={{ borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                        <CardContent>
                            <Box display="flex" alignItems="center" gap={1} mb={1}>
                                <CalendarToday sx={{ fontSize: 20, color: 'warning.main' }} />
                                <Typography variant="overline" color="text.secondary">
                                    Timeline
                                </Typography>
                            </Box>
                            <Typography variant="body2" fontWeight={600}>
                                {new Date(project.startDate).toLocaleDateString()} - {new Date(project.plannedEndDate).toLocaleDateString()}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                    <Card sx={{ borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                        <CardContent>
                            <Box display="flex" alignItems="center" gap={1} mb={1}>
                                <AttachMoney sx={{ fontSize: 20, color: 'success.main' }} />
                                <Typography variant="overline" color="text.secondary">
                                    Budget
                                </Typography>
                            </Box>
                            <Typography variant="h6" fontWeight={600}>
                                ${(project.totalBudget || 0).toLocaleString()}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {project.notes && (
                <Card sx={{ mt: 3, borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', p: 2 }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        Project Notes
                    </Typography>
                    <Typography variant="body2">{project.notes}</Typography>
                </Card>
            )}
        </Box>
    );
}
