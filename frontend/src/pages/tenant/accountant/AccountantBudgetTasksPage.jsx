import { useState, useEffect } from 'react';
import {
    Box, Typography, Card, Button, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow, Chip, Stack,
    CircularProgress, Dialog, DialogTitle, DialogContent, DialogActions,
    TextField, Snackbar, Alert
} from '@mui/material';
import { AccountBalance, CheckCircle, Cancel } from '@mui/icons-material';
import api from '../../../services/api';

export default function AccountantBudgetTasksPage() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [actionDialog, setActionDialog] = useState({ open: false, action: null });
    const [notes, setNotes] = useState('');
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const res = await api.get('/budget-requests/pending-accountant');
            setRequests(res.data || []);
        } catch (err) {
            console.error('Failed to load accountant tasks', err);
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async () => {
        try {
            const endpoint = actionDialog.action === 'process' ? 'accountant-process' : 'accountant-reject';
            await api.put(`/budget-requests/${selectedRequest.id}/${endpoint}?notes=${encodeURIComponent(notes)}`);
            setSnackbar({ open: true, message: `Budget ${actionDialog.action === 'process' ? 'disbursed' : 'rejected'} successfully`, severity: 'success' });
            setActionDialog({ open: false, action: null });
            setSelectedRequest(null);
            setNotes('');
            loadData();
        } catch (err) {
            setSnackbar({ open: true, message: 'Action failed', severity: 'error' });
        }
    };

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>;

    return (
        <Box sx={{ height: 'calc(100vh - 64px)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <Box sx={{ p: 2, px: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ p: 1, bgcolor: 'info.main', borderRadius: 'var(--radius-sm)' }}>
                        <AccountBalance sx={{ color: '#fff', fontSize: 20 }} />
                    </Box>
                    <Box>
                        <Typography variant="overline" sx={{ fontWeight: 900, lineHeight: 1, display: 'block' }}>FINANCE</Typography>
                        <Typography variant="h6" fontWeight={900} sx={{ lineHeight: 1 }}>Budget Disbursement Queue</Typography>
                    </Box>
                </Box>
                <Chip label={`${requests.length} pending`} color="info" sx={{ fontWeight: 800 }} />
            </Box>

            <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
                <TableContainer component={Card} variant="outlined">
                    <Table size="small" stickyHeader>
                        <TableHead>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>REQUESTER</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>AMOUNT</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>CATEGORY</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>APPROVED BY</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>REASON</TableCell>
                                <TableCell align="right" sx={{ fontWeight: 900, fontSize: '0.65rem' }}>ACTIONS</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {requests.length === 0 ? (
                                <TableRow><TableCell colSpan={6} sx={{ textAlign: 'center', py: 4 }}>No pending disbursements</TableCell></TableRow>
                            ) : requests.map(r => (
                                <TableRow key={r.id} hover>
                                    <TableCell><Typography variant="body2" fontWeight={800}>{r.requesterName || 'Manager'}</Typography></TableCell>
                                    <TableCell><Typography variant="body2" fontWeight={800} color="success.main">${(r.amount || 0).toLocaleString()}</Typography></TableCell>
                                    <TableCell><Chip label={r.category} size="small" sx={{ fontWeight: 800, fontSize: '0.6rem', height: 18 }} /></TableCell>
                                    <TableCell><Typography variant="caption" fontWeight={700}>Owner</Typography></TableCell>
                                    <TableCell><Typography variant="caption" sx={{ maxWidth: 200, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.reason}</Typography></TableCell>
                                    <TableCell align="right">
                                        <Stack direction="row" spacing={1} justifyContent="flex-end">
                                            <Button size="small" variant="contained" color="success" startIcon={<CheckCircle />}
                                                onClick={() => { setSelectedRequest(r); setActionDialog({ open: true, action: 'process' }); }}
                                                sx={{ fontWeight: 800, fontSize: '0.6rem', height: 26 }}>Disburse</Button>
                                            <Button size="small" variant="outlined" color="error" startIcon={<Cancel />}
                                                onClick={() => { setSelectedRequest(r); setActionDialog({ open: true, action: 'reject' }); }}
                                                sx={{ fontWeight: 800, fontSize: '0.6rem', height: 26 }}>Reject</Button>
                                        </Stack>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Box>

            {/* Process/Reject Dialog */}
            <Dialog open={actionDialog.open} onClose={() => setActionDialog({ open: false, action: null })} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ fontWeight: 900, color: actionDialog.action === 'process' ? 'success.main' : 'error.main' }}>
                    {actionDialog.action === 'process' ? 'Confirm Disbursement' : 'Reject Disbursement'}
                </DialogTitle>
                <DialogContent>
                    {selectedRequest && (
                        <Box sx={{ mb: 2, p: 2, bgcolor: 'var(--color-bg)', borderRadius: 1 }}>
                            <Typography variant="body2" fontWeight={800}>Amount: ${(selectedRequest.amount || 0).toLocaleString()}</Typography>
                            <Typography variant="body2" color="text.secondary">Category: {selectedRequest.category}</Typography>
                        </Box>
                    )}
                    <TextField label="Notes / Reference Number" multiline rows={2} fullWidth size="small"
                        value={notes} onChange={(e) => setNotes(e.target.value)} />
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setActionDialog({ open: false, action: null })}>Cancel</Button>
                    <Button variant="contained" color={actionDialog.action === 'process' ? 'success' : 'error'}
                        onClick={handleAction} sx={{ fontWeight: 800 }}>
                        {actionDialog.action === 'process' ? 'Confirm Disbursement' : 'Confirm Rejection'}
                    </Button>
                </DialogActions>
            </Dialog>

            <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
                <Alert severity={snackbar.severity} variant="filled">{snackbar.message}</Alert>
            </Snackbar>
        </Box>
    );
}
