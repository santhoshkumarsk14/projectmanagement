import {
    Dialog, DialogTitle, DialogContent, DialogActions,
    Button, Typography, Box, Avatar, Chip, TextField,
    Grid, Divider
} from '@mui/material';
import { AccessTime, EventBusy, CheckCircle, Cancel, Person } from '@mui/icons-material';
import { useState } from 'react';

export default function ApprovalModal({ open, onClose, item, onApprove, onReject }) {
    const [comment, setComment] = useState('');

    if (!item) return null;

    const isOvertime = item.type === 'overtime';
    const title = isOvertime ? 'Overtime Request Approval' : 'Leave Request Approval';
    const Icon = isOvertime ? AccessTime : EventBusy;
    const color = isOvertime ? 'warning.main' : 'info.main';

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ bgcolor: color }}>
                    <Icon />
                </Avatar>
                <Typography variant="h6" fontWeight={700}>{title}</Typography>
            </DialogTitle>

            <DialogContent dividers>
                <Box sx={{ mb: 3 }}>
                    <Grid container spacing={2}>
                        <Grid item xs={12}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1, p: 1.5, bgcolor: 'grey.50', borderRadius: 2 }}>
                                <Avatar sx={{ bgcolor: 'primary.light' }}><Person /></Avatar>
                                <Box>
                                    <Typography variant="subtitle2" fontWeight={700}>{item.requester || 'John Doe'}</Typography>
                                    <Typography variant="caption" color="text.secondary">{item.role || 'Site Worker'}</Typography>
                                </Box>
                                <Chip label={item.project || 'Marina Bay Sands'} size="small" sx={{ ml: 'auto' }} />
                            </Box>
                        </Grid>

                        <Grid item xs={6}>
                            <Typography variant="caption" color="text.secondary">Date</Typography>
                            <Typography variant="body1" fontWeight={500}>{item.date || 'Oct 24, 2025'}</Typography>
                        </Grid>

                        <Grid item xs={6}>
                            <Typography variant="caption" color="text.secondary">{isOvertime ? 'Hours Requested' : 'Duration'}</Typography>
                            <Typography variant="body1" fontWeight={500}>
                                {isOvertime ? `${item.hours || 4} Hours` : `${item.days || 2} Days`}
                            </Typography>
                        </Grid>

                        <Grid item xs={12}>
                            <Typography variant="caption" color="text.secondary">Reason</Typography>
                            <Typography variant="body2" sx={{ p: 1.5, bgcolor: '#F8FAFC', borderRadius: 1, border: '1px solid #E2E8F0' }}>
                                {item.reason || (isOvertime ? 'Urgent concrete pouring required for foundation completion.' : 'Family emergency, need to travel back home.')}
                            </Typography>
                        </Grid>
                    </Grid>
                </Box>

                <TextField
                    label="Manager Comments (Optional)"
                    multiline
                    rows={2}
                    fullWidth
                    size="small"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Add a note for the worker..."
                />
            </DialogContent>

            <DialogActions sx={{ p: 2.5 }}>
                <Button onClick={onClose} color="inherit" sx={{ mr: 'auto' }}>Cancel</Button>
                <Button
                    onClick={() => onReject(item, comment)}
                    variant="outlined"
                    color="error"
                    startIcon={<Cancel />}
                >
                    Reject
                </Button>
                <Button
                    onClick={() => onApprove(item, comment)}
                    variant="contained"
                    color="success"
                    startIcon={<CheckCircle />}
                    sx={{ color: 'white' }}
                >
                    Approve
                </Button>
            </DialogActions>
        </Dialog>
    );
}
