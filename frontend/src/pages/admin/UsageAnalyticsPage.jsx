import { useState } from 'react';
import {
    Box, Typography, Grid, Card, CardContent, Chip,
    Button, IconButton, Stack, Paper, Divider,
    LinearProgress, Tooltip, Avatar, List, ListItem,
    ListItemText, ListItemAvatar, Badge
} from '@mui/material';
import {
    Insights, TrendingUp, TrendingDown, People,
    AccessTime, FlashOn, Business, Storage,
    AutoGraph, Assessment, MoreVert, CompareArrows,
    CheckCircle, ArrowUpward, Layers, Hub,
    DonutLarge, BarChart, TravelExplore, Public
} from '@mui/icons-material';
import { motion } from 'framer-motion';

const STATS = [
    { label: 'Total Active Users', value: '42,904', trend: '+12.5%', isUp: true, icon: People, color: '#3B82F6' },
    { label: 'Avg Session Time', value: '18m 42s', trend: '+4.2%', isUp: true, icon: AccessTime, color: '#8B5CF6' },
    { label: 'Request Volume', value: '1.2M', trend: '-2.1%', isUp: false, icon: FlashOn, color: '#F59E0B' },
    { label: 'Active Tenants', value: '124', trend: '+8.1%', isUp: true, icon: Business, color: '#10B981' },
];

