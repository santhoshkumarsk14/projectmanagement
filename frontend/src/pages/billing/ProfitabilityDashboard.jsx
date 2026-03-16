import { useState, useEffect } from 'react';
import {
    Box, Typography, Card, Grid, LinearProgress,
    alpha, Divider, Tooltip, CircularProgress
} from '@mui/material';
import {
    TrendingUp, TrendingDown, AccountBalanceWallet,
    Engineering, Payments, LocalAtm, Assessment
} from '@mui/icons-material';
import billingService from '../../services/billingService';

export default function ProfitabilityDashboard({ projectId }) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (projectId) loadProfitability();
    }, [projectId]);

    const loadProfitability = async () => {
        try {
            setLoading(true);
            const res = await billingService.getProfitability(projectId);
            setData(res);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    if (loading) return <CircularProgress />;
    if (!data) return <Typography color="text.secondary">No financial data available for this project yet.</Typography>;

    const isHealthy = data.marginPercentage >= 15;

    return (
        <Box>
            <Typography variant="h6" fontFamily="var(--font-display)" fontWeight={700} color="var(--color-text-primary)" mb={3}>Project Financial Health</Typography>
            <Grid container spacing={3}>
                {/* Revenue & Margin Card */}
                <Grid item xs={12} md={4}>
                    <Card sx={{ p: 3, borderRadius: 'var(--radius-lg)', height: '100%', position: 'relative', overflow: 'hidden', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', boxShadow: 'none' }}>
                        <Box sx={{ position: 'absolute', top: 0, right: 0, p: 2, opacity: 0.1 }}>
                            <AccountBalanceWallet sx={{ fontSize: 80 }} />
                        </Box>
                        <Typography variant="caption" color="text.secondary" fontWeight={700}>TOTAL REVENUE (BILLED)</Typography>
                        <Typography variant="h4" fontFamily="var(--font-display)" fontWeight={800} mt={1} color="var(--color-primary)">${data.totalRevenue.toFixed(2)}</Typography>
                        <Divider sx={{ my: 2 }} />
                        <Box display="flex" justifyContent="space-between" alignItems="center">
                            <Box>
                                <Typography variant="caption" color="text.secondary">GROSS MARGIN</Typography>
                                <Typography variant="h6" fontWeight={700} color={isHealthy ? 'var(--color-success)' : 'var(--color-warning)'}>
                                    {data.marginPercentage}%
                                </Typography>
                            </Box>
                            {isHealthy ? <TrendingUp sx={{ color: 'var(--color-success)' }} /> : <TrendingDown sx={{ color: 'var(--color-warning)' }} />}
                        </Box>
                    </Card>
                </Grid>

                {/* Cost Breakdown */}
                <Grid item xs={12} md={4}>
                    <Card sx={{ p: 3, borderRadius: 'var(--radius-lg)', height: '100%', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', boxShadow: 'none' }}>
                        <Typography variant="caption" color="text.secondary" fontWeight={700}>COST COMPONENTS</Typography>
                        <Stack spacing={2} mt={2}>
                            <Box>
                                <Box display="flex" justifyContent="space-between" mb={0.5}>
                                    <Box display="flex" alignItems="center" gap={1}>
                                        <Engineering sx={{ fontSize: 16, color: 'text.secondary' }} />
                                        <Typography variant="body2">Labour Cost</Typography>
                                    </Box>
                                    <Typography variant="body2" fontWeight={700}>${data.totalLabourCost.toFixed(2)}</Typography>
                                </Box>
                                <LinearProgress variant="determinate" value={60} sx={{ height: 6, borderRadius: 3, bgcolor: alpha('#6366F1', 0.1) }} />
                            </Box>
                            <Box>
                                <Box display="flex" justifyContent="space-between" mb={0.5}>
                                    <Box display="flex" alignItems="center" gap={1}>
                                        <Payments sx={{ fontSize: 16, color: 'text.secondary' }} />
                                        <Typography variant="body2">Allowances</Typography>
                                    </Box>
                                    <Typography variant="body2" fontWeight={700}>${data.totalAllowanceCost.toFixed(2)}</Typography>
                                </Box>
                                <LinearProgress variant="determinate" value={20} color="secondary" sx={{ height: 6, borderRadius: 3, bgcolor: alpha('#9C27B0', 0.1) }} />
                            </Box>
                        </Stack>
                    </Card>
                </Grid>

                {/* Budget Utilization */}
                <Grid item xs={12} md={4}>
                    <Card sx={{ p: 3, borderRadius: 'var(--radius-lg)', height: '100%', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', boxShadow: 'none' }}>
                        <Typography variant="caption" color="text.secondary" fontWeight={700}>BUDGET UTILIZATION</Typography>
                        <Typography variant="h4" fontFamily="var(--font-display)" fontWeight={800} mt={1} color={data.budgetUtilisation >= 90 ? 'var(--color-error)' : 'var(--color-text-primary)'}>
                            {data.budgetUtilisation}%
                        </Typography>
                        <Typography variant="caption" color="text.secondary">Planned: ${data.plannedBudget?.toFixed(2) || '0.00'}</Typography>
                        <Box mt={3}>
                            <LinearProgress
                                variant="determinate"
                                value={Math.min(data.budgetUtilisation, 100)}
                                color={data.budgetUtilisation >= 90 ? 'error' : (data.budgetUtilisation >= 75 ? 'warning' : 'success')}
                                sx={{ height: 12, borderRadius: 6 }}
                            />
                        </Box>
                    </Card>
                </Grid>
            </Grid>
        </Box >
    );
}

const Stack = ({ children, spacing }) => <Box sx={{ display: 'flex', flexDirection: 'column', gap: spacing }}>{children}</Box>;
