import React, { useState, useEffect } from 'react';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    MenuItem,
    Grid,
    Chip
} from '@mui/material';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    Description as DescriptionIcon
} from '@mui/icons-material';
import dailyLogService from '../../../services/dailyLogService';
import projectService from '../../../services/projectService';

const SupervisorDailyLogsPage = () => {
    const [dailyLogs, setDailyLogs] = useState([]);
    const [projects, setProjects] = useState([]);
    const [selectedProject, setSelectedProject] = useState('');
    const [loading, setLoading] = useState(false);
    const [openDialog, setOpenDialog] = useState(false);
    const [editingLog, setEditingLog] = useState(null);
    const [logForm, setLogForm] = useState({
        projectId: '',
        logDate: new Date().toISOString().split('T')[0],
        weatherCondition: '',
        workDescription: '',
        materialsUsed: '',
        equipmentUsed: '',
        workersPresent: '',
        issuesEncountered: '',
        safetyIncidents: '',
        notes: '',
        status: 'DRAFT'
    });

    useEffect(() => {
        loadProjects();
        loadDailyLogs();
    }, []);

    const loadProjects = async () => {
        try {
            const response = await projectService.getManagerProjects();
            setProjects(response.content || response);
        } catch (error) {
            console.error('Error loading projects:', error);
        }
    };

    const loadDailyLogs = async () => {
        setLoading(true);
        try {
            if (selectedProject) {
                const data = await dailyLogService.getDailyLogsByProject(selectedProject);
                setDailyLogs(data);
            } else {
                const data = await dailyLogService.getMyDailyLogs();
                setDailyLogs(data);
            }
        } catch (error) {
            console.error('Error loading daily logs:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDailyLogs();
    }, [selectedProject]);

    const handleOpenDialog = (log = null) => {
        if (log) {
            setEditingLog(log);
            setLogForm({
                projectId: log.projectId,
                logDate: log.logDate,
                weatherCondition: log.weatherCondition || '',
                workDescription: log.workDescription || '',
                materialsUsed: log.materialsUsed || '',
                equipmentUsed: log.equipmentUsed || '',
                workersPresent: log.workersPresent || '',
                issuesEncountered: log.issuesEncountered || '',
                safetyIncidents: log.safetyIncidents || '',
                notes: log.notes || '',
                status: log.status
            });
        } else {
            setEditingLog(null);
            setLogForm({
                projectId: selectedProject || '',
                logDate: new Date().toISOString().split('T')[0],
                weatherCondition: '',
                workDescription: '',
                materialsUsed: '',
                equipmentUsed: '',
                workersPresent: '',
                issuesEncountered: '',
                safetyIncidents: '',
                notes: '',
                status: 'DRAFT'
            });
        }
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setEditingLog(null);
    };

    const handleSaveLog = async () => {
        try {
            if (editingLog) {
                await dailyLogService.updateDailyLog(editingLog.id, logForm);
            } else {
                await dailyLogService.createDailyLog(logForm);
            }
            handleCloseDialog();
            loadDailyLogs();
        } catch (error) {
            console.error('Error saving daily log:', error);
            alert('Failed to save daily log');
        }
    };

    const handleDeleteLog = async (logId) => {
        if (window.confirm('Are you sure you want to delete this daily log?')) {
            try {
                await dailyLogService.deleteDailyLog(logId);
                loadDailyLogs();
            } catch (error) {
                console.error('Error deleting daily log:', error);
                alert('Failed to delete daily log');
            }
        }
    };

    const getStatusColor = (status) => {
        const colors = {
            DRAFT: 'default',
            SUBMITTED: 'info',
            APPROVED: 'success'
        };
        return colors[status] || 'default';
    };

    return (
        <Box sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <DescriptionIcon sx={{ fontSize: 40, mr: 2, color: 'primary.main' }} />
                    <Typography variant="h4">Daily Site Logs</Typography>
                </Box>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => handleOpenDialog()}
                >
                    Create Daily Log
                </Button>
            </Box>

            <Card sx={{ mb: 3 }}>
                <CardContent>
                    <TextField
                        fullWidth
                        select
                        label="Filter by Project"
                        value={selectedProject}
                        onChange={(e) => setSelectedProject(e.target.value)}
                    >
                        <MenuItem value="">All Projects</MenuItem>
                        {projects.map((project) => (
                            <MenuItem key={project.id} value={project.id}>
                                {project.projectName}
                            </MenuItem>
                        ))}
                    </TextField>
                </CardContent>
            </Card>

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Date</TableCell>
                            <TableCell>Project</TableCell>
                            <TableCell>Weather</TableCell>
                            <TableCell>Workers Present</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {dailyLogs.map((log) => (
                            <TableRow key={log.id}>
                                <TableCell>{new Date(log.logDate).toLocaleDateString()}</TableCell>
                                <TableCell>{log.projectName}</TableCell>
                                <TableCell>{log.weatherCondition || '-'}</TableCell>
                                <TableCell>{log.workersPresent || '-'}</TableCell>
                                <TableCell>
                                    <Chip
                                        label={log.status}
                                        color={getStatusColor(log.status)}
                                        size="small"
                                    />
                                </TableCell>
                                <TableCell>
                                    <IconButton
                                        size="small"
                                        onClick={() => handleOpenDialog(log)}
                                    >
                                        <EditIcon />
                                    </IconButton>
                                    <IconButton
                                        size="small"
                                        color="error"
                                        onClick={() => handleDeleteLog(log.id)}
                                    >
                                        <DeleteIcon />
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
                <DialogTitle>{editingLog ? 'Edit Daily Log' : 'Create Daily Log'}</DialogTitle>
                <DialogContent>
                    <Grid container spacing={2} sx={{ mt: 1 }}>
                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                select
                                label="Project"
                                value={logForm.projectId}
                                onChange={(e) => setLogForm({ ...logForm, projectId: e.target.value })}
                                required
                            >
                                {projects.map((project) => (
                                    <MenuItem key={project.id} value={project.id}>
                                        {project.projectName}
                                    </MenuItem>
                                ))}
                            </TextField>
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                type="date"
                                label="Log Date"
                                value={logForm.logDate}
                                onChange={(e) => setLogForm({ ...logForm, logDate: e.target.value })}
                                InputLabelProps={{ shrink: true }}
                                required
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                label="Weather Condition"
                                value={logForm.weatherCondition}
                                onChange={(e) => setLogForm({ ...logForm, weatherCondition: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                type="number"
                                label="Workers Present"
                                value={logForm.workersPresent}
                                onChange={(e) => setLogForm({ ...logForm, workersPresent: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                multiline
                                rows={3}
                                label="Work Description"
                                value={logForm.workDescription}
                                onChange={(e) => setLogForm({ ...logForm, workDescription: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                multiline
                                rows={2}
                                label="Materials Used"
                                value={logForm.materialsUsed}
                                onChange={(e) => setLogForm({ ...logForm, materialsUsed: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                multiline
                                rows={2}
                                label="Equipment Used"
                                value={logForm.equipmentUsed}
                                onChange={(e) => setLogForm({ ...logForm, equipmentUsed: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                multiline
                                rows={2}
                                label="Issues Encountered"
                                value={logForm.issuesEncountered}
                                onChange={(e) => setLogForm({ ...logForm, issuesEncountered: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                multiline
                                rows={2}
                                label="Safety Incidents"
                                value={logForm.safetyIncidents}
                                onChange={(e) => setLogForm({ ...logForm, safetyIncidents: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                multiline
                                rows={2}
                                label="Notes"
                                value={logForm.notes}
                                onChange={(e) => setLogForm({ ...logForm, notes: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                select
                                label="Status"
                                value={logForm.status}
                                onChange={(e) => setLogForm({ ...logForm, status: e.target.value })}
                            >
                                <MenuItem value="DRAFT">Draft</MenuItem>
                                <MenuItem value="SUBMITTED">Submitted</MenuItem>
                            </TextField>
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog}>Cancel</Button>
                    <Button onClick={handleSaveLog} variant="contained">
                        {editingLog ? 'Update' : 'Create'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default SupervisorDailyLogsPage;