export default function UsageAnalyticsPage() {
    return (
        <Box sx={{
            height: 'calc(100vh - 64px)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
        }}>
            {/* ── Metric Ribbon ── */}
            <Box sx={{
                p: 2, px: 3,
                display: 'flex',
                gap: 4,
                bgcolor: 'var(--color-surface)',
                borderBottom: '1px solid var(--color-border)',
                alignItems: 'center'
            }}>
                <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <AutoGraph sx={{ color: 'var(--color-primary)', fontSize: 18 }} />
                        <Typography variant="overline" sx={{ fontWeight: 900, color: 'var(--color-primary)' }}>GLOBAL INTEL</Typography>
                    </Box>
                    <Typography variant="h6" fontWeight={900}>Usage Analytics</Typography>
                </Box>
                <Divider orientation="vertical" flexItem sx={{ my: 1 }} />

                <Stack direction="row" spacing={6} sx={{ flex: 1 }}>
                    {STATS.map((stat, i) => (
                        <Box key={i}>
                            <Typography variant="caption" fontWeight={800} color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>{stat.label.toUpperCase()}</Typography>
                            <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
                                <Typography variant="h5" fontWeight={900}>{stat.value}</Typography>
                                <Typography variant="caption" fontWeight={900} color={stat.isUp ? 'success.main' : 'error.main'}>
                                    {stat.isUp ? '↑' : '↓'} {stat.trend}
                                </Typography>
                            </Box>
                        </Box>
                    ))}
                </Stack>

                <Button variant="outlined" startIcon={<TravelExplore />} sx={{ fontWeight: 800, textTransform: 'none' }}>Live Heatmap</Button>
            </Box>

            {/* ── Main Intel Board ── */}
            <Box sx={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

                {/* ── Left: Market Modules ── */}
                <Box sx={{
                    width: 320,
                    borderRight: '1px solid var(--color-border)',
                    bgcolor: 'var(--color-bg)',
                    display: 'flex',
                    flexDirection: 'column',
                    p: 2
                }}>
                    <Typography variant="caption" fontWeight={900} sx={{ mb: 2, display: 'block' }}>MODULE PENETRATION</Typography>
                    <Stack spacing={1.5}>
                        {[
                            { name: 'Project Management', users: '28k', growth: 92, color: '#3B82F6' },
                            { name: 'Financial Shard', users: '14k', growth: 78, color: '#10B981' },
                            { name: 'Asset Tracking', users: '8k', growth: 45, color: '#F59E0B' },
                            { name: 'Safety & Compliance', users: '12k', growth: 64, color: '#EF4444' },
                            { name: 'BIM 3D Engine', users: '2k', growth: 22, color: '#8B5CF6' },
                        ].map((m, i) => (
                            <Paper key={i} sx={{ p: 2, border: '1px solid var(--color-border)', boxShadow: 'none' }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                                    <Typography variant="body2" fontWeight={800}>{m.name}</Typography>
                                    <Typography variant="caption" fontWeight={900}>{m.users}</Typography>
                                </Box>
                                <LinearProgress variant="determinate" value={m.growth} sx={{ height: 4, borderRadius: 2, bgcolor: 'rgba(0,0,0,0.05)', '& .MuiLinearProgress-bar': { bgcolor: m.color } }} />
                            </Paper>
                        ))}
                    </Stack>

                    <Divider sx={{ my: 4 }} />

                    <Box sx={{ p: 2, bgcolor: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)' }}>
                        <Typography variant="caption" fontWeight={900} sx={{ mb: 1, display: 'block' }}>RETENTION SCORE</Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                            <DonutLarge sx={{ color: 'success.main', fontSize: 40 }} />
                            <Box>
                                <Typography variant="h4" fontWeight={900}>94.2%</Typography>
                                <Typography variant="caption" color="success.main" fontWeight={800}>STABLE RETENTION</Typography>
                            </Box>
                        </Box>
                    </Box>
                </Box>

                {/* ── Center: Feature Adoption ── */}
                <Box sx={{ flex: 1, p: 3, bgcolor: 'var(--color-surface)', overflowY: 'auto' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                        <Box>
                            <Typography variant="h6" fontWeight={900}>Feature Adoption Matrix</Typography>
                            <Typography variant="body2" color="text.secondary" fontWeight={600}>Cross-tenant engagement per functional block</Typography>
                        </Box>
                        <Stack direction="row" spacing={1}>
                            <Chip label="LAST 30 DAYS" size="small" sx={{ fontWeight: 800 }} />
                            <Chip label="GLOBAL SCALE" size="small" variant="outlined" sx={{ fontWeight: 800 }} />
                        </Stack>
                    </Box>

                    <Grid container spacing={3}>
                        {[
                            { feature: 'Real-time Chat', adoption: 72, load: 'High', latency: '4ms' },
                            { feature: 'AR Field View', adoption: 14, load: 'Low', latency: '120ms' },
                            { feature: 'Auto-Invoicing', adoption: 88, load: 'Critical', latency: '12ms' },
                            { feature: 'IoT Site Telemetry', adoption: 32, load: 'Medium', latency: '85ms' },
                            { feature: 'Gantt Export', adoption: 94, load: 'Low', latency: '2ms' },
                            { feature: 'Resource Shifting', adoption: 45, load: 'Medium', latency: '14ms' },
                        ].map((f, i) => (
                            <Grid item xs={12} md={6} lg={4} key={i}>
                                <Card variant="outlined" sx={{ borderRadius: 'var(--radius-lg)' }}>
                                    <CardContent sx={{ p: 2.5 }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                                            <Typography variant="body1" fontWeight={900}>{f.feature}</Typography>
                                            <Hub sx={{ color: 'text.muted', fontSize: 18 }} />
                                        </Box>
                                        <Box sx={{ mb: 3 }}>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                                <Typography variant="caption" fontWeight={800}>ADOPTION RATE</Typography>
                                                <Typography variant="caption" fontWeight={900}>{f.adoption}%</Typography>
                                            </Box>
                                            <LinearProgress variant="determinate" value={f.adoption} sx={{ height: 6, borderRadius: 3 }} />
                                        </Box>
                                        <Grid container spacing={1}>
                                            <Grid item xs={6}>
                                                <Box sx={{ p: 1, bgcolor: 'var(--color-bg)', borderRadius: 'var(--radius-sm)' }}>
                                                    <Typography variant="caption" color="text.secondary" display="block">LOAD</Typography>
                                                    <Typography variant="caption" fontWeight={900}>{f.load}</Typography>
                                                </Box>
                                            </Grid>
                                            <Grid item xs={6}>
                                                <Box sx={{ p: 1, bgcolor: 'var(--color-bg)', borderRadius: 'var(--radius-sm)' }}>
                                                    <Typography variant="caption" color="text.secondary" display="block">LATENCY</Typography>
                                                    <Typography variant="caption" fontWeight={900}>{f.latency}</Typography>
                                                </Box>
                                            </Grid>
                                        </Grid>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>

                    <Box sx={{ mt: 6, p: 3, border: '1px dashed var(--color-border)', borderRadius: 'var(--radius-lg)', textAlign: 'center' }}>
                        <BarChart sx={{ fontSize: 48, color: 'text.muted', mb: 2 }} />
                        <Typography variant="h6" fontWeight={800}>Ready for Intelligence?</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>Generate predictive model based on current growth trajectory.</Typography>
                        <Button variant="contained" sx={{ fontWeight: 800, textTransform: 'none' }}>Initialize Forecast</Button>
                    </Box>
                </Box>

                {/* ── Right: Live Drills ── */}
                <Box sx={{
                    width: 340,
                    borderLeft: '1px solid var(--color-border)',
                    bgcolor: 'var(--color-bg)',
                    p: 2.5,
                    overflowY: 'auto'
                }}>
                    <Typography variant="caption" fontWeight={900} sx={{ mb: 3, display: 'block' }}>TOP ENGAGED TENANTS</Typography>
                    <Stack spacing={2}>
                        {[
                            { name: 'Titan Structures', score: 98, trend: '+12%', color: '#3B82F6' },
                            { name: 'Skyline Const', score: 85, trend: '+5%', color: '#8B5CF6' },
                            { name: 'Global Build', score: 72, trend: '-2%', color: '#F59E0B' },
                            { name: 'Nexus Infra', score: 68, trend: '+15%', color: '#10B981' },
                        ].map((t, i) => (
                            <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                <Badge
                                    overlap="circular"
                                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                                    badgeContent={<ArrowUpward sx={{ fontSize: 10, color: 'white' }} />}
                                    sx={{ '& .MuiBadge-badge': { bgcolor: t.score > 80 ? 'success.main' : 'primary.main', width: 14, height: 14, minWidth: 14 } }}
                                >
                                    <Avatar sx={{ width: 40, height: 40, bgcolor: `${t.color}15`, color: t.color, fontWeight: 900 }}>{t.name[0]}</Avatar>
                                </Badge>
                                <Box sx={{ flex: 1 }}>
                                    <Typography variant="body2" fontWeight={800}>{t.name}</Typography>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <Typography variant="caption" color="text.secondary" fontWeight={600}>Engagement Score</Typography>
                                        <Typography variant="caption" fontWeight={900}>{t.score}/100</Typography>
                                    </Box>
                                </Box>
                            </Box>
                        ))}
                    </Stack>

                    <Divider sx={{ my: 4 }} />

                    <Typography variant="caption" fontWeight={900} sx={{ mb: 2, display: 'block' }}>REAL-TIME EVENTS</Typography>
                    <List disablePadding>
                        {[
                            { msg: 'New Tenant Sync', time: '2m ago', color: '#10B981' },
                            { msg: 'Billing Gateway Ping', time: '5m ago', color: '#3B82F6' },
                            { msg: 'Audit Log Export', time: '12m ago', color: '#8B5CF6' },
                            { msg: 'High Traffic Alert', time: '20m ago', color: '#EF4444' },
                        ].map((ev, i) => (
                            <ListItem key={i} sx={{ px: 0, py: 1 }}>
                                <Box sx={{ width: 4, height: 24, bgcolor: ev.color, mr: 2, borderRadius: 1 }} />
                                <ListItemText
                                    primary={<Typography variant="caption" fontWeight={800}>{ev.msg}</Typography>}
                                    secondary={<Typography variant="caption" color="text.muted">{ev.time}</Typography>}
                                />
                            </ListItem>
                        ))}
                    </List>
                </Box>
            </Box>
        </Box>
    );
}
