import {
    Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography,
    Box, Grid, Avatar, Chip, LinearProgress, List, ListItem, ListItemAvatar,
    ListItemText, Divider, IconButton
} from '@mui/material';
import {
    Close, CalendarToday, AttachMoney, People, Engineering,
    AccessTime, CheckCircle, Warning, Schedule
} from '@mui/icons-material';
import { useState, useEffect } from 'react';
import employeeService from '../../../services/employeeService';
import siteService from '../../../services/siteService';

const StatusChip = ({ status }) => {
    const config = {
        IN_PROGRESS: { label: 'Active', color: 'primary', bgcolor: '#EFF6FF' },
        COMPLETED: { label: 'Completed', color: 'success', bgcolor: '#ECFDF5' },
        ON_HOLD: { label: 'On Hold', color: 'warning', bgcolor: '#FFFBEB' },
        PLANNING: { label: 'Planning', color: 'info', bgcolor: '#EEF2FF' },
    };
    const c = config[status] || config.IN_PROGRESS;
    return (
        <Chip
            label={c.label}
            size="small"
            sx={{ bgcolor: c.bgcolor, color: `${c.color}.main`, fontWeight: 600 }}
        />
    );
};

export default function ProjectDetailsModal({ open, onClose, project }) {
    if (!project) return null;

    if (!project) return null;

    const [team, setTeam] = useState([]);
    const [totalHours, setTotalHours] = useState(0);
    const [efficiency, setEfficiency] = useState(100);

    useEffect(() => {
        if (project) {
            loadProjectDetails();
        }
    }, [project]);

    const loadProjectDetails = async () => {
        try {
            // Fetch Team
            const allEmployees = await employeeService.getAllEmployees(0, 100); // Fetch enough to filter
            const projectTeam = (allEmployees.content || allEmployees).filter(e =>
                e.projectName === project.name || e.project === project.name
            );

            // Add Manager if not in list
            if (project.managerName && !projectTeam.find(e => e.name === project.managerName)) {
                projectTeam.unshift({ name: project.managerName, role: 'Project Manager' });
            }
            setTeam(projectTeam);

            // Fetch Logs for Hours (Estimate: 8h per worker per log)
            // Note: siteService might not have getLogsByProject, so we might need to filter client side or add endpoint
            // For now, we'll try to get all logs and filter
            try {
                const logs = await siteService.getAllDailyLogs();
                const projectLogs = (logs.content || logs).filter(l => l.projectName === project.name || l.project === project.name);
                const computedHours = projectLogs.reduce((acc, log) => acc + ((log.workersCount || 0) * 8), 0);
                setTotalHours(computedHours);
            } catch (e) {
                console.warn("Could not fetch logs for hours", e);
                setTotalHours(0);
            }

        } catch (error) {
            console.error("Failed to load project details", error);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
                <Box>
                    <Typography variant="h6" fontWeight={700}>{project.name}</Typography>
                    <Typography variant="caption" color="text.secondary">{project.projectCode} • Started {project.startDate ? new Date(project.startDate).getFullYear() : new Date().getFullYear()}</Typography>
                </Box>
                <IconButton onClick={onClose} size="small"><Close /></IconButton>
            </DialogTitle>

            <DialogContent dividers>
                {/* Header Stats */}
                <Grid container spacing={2} sx={{ mb: 3 }}>
                    <Grid item xs={12} md={8}>
                        <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                            <StatusChip status={project.status} />
                            {project.delayed && (
                                <Chip icon={<Warning sx={{ fontSize: 16 }} />} label={`Delayed: ${project.complianceNotes || 'Schedule slippage'}`} color="error" size="small" variant="outlined" />
                            )}
                        </Box>
                        <Box sx={{ mb: 2 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                <Typography variant="body2" fontWeight={600}>Completion Progress</Typography>
                                <Typography variant="body2" fontWeight={700} color="primary">{project.progressPercentage}%</Typography>
                            </Box>
                            <LinearProgress variant="determinate" value={project.progressPercentage} sx={{ height: 8, borderRadius: 4 }} />
                        </Box>
                        <Grid container spacing={2}>
                            <Grid item xs={4}>
                                <Box sx={{ p: 1.5, bgcolor: '#F8FAFC', borderRadius: 1 }}>
                                    <Typography variant="caption" color="text.secondary">Total Budget</Typography>
                                    <Typography variant="body1" fontWeight={700}>${((project.totalBudget || 0) / 1000000).toFixed(2)}M</Typography>
                                </Box>
                            </Grid>
                            <Grid item xs={4}>
                                <Box sx={{ p: 1.5, bgcolor: '#F8FAFC', borderRadius: 1 }}>
                                    <Typography variant="caption" color="text.secondary">Spent</Typography>
                                    <Typography variant="body1" fontWeight={700} color={project.actualCost > project.totalBudget ? 'error.main' : 'text.primary'}>
                                        ${((project.actualCost || 0) / 1000000).toFixed(2)}M
                                    </Typography>
                                </Box>
                            </Grid>
                            <Grid item xs={4}>
                                <Box sx={{ p: 1.5, bgcolor: '#F8FAFC', borderRadius: 1 }}>
                                    <Typography variant="caption" color="text.secondary">Deadline</Typography>
                                    <Typography variant="body1" fontWeight={700}>{project.plannedEndDate ? new Date(project.plannedEndDate).toLocaleDateString() : 'TBD'}</Typography>
                                </Box>
                            </Grid>
                        </Grid>
                    </Grid>

                    <Grid item xs={12} md={4}>
                        <Box sx={{ p: 2, border: '1px solid #E2E8F0', borderRadius: 2 }}>
                            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                                <AccessTime fontSize="small" color="action" /> Work Log
                            </Typography>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                <Typography variant="body2">Total Hours</Typography>
                                <Typography variant="body2" fontWeight={600}>{totalHours} hrs</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                <Typography variant="body2">Efficiency</Typography>
                                <Typography variant="body2" fontWeight={600} color="success.main">{efficiency}%</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant="body2">Daily Avg</Typography>
                                <Typography variant="body2" fontWeight={600}>42 hrs</Typography>
                            </Box>
                        </Box>
                    </Grid>
                </Grid>

                {/* Team Section */}
                <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                    <People fontSize="small" color="action" /> Assigned Team
                </Typography>
                <List dense sx={{ bgcolor: '#F8FAFC', borderRadius: 2 }}>
                    {team.map((member, i) => (
                        <div key={i}>
                            <ListItem>
                                <ListItemAvatar>
                                    <Avatar sx={{ width: 32, height: 32, fontSize: '0.8rem', bgcolor: i === 0 ? 'primary.main' : 'grey.400' }}>
                                        {member.name.charAt(0)}
                                    </Avatar>
                                </ListItemAvatar>
                                <ListItemText
                                    primary={<Typography variant="body2" fontWeight={600}>{member.name}</Typography>}
                                    secondary={member.role}
                                />
                                {i === 0 && <Chip label="Manager" size="small" color="primary" variant="outlined" sx={{ height: 20, fontSize: '0.65rem' }} />}
                            </ListItem>
                            {i < team.length - 1 && <Divider component="li" variant="inset" />}
                        </div>
                    ))}
                </List>
            </DialogContent>

            <DialogActions sx={{ px: 3, py: 2 }}>
                <Button onClick={onClose}>Close</Button>
                <Button variant="contained" onClick={onClose}>View Full Report</Button>
            </DialogActions>
        </Dialog>
    );
}
