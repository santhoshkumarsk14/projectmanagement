import { useState, useEffect } from 'react';
import {
    Typography, Box, Card, CardContent, Grid, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, Chip, Button, Tab, Tabs,
    LinearProgress, Avatar, Snackbar, Alert
} from '@mui/material';
import {
    Assessment, TrendingUp, TrendingDown, Download, PictureAsPdf,
    AccountBalance, Payments, Receipt, AccessTime, Business
} from '@mui/icons-material';
import reportService from '../../services/reportService';
import { DashboardSkeleton } from '../../components/ui/Skeleton';

const StatCard = ({ title, value, subtitle, icon: Icon, gradient }) => (
    <Card sx={{
        position: 'relative', overflow: 'hidden', border: 'none', background: gradient, color: '#fff',
        '&:hover': { transform: 'translateY(-2px)', boxShadow: 2 },
    }}>
        <Box sx={{ position: 'absolute', top: -15, right: -15, width: 70, height: 70, borderRadius: '50%', background: 'rgba(255,255,255,0.1)' }} />
        <CardContent sx={{ position: 'relative', p: 2, '&:last-child': { pb: 2 } }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                    <Typography variant="caption" sx={{ opacity: 0.85, fontWeight: 500, fontSize: '0.68rem' }}>{title}</Typography>
                    <Typography variant="h4" fontWeight={800} sx={{ lineHeight: 1.1 }}>{value}</Typography>
                    {subtitle && <Typography variant="caption" sx={{ opacity: 0.7, fontSize: '0.6rem' }}>{subtitle}</Typography>}
                </Box>
                <Box sx={{ width: 36, height: 36, borderRadius: '10px', background: 'rgba(255,255,255,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon sx={{ fontSize: 18 }} />
                </Box>
            </Box>
        </CardContent>
    </Card>
);

const fmt = (v) => v >= 1e6 ? `$${(v / 1e6).toFixed(2)}M` : `$${(v / 1000).toFixed(0)}K`;

export default function ReportsModule({ config }) {
    const {
        title = 'Reports & Analytics',
        subtitle = 'Generate reports and view KPI dashboards',
        type = 'financial'
    } = config || {};

    const [data, setData] = useState({ pnl: [], headcount: [], permits: [] });
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState(0);
    const [snackbar, setSnackbar] = useState({ open: false, message: '' });

    useEffect(() => {
        loadData();
    }, [type]);

    const loadData = async () => {
        try {
            setLoading(true);
            if (type === 'hr') {
                const [headcountData, docsData] = await Promise.all([
                    reportService.getHeadcountReport(),
                    reportService.getDocExpiryReport()
                ]);
                setData({ headcount: headcountData || [], permits: docsData || [] });
            } else {
                const [pnl] = await Promise.all([reportService.getProjectPerformance()]);
                setData({ pnl: pnl.projects || [] });
            }
        } catch (error) {
            console.error('Failed to load reports:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <DashboardSkeleton />;

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box>
                    <Typography variant="h4" fontWeight={700}>{title}</Typography>
                    <Typography variant="body2" color="text.secondary">{subtitle}</Typography>
                </Box>
            </Box>

            {type === 'financial' && (
                <Grid container spacing={1.5}>
                    {data.pnl.map((p, i) => (
                        <Grid item xs={12} sm={6} lg={3} key={i}>
                            <StatCard title={p.name} value={fmt(p.budget)} subtitle="Budget" icon={AccountBalance} gradient="linear-gradient(135deg, #0F172A 0%, #334155 100%)" />
                        </Grid>
                    ))}
                </Grid>
            )}

            <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
                <Alert severity="success">{snackbar.message}</Alert>
            </Snackbar>
        </Box>
    );
}
