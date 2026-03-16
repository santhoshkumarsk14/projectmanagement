import { useState, useEffect } from 'react';
import {
    Box, Typography, Card, Table, TableBody, TableCell, TableContainer,
    TableHead, TableRow, Chip, Stack, CircularProgress, Divider
} from '@mui/material';
import { Payments, AccountBalanceWallet } from '@mui/icons-material';
import api from '../../services/api';

export default function MyPayslipPage() {
    const [payslips, setPayslips] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => { loadPayslips(); }, []);

    const loadPayslips = async () => {
        setLoading(true);
        try {
            const res = await api.get('/payroll/my-payslips');
            setPayslips(res.data || []);
        } catch (err) {
            console.error('Failed to load payslips', err);
        } finally {
            setLoading(false);
        }
    };

    const latestPayslip = payslips[0];

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>;

    return (
        <Box sx={{ height: 'calc(100vh - 64px)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {/* Header */}
            <Box sx={{
                p: 2, px: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                bgcolor: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)'
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ p: 1, bgcolor: 'success.main', borderRadius: 'var(--radius-sm)' }}>
                        <Payments sx={{ color: '#fff', fontSize: 20 }} />
                    </Box>
                    <Box>
                        <Typography variant="overline" sx={{ fontWeight: 900, lineHeight: 1, display: 'block' }}>SELF SERVICE</Typography>
                        <Typography variant="h6" fontWeight={900} sx={{ lineHeight: 1 }}>My Payslips</Typography>
                    </Box>
                </Box>
            </Box>

            <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
                {/* Summary Card */}
                {latestPayslip && (
                    <Card variant="outlined" sx={{ p: 2, mb: 2 }}>
                        <Typography variant="caption" fontWeight={900} color="text.secondary" sx={{ mb: 1.5, display: 'block' }}>LATEST PAYSLIP</Typography>
                        <Stack direction="row" spacing={4} divider={<Divider orientation="vertical" flexItem />}>
                            <Box>
                                <Typography variant="caption" fontWeight={800} color="text.secondary">BASE SALARY</Typography>
                                <Typography variant="h6" fontWeight={900}>${(latestPayslip.baseSalary || 0).toLocaleString()}</Typography>
                            </Box>
                            <Box>
                                <Typography variant="caption" fontWeight={800} color="text.secondary">OVERTIME</Typography>
                                <Typography variant="h6" fontWeight={900}>${(latestPayslip.overtimeAmount || 0).toLocaleString()}</Typography>
                            </Box>
                            <Box>
                                <Typography variant="caption" fontWeight={800} color="text.secondary">DEDUCTIONS</Typography>
                                <Typography variant="h6" fontWeight={900} color="error.main">-${((latestPayslip.cpfEmployee || 0) + (latestPayslip.levy || 0)).toLocaleString()}</Typography>
                            </Box>
                            <Box>
                                <Typography variant="caption" fontWeight={800} color="text.secondary">NET PAY</Typography>
                                <Typography variant="h6" fontWeight={900} color="success.main">${(latestPayslip.netPay || 0).toLocaleString()}</Typography>
                            </Box>
                        </Stack>
                    </Card>
                )}

                {/* Payslip History */}
                <TableContainer component={Card} variant="outlined">
                    <Table size="small" stickyHeader>
                        <TableHead>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>PERIOD</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>BASE SALARY</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>OVERTIME</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>ALLOWANCES</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>CPF</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>NET PAY</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>STATUS</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {payslips.length === 0 ? (
                                <TableRow><TableCell colSpan={7} sx={{ textAlign: 'center', py: 4 }}>
                                    <AccountBalanceWallet sx={{ fontSize: 32, color: 'text.disabled', mb: 1 }} />
                                    <Typography color="text.secondary">No payslips available yet</Typography>
                                </TableCell></TableRow>
                            ) : payslips.map(p => (
                                <TableRow key={p.id} hover>
                                    <TableCell><Typography variant="body2" fontWeight={800}>{p.payPeriod || p.month}</Typography></TableCell>
                                    <TableCell><Typography variant="body2">${(p.baseSalary || 0).toLocaleString()}</Typography></TableCell>
                                    <TableCell><Typography variant="body2">${(p.overtimeAmount || 0).toLocaleString()}</Typography></TableCell>
                                    <TableCell><Typography variant="body2">${(p.allowances || 0).toLocaleString()}</Typography></TableCell>
                                    <TableCell><Typography variant="body2" color="error.main">-${(p.cpfEmployee || 0).toLocaleString()}</Typography></TableCell>
                                    <TableCell><Typography variant="body2" fontWeight={800} color="success.main">${(p.netPay || 0).toLocaleString()}</Typography></TableCell>
                                    <TableCell>
                                        <Chip label={p.status || 'PAID'} size="small"
                                            color={p.status === 'PAID' ? 'success' : p.status === 'DRAFT' ? 'warning' : 'default'}
                                            sx={{ fontWeight: 800, fontSize: '0.6rem', height: 18 }} />
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Box>
        </Box>
    );
}
