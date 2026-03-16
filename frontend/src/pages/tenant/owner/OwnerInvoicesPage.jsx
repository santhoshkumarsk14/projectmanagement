import { useState, useEffect } from 'react';
import {
    Box, Typography, Card, Grid, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, Chip,
    IconButton, TextField, InputAdornment, LinearProgress
} from '@mui/material';
import { Search, Visibility, Download, TrendingUp } from '@mui/icons-material';
import invoiceService from '../../../services/invoiceService';

/**
 * OwnerInvoicesPage - Strategic invoice overview for ORGANIZATION_OWNER
 * Features: Read-only financial overview, receivables tracking
 */
export default function OwnerInvoicesPage() {
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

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

    const filteredInvoices = invoices.filter(inv =>
        inv.invoiceNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inv.clientName?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const totalReceivables = invoices.reduce((sum, inv) => sum + (inv.amountDue - inv.amountPaid), 0);
    const overdueCount = invoices.filter(inv => inv.paymentStatus === 'OVERDUE').length;
    const totalBilled = invoices.reduce((sum, inv) => sum + inv.amountDue, 0);

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
                <Box>
                    <Typography variant="h4" fontFamily="var(--font-display)" fontWeight={700}>Invoice Overview</Typography>
                    <Typography variant="body2" color="text.secondary">Strategic view of organizational receivables</Typography>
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
                    <Card sx={{ p: 3, borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'none' }}>
                        <Typography variant="body2" color="text.secondary" fontWeight={600}>TOTAL BILLED</Typography>
                        <Typography variant="h4" fontFamily="var(--font-display)" fontWeight={800} color="primary.main" mt={1}>${totalBilled.toFixed(2)}</Typography>
                    </Card>
                </Grid>
                <Grid item xs={12} md={4}>
                    <Card sx={{ p: 3, borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'none' }}>
                        <Typography variant="body2" color="text.secondary" fontWeight={600}>OUTSTANDING</Typography>
                        <Typography variant="h4" fontFamily="var(--font-display)" fontWeight={800} color="warning.main" mt={1}>${totalReceivables.toFixed(2)}</Typography>
                    </Card>
                </Grid>
                <Grid item xs={12} md={4}>
                    <Card sx={{ p: 3, borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'none' }}>
                        <Typography variant="body2" color="text.secondary" fontWeight={600}>OVERDUE INVOICES</Typography>
                        <Box display="flex" alignItems="center" gap={1} mt={1}>
                            <Typography variant="h4" fontFamily="var(--font-display)" fontWeight={800} color="error.main">{overdueCount}</Typography>
                            <TrendingUp sx={{ color: 'error.main' }} />
                        </Box>
                    </Card>
                </Grid>
            </Grid>

            <Card sx={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--color-border)', boxShadow: 'none' }}>
                {loading && <LinearProgress />}
                <TableContainer>
                    <Table>
                        <TableHead sx={{ bgcolor: 'var(--color-surface-hover)' }}>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 600 }}>Invoice No</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Client</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Invoice Date</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Due Date</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Amount Due</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Balance</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                                <TableCell sx={{ fontWeight: 600 }} align="right">Actions</TableCell>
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
        </Box>
    );
}
