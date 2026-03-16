import {
    Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography,
    Box, Avatar, TextField, Alert, Chip, Divider
} from '@mui/material';
import { ThumbUp, ThumbDown, Assignment, AttachMoney } from '@mui/icons-material';
import { useState } from 'react';

export default function BudgetRequestModal({ open, onClose, request, onApprove, onReject }) {
    if (!request) return null;

    const [notes, setNotes] = useState('');

    const handleApprove = () => {
        onApprove(request.id, notes);
        setNotes('');
        onClose();
    };

    const handleReject = () => {
        onReject(request.id, notes);
        setNotes('');
        onClose();
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle sx={{ pb: 1 }}>
                <Typography variant="h6" fontWeight={700}>Review Budget Request</Typography>
                <Typography variant="caption" color="text.secondary">Request ID: #{request.id.toString().padStart(4, '0')}</Typography>
            </DialogTitle>

            <DialogContent>
                <Box sx={{ mb: 3, p: 2, bgcolor: '#FFFBEB', borderRadius: 2, border: '1px solid #FDE68A' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                        <Typography variant="subtitle2" color="warning.dark" fontWeight={600}>REQUEST AMOUNT</Typography>
                        <Chip label="Pending Review" size="small" color="warning" />
                    </Box>
                    <Typography variant="h3" fontWeight={800} color="warning.dark">
                        ${request.amount.toLocaleString()}
                    </Typography>
                </Box>

                <Box sx={{ mb: 3 }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>PROJECT & REQUESTOR</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                        <Avatar sx={{ bgcolor: 'primary.main' }}>{request.manager.charAt(0)}</Avatar>
                        <Box>
                            <Typography variant="body1" fontWeight={600}>{request.project}</Typography>
                            <Typography variant="body2" color="text.secondary">Requested by {request.manager}</Typography>
                        </Box>
                    </Box>
                </Box>

                <Box sx={{ mb: 3 }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>JUSTIFICATION (MANAGER'S STATEMENT)</Typography>
                    <Box sx={{ p: 2, bgcolor: '#F8FAFC', borderRadius: 2, border: '1px solid #E2E8F0' }}>
                        <Typography variant="body2" sx={{ fontStyle: 'italic', color: 'text.primary' }}>
                            "{request.reason}"
                        </Typography>
                    </Box>
                </Box>

                <Divider sx={{ my: 2 }} />

                <Box>
                    <Typography variant="subtitle2" gutterBottom>Admin Notes (Optional)</Typography>
                    <TextField
                        fullWidth
                        multiline
                        rows={2}
                        placeholder="Add reason for approval or rejection..."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        size="small"
                    />
                </Box>
            </DialogContent>

            <DialogActions sx={{ p: 2, justifyContent: 'space-between' }}>
                <Button onClick={onClose} color="inherit">Cancel</Button>
                <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                        variant="outlined"
                        color="error"
                        startIcon={<ThumbDown />}
                        onClick={handleReject}
                    >
                        Reject
                    </Button>
                    <Button
                        variant="contained"
                        color="success"
                        startIcon={<ThumbUp />}
                        onClick={handleApprove}
                        autoFocus
                    >
                        Approve
                    </Button>
                </Box>
            </DialogActions>
        </Dialog>
    );
}
