import { useState, useEffect } from 'react';
import {
    Box, Typography, Card, Grid, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, Paper, Chip,
    Button, IconButton, TextField, InputAdornment, LinearProgress,
    Dialog, DialogTitle, DialogContent, DialogActions
} from '@mui/material';
import {
    Search, Payment, Visibility, Download, TrendingUp
} from '@mui/icons-material';
import invoiceService from '../../services/invoiceService';

export default function BillingModule({ config }) {
    const {
        title = 'Sales Invoices',
        subtitle = 'Track project receivables and payment status',
        permissions = {}
    } = config || {};

    const { canRecordPayment = false } = permissions;

    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [paymentDialog, setPaymentDialog] = useState({ open: false, id: null, amount: '' });

    useEffect(() => {
        loadInvoices();
    }, []);

    const loadInvoices = async () => {
        try {
            setLoading(true);
            const data = await invoiceService.getAllInvoices();
            setInvoices(data);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    const handleRecordPayment = async () => {
        try {
            await invoiceService.recordPayment(paymentDialog.id, paymentDialog.amount);
            setPaymentDialog({ open: false, id: null, amount: '' });
            loadInvoices();
        } catch (err) { alert('Payment failed'); }
    };

    const filteredInvoices = invoices.filter(inv =>
        inv.invoiceNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inv.clientName?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const totalReceivables = invoices.reduce((sum, inv) => sum + (inv.amountDue - inv.amountPaid), 0);
    const overdueCount = invoices.filter(inv => inv.paymentStatus === 'OVERDUE').length;

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
                <Box>
                    <Typography variant="h4" fontFamily="var(--font-display)" fontWeight={700} color="var(--color-text-primary)">{title}</Typography>
                    <Typography variant="body2" color="var(--color-text-secondary)">{subtitle}</Typography>
                </Box>
                <TextField
                    placeholder="Search invoices or clients..."
                    size="small"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    sx={{ width: 300 }}
                    InputProps={{ startAdornment: <InputAdornment position="start"><Search /></InputAdornment> }}
                />
            </Box>

            <Grid container spacing={3} mb={4}>
                <Grid item xs={12} md={4}>
                    <Card sx={{ p: 3, borderRadius: 'var(--radius-lg)', backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', boxShadow: 'none' }}>
                        <Typography variant="body2" color="text.secondary" fontWeight={600}>TOTAL OUTSTANDING</Typography>
                        <Typography variant="h4" fontFamily="var(--font-display)" fontWeight={800} color="var(--color-primary)" mt={1}>${totalReceivables.toFixed(2)}</Typography>
                    </Card>
                </Grid>
                <Grid item xs={12} md={4}>
                    <Card sx={{ p: 3, borderRadius: 'var(--radius-lg)', backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', boxShadow: 'none' }}>
                        <Typography variant="body2" color="text.secondary" fontWeight={600}>OVERDUE INVOICES</Typography>
                        <Box display="flex" alignItems="center" gap={1} mt={1}>
                            <Typography variant="h4" fontFamily="var(--font-display)" fontWeight={800} color="var(--color-error)">{overdueCount}</Typography>
                            <TrendingUp sx={{ color: 'var(--color-error)' }} />
                        </Box>
                    </Card>
                </Grid>
            </Grid>

            <Card sx={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', boxShadow: 'none' }}>
                {loading && <LinearProgress />}
                <TableContainer>
                    <Table>
                        <TableHead sx={{ bgcolor: 'var(--color-surface-hover)' }}>
                            <TableRow>
                                <TableCell>Invoice No</TableCell>
                                <TableCell>Client</TableCell>
                                <TableCell>Invoice Date</TableCell>
                                <TableCell>Due Date</TableCell>
                                <TableCell>Amount Due</TableCell>
                                <TableCell>Balance</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell align="right">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredInvoices.map((inv) => (
                                <TableRow key={inv.id} hover>
                                    <TableCell sx={{ fontWeight: 700 }}>{inv.invoiceNo}</TableCell>
                                    <TableCell>{inv.clientName}</TableCell>
                                    <TableCell>{inv.invoiceDate}</TableCell>
                                    <TableCell>{inv.dueDate}</TableCell>
                                    <TableCell>${inv.amountDue.toFixed(2)}</TableCell>
                                    <TableCell sx={{ color: (inv.amountDue - inv.amountPaid) > 0 ? 'error.main' : 'success.main', fontWeight: 700 }}>
                                        ${(inv.amountDue - inv.amountPaid).toFixed(2)}
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            label={inv.paymentStatus}
                                            size="small"
                                            color={inv.paymentStatus === 'PAID' ? 'success' : (inv.paymentStatus === 'OVERDUE' ? 'error' : 'warning')}
                                            sx={{ fontWeight: 700, fontSize: '0.7rem' }}
                                        />
                                    </TableCell>
                                    <TableCell align="right">
                                        <Box display="flex" justifyContent="flex-end" gap={1}>
                                            {canRecordPayment && (
                                                <IconButton size="small" color="primary" onClick={() => setPaymentDialog({ open: true, id: inv.id, amount: '' })}>
                                                    <Payment fontSize="small" />
                                                </IconButton>
                                            )}
                                            <IconButton size="small"><Visibility fontSize="small" /></IconButton>
                                            <IconButton size="small"><Download fontSize="small" /></IconButton>
                                        </Box>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Card>

            <Dialog open={paymentDialog.open} onClose={() => setPaymentDialog({ ...paymentDialog, open: false })}>
                <DialogTitle>Record Client Payment</DialogTitle>
                <DialogContent sx={{ minWidth: 350, pt: 2 }}>
                    <TextField
                        fullWidth
                        type="number"
                        label="Payment Amount"
                        value={paymentDialog.amount}
                        onChange={(e) => setPaymentDialog({ ...paymentDialog, amount: e.target.value })}
                        InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }}
                    />
                </DialogContent>
                <DialogActions sx={{ p: 3 }}>
                    <Button onClick={() => setPaymentDialog({ ...paymentDialog, open: false })}>Cancel</Button>
                    <Button variant="contained" onClick={handleRecordPayment} disabled={!paymentDialog.amount}>Apply Payment</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
