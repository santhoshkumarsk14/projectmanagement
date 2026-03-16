import { useState, useEffect } from 'react';
import {
    Box, Typography, Card, Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow, Chip, CircularProgress, LinearProgress
} from '@mui/material';
import { Task, CheckCircle } from '@mui/icons-material';
import api from '../../../services/api';

const STATUS_COLORS = {
    PENDING: 'default', IN_PROGRESS: 'info', COMPLETED: 'success',
    BLOCKED: 'error', ON_HOLD: 'warning'
};

export default function WorkerTaskPage() {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const res = await api.get('/site-tasks/my-tasks');
            setTasks(res.data?.content || res.data || []);
        } catch (err) {
            // Fallback to all tasks if my-tasks endpoint not available
            try {
                const fallback = await api.get('/site-tasks');
                setTasks(fallback.data?.content || fallback.data || []);
            } catch { setTasks([]); }
        } finally {
            setLoading(false);
        }
    };

    const completedCount = tasks.filter(t => t.status === 'COMPLETED').length;
    const totalCount = tasks.length;

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>;

    return (
        <Box sx={{ height: 'calc(100vh - 64px)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <Box sx={{ p: 2, px: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ p: 1, bgcolor: 'info.main', borderRadius: 'var(--radius-sm)' }}>
                        <Task sx={{ color: '#fff', fontSize: 20 }} />
                    </Box>
                    <Box>
                        <Typography variant="overline" sx={{ fontWeight: 900, lineHeight: 1, display: 'block' }}>SELF SERVICE</Typography>
                        <Typography variant="h6" fontWeight={900} sx={{ lineHeight: 1 }}>My Tasks</Typography>
                    </Box>
                </Box>
                <Chip label={`${completedCount}/${totalCount} done`} color={completedCount === totalCount && totalCount > 0 ? 'success' : 'info'} sx={{ fontWeight: 800 }} />
            </Box>

            <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
                <TableContainer component={Card} variant="outlined">
                    <Table size="small" stickyHeader>
                        <TableHead>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>TASK</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>PROJECT</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>PRIORITY</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>PROGRESS</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>STATUS</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>DUE DATE</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {tasks.length === 0 ? (
                                <TableRow><TableCell colSpan={6} sx={{ textAlign: 'center', py: 4 }}>
                                    <CheckCircle sx={{ fontSize: 32, color: 'text.disabled', mb: 1 }} />
                                    <Typography color="text.secondary">No tasks assigned to you</Typography>
                                </TableCell></TableRow>
                            ) : tasks.map(t => (
                                <TableRow key={t.id} hover sx={{ bgcolor: t.status === 'COMPLETED' ? 'action.hover' : 'inherit' }}>
                                    <TableCell>
                                        <Typography variant="body2" fontWeight={800}>{t.title}</Typography>
                                        {t.description && <Typography variant="caption" color="text.secondary" sx={{ display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{t.description}</Typography>}
                                    </TableCell>
                                    <TableCell><Typography variant="caption" fontWeight={700}>{t.project?.name || '—'}</Typography></TableCell>
                                    <TableCell><Chip label={t.priority || 'MEDIUM'} size="small" color={t.priority === 'CRITICAL' ? 'error' : t.priority === 'HIGH' ? 'warning' : 'default'} sx={{ fontWeight: 800, fontSize: '0.6rem', height: 18 }} /></TableCell>
                                    <TableCell sx={{ minWidth: 100 }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <LinearProgress variant="determinate" value={t.progressPercentage || 0} color={t.progressPercentage >= 100 ? 'success' : 'primary'} sx={{ flex: 1, height: 6, borderRadius: 3 }} />
                                            <Typography variant="caption" fontWeight={800}>{t.progressPercentage || 0}%</Typography>
                                        </Box>
                                    </TableCell>
                                    <TableCell><Chip label={t.status?.replace(/_/g, ' ') || 'PENDING'} size="small" color={STATUS_COLORS[t.status] || 'default'} sx={{ fontWeight: 800, fontSize: '0.6rem', height: 18 }} /></TableCell>
                                    <TableCell><Typography variant="caption">{t.dueDate || '—'}</Typography></TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Box>
        </Box>
    );
}
