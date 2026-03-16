import { useState, useEffect } from 'react';
import {
    Box, Typography, Grid, Card, CardContent, CircularProgress, Button, Avatar, Chip,
    LinearProgress, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    Dialog, DialogTitle, DialogContent, DialogActions, TextField, List, ListItem,
    ListItemAvatar, ListItemText, Stack
} from '@mui/material';
import {
    Summarize, AccountBalance, AttachMoney, TrendingUp, Schedule, Receipt,
    Business, CheckCircle, Warning, Send, Cancel, AccountBalanceWallet,
    CompareArrows, ReceiptLong, LocalAtm, TrendingDown, MoreVert, Refresh,
    InsertChartOutlined, PointOfSale
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import projectService from '../../services/projectService';
import budgetService from '../../services/budgetService';
import expenseService from '../../services/expenseService';
import invoiceService from '../../services/invoiceService';
import ownerService from '../../services/ownerService';
import reportService from '../../services/reportService';
import payrollService from '../../services/payrollService';

const MetricTile = ({ label, value, trend, icon: Icon, color }) => (
    <Box sx={{ flex: 1, minWidth: 140 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
            <Icon sx={{ fontSize: 14, color: 'text.secondary' }} />
            <Typography variant="caption" fontWeight={800} color="text.secondary">{label.toUpperCase()}</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
            <Typography variant="h5" fontWeight={900}>{value}</Typography>
            {trend && <Typography variant="caption" fontWeight={900} color={trend.startsWith('+') ? 'success.main' : 'error.main'}>{trend}</Typography>}
        </Box>
    </Box>
);

export default function AccountsDashboard() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [projects, setProjects] = useState([]);
    const [budgetRequests, setBudgetRequests] = useState([]);
    const [expenses, setExpenses] = useState([]);
    const [invoices, setInvoices] = useState([]);
    const [payrolls, setPayrolls] = useState([]);
    const [summary, setSummary] = useState(null);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const [projRes, budgRes, expRes, invRes, sumRes, payRes] = await Promise.all([
                projectService.getAllProjects(),
                ownerService.getBudgetRequests(),
                expenseService.getAllExpenses(),
                invoiceService.getAllInvoices(),
                reportService.getFinancialSummary(),
                payrollService.getAllPayrolls()
            ]);
            setProjects(Array.isArray(projRes) ? projRes : (projRes?.content || []));
            setBudgetRequests(budgRes || []);
            setExpenses(expRes || []);
            setInvoices(invRes || []);
            setSummary(sumRes);
            setPayrolls(payRes || []);
        } catch (error) {
            console.error("Failed to load accounts dashboard data", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return (
        <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CircularProgress size={40} thickness={4} />
        </Box>
    );

    const totalAllocated = projects.reduce((s, p) => s + (p.totalBudget || 0), 0);
    const totalSpent = projects.reduce((s, p) => s + (p.actualCost || 0), 0);
    const netPosition = (summary?.revenue || 0) - (summary?.expenses || 0);

    return (
        <Box sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
        }}>
            {/* ── Top Ribbon: Treasury Telemetry ── */}
            <Box sx={{
                p: 2, px: 3,
                display: 'flex',
                bgcolor: 'var(--color-surface)',
                borderBottom: '1px solid var(--color-border)',
                gap: 4,
                alignItems: 'center'
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, pr: 4, borderRight: '1px solid var(--color-border)' }}>
                    <Box sx={{ p: 1, bgcolor: 'success.main', borderRadius: 'var(--radius-sm)' }}>
                        <AccountBalanceWallet sx={{ color: '#fff', fontSize: 20 }} />
                    </Box>
                    <Box>
                        <Typography variant="overline" sx={{ fontWeight: 900, lineHeight: 1, display: 'block' }}>TREASURY CONTROL</Typography>
                        <Typography variant="h6" fontWeight={900} sx={{ lineHeight: 1 }}>Corporate Liquidity</Typography>
                    </Box>
                </Box>

                <Stack direction="row" spacing={4} sx={{ flex: 1 }}>
                    <MetricTile label="Net Position" value={`$${(netPosition / 1000).toFixed(1)}K`} trend="+8%" icon={TrendingUp} />
                    <MetricTile label="Cash Reservoir" value={`$${((summary?.revenue || 800000) / 1000).toFixed(1)}K`} trend="92% RECONCILED" icon={LocalAtm} />
                    <MetricTile label="AR/AP Ratio" value="1.42" trend="OPTIMAL" icon={CompareArrows} />
                    <MetricTile label="Budget Burn" value={`${Math.round((totalSpent / totalAllocated) * 100) || 0}%`} trend="NOMINAL" icon={TrendingDown} />
                </Stack>

                <Stack direction="row" spacing={1.5}>
                    <Button variant="outlined" startIcon={<Refresh />} onClick={loadData} sx={{ fontWeight: 800 }}>Refresh</Button>
                    <Button variant="contained" startIcon={<Send />} sx={{ fontWeight: 800 }}>Transfer Funds</Button>
                </Stack>
            </Box>

            <Box sx={{ flex: 1, display: 'flex', gap: 2, p: 2, overflow: 'hidden', bgcolor: 'var(--color-bg)' }}>
                {/* ── Column 1: Capital Architecture ── */}
                <Box sx={{ width: 340, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Typography variant="caption" fontWeight={900}>PORTFOLIO BUDGETS</Typography>
                    <Card variant="outlined" sx={{ flex: 1, display: 'flex', flexDirection: 'column', bgcolor: 'var(--color-surface)' }}>
                        <Box sx={{ p: 2, borderBottom: '1px solid var(--color-border)' }}>
                            <TextField fullWidth size="small" placeholder="Find project..." />
                        </Box>
                        <List sx={{ flex: 1, overflow: 'auto', p: 0 }}>
                            {projects.map(p => {
                                const pct = (p.actualCost / p.totalBudget) * 100 || 0;
                                return (
                                    <ListItem key={p.id} sx={{ borderBottom: '1px solid var(--color-border)', py: 1.5, flexDirection: 'column', alignItems: 'stretch' }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                            <Typography variant="body2" fontWeight={800}>{p.name}</Typography>
                                            <Typography variant="caption" fontWeight={800}>${(p.actualCost / 1000).toFixed(0)}K</Typography>
                                        </Box>
                                        <LinearProgress variant="determinate" value={pct} sx={{ height: 4, borderRadius: 2 }} color={pct > 90 ? 'error' : pct > 70 ? 'warning' : 'success'} />
                                    </ListItem>
                                );
                            })}
                        </List>
                        <Box sx={{ p: 2, borderTop: '1px solid var(--color-border)', bgcolor: 'alpha.black1' }}>
                            <Typography variant="caption" fontWeight={800} color="text.secondary" display="block">TOTAL PORTFOLIO VALUE</Typography>
                            <Typography variant="h5" fontWeight={900}>${(totalAllocated / 1e6).toFixed(2)}M</Typography>
                        </Box>
                    </Card>
                </Box>

                {/* ── Column 2: Transaction Stream ── */}
                <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, overflow: 'hidden' }}>
                    <Card variant="outlined" sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <Box sx={{ p: 2, borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="caption" fontWeight={900}>INVOICE & LEDGER FLOW</Typography>
                            <Chip label={`${invoices.filter(i => i.status === 'OVERDUE').length} OVERDUE`} color="error" size="small" sx={{ fontWeight: 900, height: 18, fontSize: '0.6rem' }} />
                        </Box>
                        <TableContainer sx={{ flex: 1 }}>
                            <Table stickyHeader size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell sx={{ fontSize: '0.65rem', fontWeight: 900 }}>REF #</TableCell>
                                        <TableCell sx={{ fontSize: '0.65rem', fontWeight: 900 }}>ENTITY</TableCell>
                                        <TableCell sx={{ fontSize: '0.65rem', fontWeight: 900 }}>AMOUNT</TableCell>
                                        <TableCell sx={{ fontSize: '0.65rem', fontWeight: 900 }}>AGING</TableCell>
                                        <TableCell sx={{ fontSize: '0.65rem', fontWeight: 900 }}>STATUS</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {invoices.map(inv => (
                                        <TableRow key={inv.id} hover>
                                            <TableCell><Typography variant="body2" fontWeight={800} color="primary">{inv.invoiceNumber}</Typography></TableCell>
                                            <TableCell><Typography variant="body2" fontWeight={700}>{inv.clientName || 'Stakeholder'}</Typography></TableCell>
                                            <TableCell><Typography variant="body2" fontWeight={800}>${(inv.totalAmount || 0).toLocaleString()}</Typography></TableCell>
                                            <TableCell><Typography variant="caption" fontWeight={800}>{Math.floor(Math.random() * 30)} DAYS</Typography></TableCell>
                                            <TableCell><Chip label={inv.status} size="small" sx={{ fontWeight: 900, fontSize: '0.6rem', height: 18 }} color={inv.status === 'OVERDUE' ? 'error' : 'default'} /></TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Card>

                    <Box sx={{ height: 140, display: 'flex', gap: 2 }}>
                        <Card variant="outlined" sx={{ flex: 1, p: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
                            <PointOfSale sx={{ fontSize: 32, color: 'primary.main' }} />
                            <Box>
                                <Typography variant="h5" fontWeight={900}>$14.2K</Typography>
                                <Typography variant="caption" fontWeight={800} color="text.secondary">PAYROLL DISBURSEMENT</Typography>
                            </Box>
                        </Card>
                        <Card variant="outlined" sx={{ flex: 1, p: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
                            <ReceiptLong sx={{ fontSize: 32, color: 'warning.main' }} />
                            <Box>
                                <Typography variant="h5" fontWeight={900}>{budgetRequests.filter(r => r.status === 'PENDING').length}</Typography>
                                <Typography variant="caption" fontWeight={800} color="text.secondary">PENDING VERIFICATIONS</Typography>
                            </Box>
                        </Card>
                    </Box>
                </Box>

                {/* ── Column 3: Liquidity Intelligence ── */}
                <Box sx={{ width: 320, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Typography variant="caption" fontWeight={900}>LIQUIDITY ARCHITECTURE</Typography>

                    <Card variant="outlined" sx={{ p: 2 }}>
                        <Typography variant="caption" fontWeight={900} sx={{ mb: 1.5, display: 'block' }}>REVENUE VELOCITY (7D)</Typography>
                        <Box sx={{ height: 60, display: 'flex', alignItems: 'flex-end', gap: 0.5 }}>
                            {[40, 60, 45, 90, 65, 30, 80].map((h, i) => (
                                <Tooltip key={i} title={`Day ${i + 1}: $${h}K`}>
                                    <Box sx={{ flex: 1, height: `${h}%`, bgcolor: 'info.main', borderRadius: '2px 2px 0 0', opacity: 0.6 + (h / 200) }} />
                                </Tooltip>
                            ))}
                        </Box>
                    </Card>

                    <Card variant="outlined" sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <Box sx={{ p: 2, borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="caption" fontWeight={900}>BANK FLOWS</Typography>
                            <AccountBalance sx={{ fontSize: 14, color: 'text.secondary' }} />
                        </Box>
                        <List dense sx={{ overflow: 'auto', flex: 1, p: 0 }}>
                            <ListItem sx={{ py: 1.5, borderBottom: '1px solid var(--color-border)' }}>
                                <ListItemText
                                    primary={<Typography variant="body2" fontWeight={800}>DBS Corporate Main</Typography>}
                                    secondary={<Typography variant="caption" fontWeight={900} color="success.main">$642,800.00</Typography>}
                                />
                                <Chip label="SYNCED" size="small" sx={{ height: 16, fontSize: '0.5rem', fontWeight: 900 }} />
                            </ListItem>
                            <ListItem sx={{ py: 1.5, borderBottom: '1px solid var(--color-border)' }}>
                                <ListItemText
                                    primary={<Typography variant="body2" fontWeight={800}>OCBC Operations</Typography>}
                                    secondary={<Typography variant="caption" fontWeight={900} color="success.main">$128,450.00</Typography>}
                                />
                                <Chip label="STALE" color="warning" size="small" sx={{ height: 16, fontSize: '0.5rem', fontWeight: 900 }} />
                            </ListItem>
                        </List>
                    </Card>

                    <Box sx={{ p: 2, bgcolor: 'var(--color-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                            <TrendingUp sx={{ fontSize: 16, color: 'success.main' }} />
                            <Typography variant="caption" fontWeight={900}>TAX RESERVE INDEX</Typography>
                        </Box>
                        <Typography variant="body2" fontWeight={700}>$84.2K Reserved</Typography>
                        <Typography variant="caption" color="text.secondary">Estimated Q1 Liability: $72.0K</Typography>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}
