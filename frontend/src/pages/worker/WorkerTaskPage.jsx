import React, { useState, useEffect } from 'react';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Chip,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Slider,
    Grid,
    LinearProgress
} from '@mui/material';
import { Assignment, CheckCircle } from '@mui/icons-material';
import taskService from '../../../services/taskService';

const WorkerTaskPage = () => {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedTask, setSelectedTask] = useState(null);
    const [openDialog, setOpenDialog] = useState(false);
    const [progressData, setProgressData] = useState({
        progressPercentage: 0,
        status: '',
        actualHours: '',
        notes: ''
    });

    useEffect(() => {
        loadTasks();
    }, []);

    const loadTasks = async () => {
        setLoading(true);
        try {
            const data = await taskService.getMyTasks();
            setTasks(data);
        } catch (error) {
            console.error('Error loading tasks:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenProgressDialog = (task) => {
        setSelectedTask(task);
        setProgressData({
            progressPercentage: task.progressPercentage || 0,
            status: task.status,
            actualHours: task.actualHours || '',
            notes: task.notes || ''
        });
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setSelectedTask(null);
    };

    const handleUpdateProgress = async () => {
        try {
            await taskService.updateTaskProgress(selectedTask.id, progressData);
            handleCloseDialog();
            loadTasks();
        } catch (error) {
            console.error('Error updating progress:', error);
            alert('Failed to update task progress');
        }
    };

    const getStatusColor = (status) => {
        const colors = {
            PENDING: 'default',
            IN_PROGRESS: 'info',
            COMPLETED: 'success',
            CANCELLED: 'error',
            ON_HOLD: 'warning'
        };
        return colors[status] || 'default';
    };

    const getPriorityColor = (priority) => {
        const colors = {
            LOW: 'success',
            MEDIUM: 'info',
            HIGH: 'warning',
            URGENT: 'error'
        };
        return colors[priority] || 'default';
    };

    return (
        <Box sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <Assignment sx={{ fontSize: 40, mr: 2, color: 'primary.main' }} />
                <Typography variant="h4">My Tasks</Typography>
            </Box>

            <Grid container spacing={3} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={4}>
                    <Card>
                        <CardContent>
                            <Typography color="text.secondary" gutterBottom>
                                Total Tasks
                            </Typography>
                            <Typography variant="h3">{tasks.length}</Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} sm={4}>
                    <Card>
                        <CardContent>
                            <Typography color="text.secondary" gutterBottom>
                                In Progress
                            </Typography>
                            <Typography variant="h3" color="info.main">
                                {tasks.filter(t => t.status === 'IN_PROGRESS').length}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} sm={4}>
                    <Card>
                        <CardContent>
                            <Typography color="text.secondary" gutterBottom>
                                Completed
                            </Typography>
                            <Typography variant="h3" color="success.main">
                                {tasks.filter(t => t.status === 'COMPLETED').length}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                    <Typography>Loading tasks...</Typography>
                </Box>
            ) : (
                <TableContainer component={Paper}>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Task Name</TableCell>
                                <TableCell>Project</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell>Priority</TableCell>
                                <TableCell>Due Date</TableCell>
                                <TableCell>Progress</TableCell>
                                <TableCell>Action</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {tasks.map((task) => (
                                <TableRow key={task.id}>
                                    <TableCell>
                                        <Typography variant="body1" fontWeight="medium">
                                            {task.taskName}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary">
                                            {task.taskDescription}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>{task.projectName}</TableCell>
                                    <TableCell>
                                        <Chip
                                            label={task.status}
                                            color={getStatusColor(task.status)}
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            label={task.priority}
                                            color={getPriorityColor(task.priority)}
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell>
                                        {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '-'}
                                    </TableCell>
                                    <TableCell>
                                        <Box sx={{ display: 'flex', alignItems: 'center', width: 150 }}>
                                            <LinearProgress
                                                variant="determinate"
                                                value={task.progressPercentage || 0}
                                                sx={{ flexGrow: 1, mr: 1 }}
                                            />
                                            <Typography variant="body2">
                                                {task.progressPercentage || 0}%
                                            </Typography>
                                        </Box>
                                    </TableCell>
                                    <TableCell>
                                        <Button
                                            variant="contained"
                                            size="small"
                                            startIcon={<CheckCircle />}
                                            onClick={() => handleOpenProgressDialog(task)}
                                            disabled={task.status === 'COMPLETED'}
                                        >
                                            Update
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {tasks.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={7} align="center">
                                        <Typography variant="body1" color="text.secondary" sx={{ py: 3 }}>
                                            No tasks assigned yet
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
                <DialogTitle>Update Task Progress</DialogTitle>
                <DialogContent>
                    {selectedTask && (
                        <Box sx={{ mt: 2 }}>
                            <Typography variant="h6" gutterBottom>
                                {selectedTask.taskName}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" gutterBottom>
                                {selectedTask.taskDescription}
                            </Typography>

                            <Box sx={{ mt: 3 }}>
                                <Typography gutterBottom>Progress: {progressData.progressPercentage}%</Typography>
                                <Slider
                                    value={progressData.progressPercentage}
                                    onChange={(e, value) => setProgressData({ ...progressData, progressPercentage: value })}
                                    marks
                                    step={10}
                                    min={0}
                                    max={100}
                                    valueLabelDisplay="auto"
                                />
                            </Box>

                            <TextField
                                fullWidth
                                select
                                label="Status"
                                value={progressData.status}
                                onChange={(e) => setProgressData({ ...progressData, status: e.target.value })}
                                sx={{ mt: 2 }}
                                SelectProps={{ native: true }}
                            >
                                <option value="PENDING">Pending</option>
                                <option value="IN_PROGRESS">In Progress</option>
                                <option value="COMPLETED">Completed</option>
                                <option value="ON_HOLD">On Hold</option>
                            </TextField>

                            <TextField
                                fullWidth
                                type="number"
                                label="Actual Hours Worked"
                                value={progressData.actualHours}
                                onChange={(e) => setProgressData({ ...progressData, actualHours: e.target.value })}
                                sx={{ mt: 2 }}
                            />

                            <TextField
                                fullWidth
                                multiline
                                rows={3}
                                label="Notes (Optional)"
                                value={progressData.notes}
                                onChange={(e) => setProgressData({ ...progressData, notes: e.target.value })}
                                sx={{ mt: 2 }}
                                placeholder="Add any notes or comments about your progress..."
                            />
                        </Box>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog}>Cancel</Button>
                    <Button onClick={handleUpdateProgress} variant="contained">
                        Update Progress
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default WorkerTaskPage;
