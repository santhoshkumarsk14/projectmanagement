import { useState, useEffect } from 'react';
import {
    Box, Typography, Card, Button, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow, Chip, Stack,
    CircularProgress, Dialog, DialogTitle, DialogContent, DialogActions,
    TextField, Select, MenuItem, FormControl, InputLabel, Snackbar, Alert, LinearProgress
} from '@mui/material';
import { Task, CheckCircle, PlayArrow } from '@mui/icons-material';
import api from '../../../services/api';

const STATUS_COLORS = {
    PENDING: 'default', IN_PROGRESS: 'info', COMPLETED: 'success',
    BLOCKED: 'error', ON_HOLD: 'warning'
};

export default function SupervisorTaskPage() {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedTask, setSelectedTask] = useState(null);
    const [updateDialog, setUpdateDialog] = useState(false);
    const [updateForm, setUpdateForm] = useState({ status: '', progressPercentage: 0, completionNotes: '' });
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const res = await api.get('/site-tasks');
            setTasks(res.data?.content || res.data || []);
        } catch (err) {
            console.error('Failed to load tasks', err);
        } finally {
            setLoading(false);
        }
    };

    const openUpdate = (task) => {
        setSelectedTask(task);
        setUpdateForm({
            status: task.status || 'PENDING',
            progressPercentage: task.progressPercentage || 0,
            completionNotes: task.completionNotes || ''
        });
        setUpdateDialog(true);
    };

    const handleUpdate = async () => {
        try {
            await api.put(`/site-tasks/${selectedTask.id}`, {
                ...selectedTask, ...updateForm,
                projectId: selectedTask.project?.id || selectedTask.projectId
            });
            setSnackbar({ open: true, message: 'Task updated', severity: 'success' });
            setUpdateDialog(false);
            loadData();
        } catch (err) {
            setSnackbar({ open: true, message: 'Update failed', severity: 'error' });
        }
    };

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>;

    return (
        <Box sx={{ height: 'calc(100vh - 64px)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <Box sx={{ p: 2, px: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ p: 1, bgcolor: 'warning.main', borderRadius: 'var(--radius-sm)' }}>
                        <Task sx={{ color: '#fff', fontSize: 20 }} />
                    </Box>
                    <Box>
                        <Typography variant="overline" sx={{ fontWeight: 900, lineHeight: 1, display: 'block' }}>SITE OPS</Typography>
                        <Typography variant="h6" fontWeight={900} sx={{ lineHeight: 1 }}>Daily Tasks</Typography>
                    </Box>
                </Box>
                <Chip label={`${tasks.filter(t => t.status === 'IN_PROGRESS').length} active`} color="info" sx={{ fontWeight: 800 }} />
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
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>DUE</TableCell>
                                <TableCell align="right" sx={{ fontWeight: 900, fontSize: '0.65rem' }}>ACTION</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {tasks.length === 0 ? (
                                <TableRow><TableCell colSpan={8} sx={{ textAlign: 'center', py: 4 }}>No tasks assigned</TableCell></TableRow>
                            ) : tasks.map(t => (
                                <TableRow key={t.id} hover sx={{ bgcolor: t.status === 'COMPLETED' ? 'action.hover' : 'inherit' }}>
                                    <TableCell>
                                        <Typography variant="body2" fontWeight={800}>{t.title}</Typography>
                                        {t.description && <Typography variant="caption" color="text.secondary" sx={{ display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{t.description}</Typography>}
                                    </TableCell>
                                    <TableCell><Typography variant="caption" fontWeight={700}>{t.project?.name || '—'}</Typography></TableCell>
                                    <TableCell><Typography variant="caption">{t.assignedTeam || '—'}</Typography></TableCell>
                                    <TableCell><Chip label={t.priority || 'MEDIUM'} size="small" color={t.priority === 'CRITICAL' ? 'error' : t.priority === 'HIGH' ? 'warning' : 'default'} sx={{ fontWeight: 800, fontSize: '0.6rem', height: 18 }} /></TableCell>
                                    <TableCell sx={{ minWidth: 100 }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <LinearProgress variant="determinate" value={t.progressPercentage || 0} color={t.progressPercentage >= 100 ? 'success' : 'primary'} sx={{ flex: 1, height: 6, borderRadius: 3 }} />
                                            <Typography variant="caption" fontWeight={800}>{t.progressPercentage || 0}%</Typography>
                                        </Box>
                                    </TableCell>
                                    <TableCell><Chip label={t.status?.replace(/_/g, ' ') || 'PENDING'} size="small" color={STATUS_COLORS[t.status] || 'default'} sx={{ fontWeight: 800, fontSize: '0.6rem', height: 18 }} /></TableCell>
                                    <TableCell><Typography variant="caption">{t.dueDate || '—'}</Typography></TableCell>
                                    <TableCell align="right">
                                        {t.status !== 'COMPLETED' ? (
                                            <Button size="small" variant="contained" startIcon={<PlayArrow />} onClick={() => openUpdate(t)} sx={{ fontWeight: 800, fontSize: '0.6rem', height: 26 }}>Update</Button>
                                        ) : (
                                            <CheckCircle color="success" sx={{ fontSize: 18 }} />
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Box>

            <Dialog open={updateDialog} onClose={() => setUpdateDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ fontWeight: 900 }}>Update Task Progress</DialogTitle>
                <DialogContent>
                    {selectedTask && (
                        <Box sx={{ mb: 2, p: 2, bgcolor: 'var(--color-bg)', borderRadius: 1 }}>
                            <Typography variant="body2" fontWeight={800}>{selectedTask.title}</Typography>
                            <Typography variant="caption" color="text.secondary">Project: {selectedTask.project?.name || '—'}</Typography>
                        </Box>
                    )}
                    <Stack spacing={2} sx={{ mt: 1 }}>
                        <FormControl fullWidth size="small">
                            <InputLabel>Status</InputLabel>
                            <Select value={updateForm.status} label="Status" onChange={(e) => setUpdateForm({ ...updateForm, status: e.target.value })}>
                                {['PENDING', 'IN_PROGRESS', 'COMPLETED', 'BLOCKED', 'ON_HOLD'].map(s => <MenuItem key={s} value={s}>{s.replace(/_/g, ' ')}</MenuItem>)}
                            </Select>
                        </FormControl>
                        <Box>
                            <Typography variant="caption" fontWeight={800}>Progress: {updateForm.progressPercentage}%</Typography>
                            <input type="range" min="0" max="100" step="5" value={updateForm.progressPercentage}
                                onChange={(e) => setUpdateForm({ ...updateForm, progressPercentage: parseInt(e.target.value) })}
                                style={{ width: '100%' }} />
                        </Box>
                        <TextField label="Completion Notes" multiline rows={2} fullWidth size="small"
                            value={updateForm.completionNotes} onChange={(e) => setUpdateForm({ ...updateForm, completionNotes: e.target.value })} />
                    </Stack>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setUpdateDialog(false)}>Cancel</Button>
                    <Button variant="contained" onClick={handleUpdate} sx={{ fontWeight: 800 }}>Save Progress</Button>
                </DialogActions>
            </Dialog>

            <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
                <Alert severity={snackbar.severity} variant="filled">{snackbar.message}</Alert>
            </Snackbar>
        </Box>
    );
}
