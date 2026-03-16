import { useState, useEffect } from 'react';
import {
    Box, Typography, Card, Button, TextField, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow, Chip, Stack,
    CircularProgress, Dialog, DialogTitle, DialogContent, DialogActions,
    Select, MenuItem, FormControl, InputLabel, Snackbar, Alert, LinearProgress
} from '@mui/material';
import { Assignment, Add, Edit } from '@mui/icons-material';
import api from '../../../services/api';
import projectService from '../../../services/projectService';

const STATUS_COLORS = {
    PENDING: 'default', IN_PROGRESS: 'info', COMPLETED: 'success',
    BLOCKED: 'error', ON_HOLD: 'warning'
};
const PRIORITY_COLORS = {
    LOW: 'default', MEDIUM: 'info', HIGH: 'warning', CRITICAL: 'error'
};

export default function ManagerTaskPage() {
    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
    const [form, setForm] = useState({
        projectId: '', title: '', description: '', priority: 'MEDIUM',
        dueDate: '', assignedTeam: '', notes: ''
    });

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const [taskRes, projRes] = await Promise.all([
                api.get('/site-tasks'),
                projectService.getAllProjects()
            ]);
            setTasks(taskRes.data?.content || taskRes.data || []);
            setProjects(Array.isArray(projRes) ? projRes : (projRes?.content || []));
        } catch (err) {
            console.error('Failed to load tasks', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async () => {
        try {
            if (editingTask) {
                await api.put(`/site-tasks/${editingTask.id}`, form);
                setSnackbar({ open: true, message: 'Task updated', severity: 'success' });
            } else {
                await api.post('/site-tasks', form);
                setSnackbar({ open: true, message: 'Task created', severity: 'success' });
            }
            closeDialog();
            loadData();
        } catch (err) {
            setSnackbar({ open: true, message: err.response?.data?.message || 'Failed', severity: 'error' });
        }
    };

    const openEdit = (task) => {
        setEditingTask(task);
        setForm({
            projectId: task.project?.id || task.projectId || '',
            title: task.title || '', description: task.description || '',
            priority: task.priority || 'MEDIUM', dueDate: task.dueDate || '',
            assignedTeam: task.assignedTeam || '', notes: task.notes || ''
        });
        setDialogOpen(true);
    };

    const closeDialog = () => {
        setDialogOpen(false);
        setEditingTask(null);
        setForm({ projectId: '', title: '', description: '', priority: 'MEDIUM', dueDate: '', assignedTeam: '', notes: '' });
    };

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>;

    return (
        <Box sx={{ height: 'calc(100vh - 64px)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <Box sx={{ p: 2, px: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ p: 1, bgcolor: 'primary.main', borderRadius: 'var(--radius-sm)' }}>
                        <Assignment sx={{ color: '#fff', fontSize: 20 }} />
                    </Box>
                    <Box>
                        <Typography variant="overline" sx={{ fontWeight: 900, lineHeight: 1, display: 'block' }}>OPERATIONS</Typography>
                        <Typography variant="h6" fontWeight={900} sx={{ lineHeight: 1 }}>Task Assignment</Typography>
                    </Box>
                </Box>
                <Button variant="contained" startIcon={<Add />} onClick={() => setDialogOpen(true)} sx={{ fontWeight: 800 }}>
                    Create Task
                </Button>
            </Box>

            <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
                <TableContainer component={Card} variant="outlined">
                    <Table size="small" stickyHeader>
                        <TableHead>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>TASK</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>PROJECT</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>TEAM</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>PRIORITY</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>PROGRESS</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>STATUS</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>DUE DATE</TableCell>
                                <TableCell align="right" sx={{ fontWeight: 900, fontSize: '0.65rem' }}>ACTIONS</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {tasks.length === 0 ? (
                                <TableRow><TableCell colSpan={8} sx={{ textAlign: 'center', py: 4 }}>No tasks created yet</TableCell></TableRow>
                            ) : tasks.map(t => (
                                <TableRow key={t.id} hover>
                                    <TableCell>
                                        <Typography variant="body2" fontWeight={800}>{t.title}</Typography>
                                        {t.description && <Typography variant="caption" color="text.secondary" sx={{ display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{t.description}</Typography>}
                                    </TableCell>
                                    <TableCell><Typography variant="caption" fontWeight={700}>{t.project?.name || 'Unknown'}</Typography></TableCell>
                                    <TableCell><Typography variant="caption">{t.assignedTeam || '—'}</Typography></TableCell>
                                    <TableCell><Chip label={t.priority || 'MEDIUM'} size="small" color={PRIORITY_COLORS[t.priority] || 'default'} sx={{ fontWeight: 800, fontSize: '0.6rem', height: 18 }} /></TableCell>
                                    <TableCell sx={{ minWidth: 100 }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <LinearProgress variant="determinate" value={t.progressPercentage || 0} sx={{ flex: 1, height: 6, borderRadius: 3 }} />
                                            <Typography variant="caption" fontWeight={800}>{t.progressPercentage || 0}%</Typography>
                                        </Box>
                                    </TableCell>
                                    <TableCell><Chip label={t.status?.replace(/_/g, ' ') || 'PENDING'} size="small" color={STATUS_COLORS[t.status] || 'default'} sx={{ fontWeight: 800, fontSize: '0.6rem', height: 18 }} /></TableCell>
                                    <TableCell><Typography variant="caption">{t.dueDate || '—'}</Typography></TableCell>
                                    <TableCell align="right">
                                        <Button size="small" startIcon={<Edit />} onClick={() => openEdit(t)} sx={{ fontWeight: 800, fontSize: '0.6rem', height: 26 }}>Edit</Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Box>

            <Dialog open={dialogOpen} onClose={closeDialog} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ fontWeight: 900 }}>{editingTask ? 'Edit Task' : 'Create New Task'}</DialogTitle>
                <DialogContent>
                    <Stack spacing={2} sx={{ mt: 1 }}>
                        <FormControl fullWidth size="small">
                            <InputLabel>Project</InputLabel>
                            <Select value={form.projectId} label="Project" onChange={(e) => setForm({ ...form, projectId: e.target.value })}>
                                {projects.map(p => <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>)}
                            </Select>
                        </FormControl>
                        <TextField label="Task Title" fullWidth size="small" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                        <TextField label="Description" multiline rows={2} fullWidth size="small" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                        <Stack direction="row" spacing={2}>
                            <FormControl fullWidth size="small">
                                <InputLabel>Priority</InputLabel>
                                <Select value={form.priority} label="Priority" onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                                    {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map(p => <MenuItem key={p} value={p}>{p}</MenuItem>)}
                                </Select>
                            </FormControl>
                            <TextField label="Due Date" type="date" fullWidth size="small" InputLabelProps={{ shrink: true }} value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
                        </Stack>
                        <TextField label="Assigned Team" fullWidth size="small" placeholder="e.g. Team A" value={form.assignedTeam} onChange={(e) => setForm({ ...form, assignedTeam: e.target.value })} />
                        <TextField label="Notes" multiline rows={2} fullWidth size="small" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                    </Stack>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={closeDialog}>Cancel</Button>
                    <Button variant="contained" onClick={handleSubmit} disabled={!form.projectId || !form.title} sx={{ fontWeight: 800 }}>
                        {editingTask ? 'Update Task' : 'Create Task'}
                    </Button>
                </DialogActions>
            </Dialog>

            <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
                <Alert severity={snackbar.severity} variant="filled">{snackbar.message}</Alert>
            </Snackbar>
        </Box>
    );
}
