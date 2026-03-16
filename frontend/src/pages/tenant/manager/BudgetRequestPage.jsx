import { useState, useEffect } from 'react';
import {
    Box, Typography, Card, Button, TextField, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow, Chip, Stack,
    CircularProgress, Dialog, DialogTitle, DialogContent, DialogActions,
    Select, MenuItem, FormControl, InputLabel, Snackbar, Alert
} from '@mui/material';
import { RequestQuote, Send, CheckCircle, Cancel } from '@mui/icons-material';
import api from '../../../services/api';
import projectService from '../../../services/projectService';

const STATUS_COLORS = {
    PENDING_OWNER_APPROVAL: 'warning',
    PENDING_DISBURSEMENT: 'info',
    OWNER_REJECTED: 'error',
    DISBURSED: 'success',
    ACCOUNTANT_REJECTED: 'error',
};

export default function BudgetRequestPage() {
    const [requests, setRequests] = useState([]);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
    const [form, setForm] = useState({
        projectId: '', amount: '', category: 'MATERIAL', reason: '', urgency: 'NORMAL'
    });

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const [reqRes, projRes] = await Promise.all([
                api.get('/budget-requests'),
                projectService.getAllProjects()
            ]);
            setRequests(reqRes.data || []);
            setProjects(Array.isArray(projRes) ? projRes : (projRes?.content || []));
        } catch (err) {
            console.error('Failed to load budget data', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async () => {
        try {
            await api.post('/budget-requests', form);
            setSnackbar({ open: true, message: 'Budget request submitted', severity: 'success' });
            setDialogOpen(false);
            setForm({ projectId: '', amount: '', category: 'MATERIAL', reason: '', urgency: 'NORMAL' });
            loadData();
        } catch (err) {
            setSnackbar({ open: true, message: err.response?.data?.message || 'Failed to submit', severity: 'error' });
        }
    };

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>;

    return (
        <Box sx={{ height: 'calc(100vh - 64px)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <Box sx={{ p: 2, px: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ p: 1, bgcolor: 'primary.main', borderRadius: 'var(--radius-sm)' }}>
                        <RequestQuote sx={{ color: '#fff', fontSize: 20 }} />
                    </Box>
                    <Box>
                        <Typography variant="overline" sx={{ fontWeight: 900, lineHeight: 1, display: 'block' }}>FINANCIAL</Typography>
                        <Typography variant="h6" fontWeight={900} sx={{ lineHeight: 1 }}>Budget Requests</Typography>
                    </Box>
                </Box>
                <Button variant="contained" startIcon={<Send />} onClick={() => setDialogOpen(true)} sx={{ fontWeight: 800 }}>
                    New Request
                </Button>
            </Box>

            <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
                <TableContainer component={Card} variant="outlined">
                    <Table size="small" stickyHeader>
                        <TableHead>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>PROJECT</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>AMOUNT</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>CATEGORY</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>URGENCY</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>STATUS</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>REASON</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {requests.length === 0 ? (
                                <TableRow><TableCell colSpan={6} sx={{ textAlign: 'center', py: 4 }}>No budget requests yet</TableCell></TableRow>
                            ) : requests.map(r => (
                                <TableRow key={r.id} hover>
                                    <TableCell><Typography variant="body2" fontWeight={800}>{projects.find(p => p.id === r.projectId)?.name || 'Unknown'}</Typography></TableCell>
                                    <TableCell><Typography variant="body2" fontWeight={800} color="primary.main">${(r.amount || 0).toLocaleString()}</Typography></TableCell>
                                    <TableCell><Chip label={r.category} size="small" sx={{ fontWeight: 800, fontSize: '0.6rem', height: 18 }} /></TableCell>
                                    <TableCell><Chip label={r.urgency || 'NORMAL'} size="small" color={r.urgency === 'CRITICAL' ? 'error' : 'default'} sx={{ fontWeight: 800, fontSize: '0.6rem', height: 18 }} /></TableCell>
                                    <TableCell><Chip label={r.status?.replace(/_/g, ' ')} size="small" color={STATUS_COLORS[r.status] || 'default'} sx={{ fontWeight: 800, fontSize: '0.6rem', height: 18 }} /></TableCell>
                                    <TableCell><Typography variant="caption" sx={{ display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{r.reason}</Typography></TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Box>

            {/* New Request Dialog */}
            <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ fontWeight: 900 }}>Submit Budget Request</DialogTitle>
                <DialogContent>
                    <Stack spacing={2} sx={{ mt: 1 }}>
                        <FormControl fullWidth size="small">
                            <InputLabel>Project</InputLabel>
                            <Select value={form.projectId} label="Project" onChange={(e) => setForm({ ...form, projectId: e.target.value })}>
                                {projects.map(p => <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>)}
                            </Select>
                        </FormControl>
                        <TextField label="Amount ($)" type="number" fullWidth size="small"
                            value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
                        <Stack direction="row" spacing={2}>
                            <FormControl fullWidth size="small">
                                <InputLabel>Category</InputLabel>
                                <Select value={form.category} label="Category" onChange={(e) => setForm({ ...form, category: e.target.value })}>
                                    {['MATERIAL', 'LABOR', 'EQUIPMENT', 'SUBCONTRACTOR', 'OTHER'].map(c =>
                                        <MenuItem key={c} value={c}>{c}</MenuItem>)}
                                </Select>
                            </FormControl>
                            <FormControl fullWidth size="small">
                                <InputLabel>Urgency</InputLabel>
                                <Select value={form.urgency} label="Urgency" onChange={(e) => setForm({ ...form, urgency: e.target.value })}>
                                    {['NORMAL', 'HIGH', 'CRITICAL'].map(u =>
                                        <MenuItem key={u} value={u}>{u}</MenuItem>)}
                                </Select>
                            </FormControl>
                        </Stack>
                        <TextField label="Reason" multiline rows={3} fullWidth size="small"
                            value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
                    </Stack>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
                    <Button variant="contained" onClick={handleSubmit} disabled={!form.projectId || !form.amount || !form.reason} sx={{ fontWeight: 800 }}>Submit Request</Button>
                </DialogActions>
            </Dialog>

            <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
                <Alert severity={snackbar.severity} variant="filled">{snackbar.message}</Alert>
            </Snackbar>
        </Box>
    );
}
