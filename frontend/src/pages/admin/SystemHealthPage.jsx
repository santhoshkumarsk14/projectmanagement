import { useState, useEffect } from 'react';
import {
    Box, Typography, Grid, Card, CardContent, Chip,
    Button, IconButton, Stack, Paper, Divider,
    LinearProgress, CircularProgress, Tooltip,
    Table, TableBody, TableCell, TableHead, TableRow, TableContainer
} from '@mui/material';
import {
    MonitorHeart, Speed, Storage, Dns, Hub, Security,
    CheckCircle, Warning, ErrorOutline, Terminal,
    Refresh, CloudQueue, Lan, Sensors, FlashOn,
    Memory, Analytics, Bolt, Visibility
} from '@mui/icons-material';
import { motion } from 'framer-motion';

const LivePulseIndicator = ({ color }) => (
    <Box sx={{ position: 'relative', width: 12, height: 12 }}>
        <Box sx={{
            position: 'absolute', width: '100%', height: '100%',
            borderRadius: '50%', bgcolor: color, opacity: 0.6,
            animation: 'pulse 1.5s infinite ease-in-out'
        }} />
        <Box sx={{
            position: 'absolute', width: '100%', height: '100%',
            borderRadius: '50%', bgcolor: color, zIndex: 1
        }} />
    </Box>
);

const MetricBox = ({ label, value, color, icon: Icon }) => (
    <Box sx={{ flex: 1, minWidth: 200 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <Icon sx={{ fontSize: 16, color: 'text.secondary' }} />
            <Typography variant="caption" fontWeight={800} color="text.secondary">{label.toUpperCase()}</Typography>
        </Box>
        <Typography variant="h4" fontWeight={900} sx={{ fontFamily: 'var(--font-mono)' }}>{value}</Typography>
        <Box sx={{ width: '100%', mt: 1 }}>
            <LinearProgress variant="determinate" value={parseFloat(value)} sx={{ height: 2, bgcolor: 'rgba(0,0,0,0.05)', '& .MuiLinearProgress-bar': { bgcolor: color } }} />
        </Box>
    </Box>
);

export default function SystemHealthPage() {
    return (
        <Box sx={{
            height: 'calc(100vh - 64px)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            p: 2,
            gap: 2
        }}>
            {/* ── Top Header & Global Status ────────────────────────── */}
            <Box sx={{
                p: 2, px: 3,
                bgcolor: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-lg)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                    <Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                            <LivePulseIndicator color="#10B981" />
                            <Typography variant="overline" sx={{ fontWeight: 900, color: '#10B981' }}>SYSTEM STABLE</Typography>
                        </Box>
                        <Typography variant="h5" fontWeight={900}>Engine Telemetry</Typography>
                    </Box>
                    <Divider orientation="vertical" flexItem sx={{ mx: 2 }} />
                    <MetricBox label="Global CPU" value="14.2%" color="#10B981" icon={Memory} />
                    <MetricBox label="Network In" value="128MB/s" color="#3B82F6" icon={Lan} />
                    <MetricBox label="DB Latency" value="12ms" color="#8B5CF6" icon={Bolt} />
                </Box>
                <Stack direction="row" spacing={1.5}>
                    <Button variant="outlined" startIcon={<Refresh />} sx={{ fontWeight: 800, textTransform: 'none' }}>Re-Sync Clusters</Button>
                    <Button variant="contained" startIcon={<Terminal />} sx={{ fontWeight: 800, textTransform: 'none', bgcolor: '#000', '&:hover': { bgcolor: '#1a1a1a' } }}>System Terminal</Button>
                </Stack>
            </Box>

            {/* ── Middle: Node Grid & Live Visualization ────────────── */}
            <Box sx={{ flex: 1, display: 'flex', gap: 2, overflow: 'hidden' }}>

                {/* ── Cluster Nodes (Density Optimized) ── */}
                <Box sx={{ flex: 2, display: 'flex', flexDirection: 'column', gap: 2, overflowY: 'auto', pr: 1 }}>
                    <Typography variant="caption" fontWeight={900} color="text.secondary">CLUSTER ARCHITECTURE [7 NODES]</Typography>
                    <Grid container spacing={2}>
                        {[
                            { name: 'Node-US-East-1', status: 'Healthy', cpu: 12, ram: 45, load: 'Low' },
                            { name: 'Node-US-East-2', status: 'Healthy', cpu: 18, ram: 52, load: 'Low' },
                            { name: 'Node-EU-West-1', status: 'Warning', cpu: 82, ram: 88, load: 'High' },
                            { name: 'Node-AP-South-1', status: 'Healthy', cpu: 25, ram: 30, load: 'Low' },
                            { name: 'Redis-Primary', status: 'Healthy', cpu: 8, ram: 12, load: 'Optimal' },
                            { name: 'DB-Secondary', status: 'Healthy', cpu: 32, ram: 28, load: 'Medium' },
                        ].map((node, i) => (
                            <Grid item xs={12} sm={6} md={4} key={i}>
                                <Card sx={{ border: '1px solid var(--color-border)', boxShadow: 'none' }}>
                                    <Box sx={{ p: 1.5, borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between' }}>
                                        <Typography variant="overline" fontSize="0.6rem" fontWeight={900}>{node.name}</Typography>
                                        <Chip label={node.status} size="small" variant="outlined" sx={{ height: 16, fontSize: '0.55rem', fontWeight: 900, color: node.status === 'Healthy' ? '#10B981' : '#F59E0B' }} />
                                    </Box>
                                    <CardContent sx={{ p: 2, pt: 1 }}>
                                        <Stack spacing={1}>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <Typography variant="caption" color="text.secondary">PROCESSOR</Typography>
                                                <Typography variant="caption" fontWeight={900} sx={{ fontFamily: 'var(--font-mono)' }}>{node.cpu}%</Typography>
                                            </Box>
                                            <LinearProgress variant="determinate" value={node.cpu} sx={{ height: 3, borderRadius: 1.5, '& .MuiLinearProgress-bar': { bgcolor: node.cpu > 70 ? 'error.main' : 'primary.main' } }} />
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <Typography variant="caption" color="text.secondary">MEMORY</Typography>
                                                <Typography variant="caption" fontWeight={900} sx={{ fontFamily: 'var(--font-mono)' }}>{node.ram}%</Typography>
                                            </Box>
                                            <LinearProgress variant="determinate" value={node.ram} sx={{ height: 3, borderRadius: 1.5 }} />
                                        </Stack>
                                    </CardContent>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>

                    <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid var(--color-border)', mt: 1 }}>
                        <Box sx={{ p: 2, borderBottom: '1px solid var(--color-border)' }}>
                            <Typography variant="caption" fontWeight={900}>SCHEDULED BACKGROUND JOBS</Typography>
                        </Box>
                        <Table size="small">
                            <TableBody>
                                {[
                                    { job: 'Daily Billing Engine', status: 'Ready', next: '12:00:00Z', shard: 'Financials-S1' },
                                    { job: 'S3 Sync & Cleanup', status: 'Running', next: 'Continuous', shard: 'Core-S0' },
                                    { job: 'Auth Audit Hook', status: 'Ready', next: '00:00:00Z', shard: 'Security-S1' },
                                ].map((row, i) => (
                                    <TableRow key={i}>
                                        <TableCell sx={{ fontWeight: 800, fontSize: '0.75rem' }}>{row.job}</TableCell>
                                        <TableCell><Chip label={row.status} size="small" variant="outlined" sx={{ fontSize: '0.6rem', fontWeight: 900 }} /></TableCell>
                                        <TableCell sx={{ fontSize: '0.7rem', color: 'text.secondary' }}>{row.next}</TableCell>
                                        <TableCell sx={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)' }}>{row.shard}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Box>

                {/* ── Right Column: Alerts & Real-time Logs ── */}
                <Box sx={{
                    width: 380,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2
                }}>
                    <Card sx={{ border: '1px solid var(--color-border)', boxShadow: 'none' }}>
                        <CardContent sx={{ p: 2 }}>
                            <Typography variant="caption" fontWeight={900} color="error.main" sx={{ mb: 2, display: 'block' }}>ACTIVE INCIDENTS</Typography>
                            <Stack spacing={1}>
                                <Box sx={{ p: 1.5, bgcolor: '#FEE2E2', borderLeft: '4px solid #EF4444', borderRadius: 'var(--radius-sm)' }}>
                                    <Typography variant="body2" fontWeight={900}>Memory Leak Detection</Typography>
                                    <Typography variant="caption" color="error.main" display="block">Node-EU-West-1 reporting OOM threat</Typography>
                                </Box>
                                <Box sx={{ p: 1.5, bgcolor: '#FEF3C7', borderLeft: '4px solid #F59E0B', borderRadius: 'var(--radius-sm)' }}>
                                    <Typography variant="body2" fontWeight={900}>High Latency Warning</Typography>
                                    <Typography variant="caption" color="warning.main" display="block">DB shard replica lag exceeds 500ms</Typography>
                                </Box>
                            </Stack>
                        </CardContent>
                    </Card>

                    <Paper sx={{
                        flex: 1,
                        bgcolor: '#0E1117',
                        color: '#6EE7B7',
                        p: 2,
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.65rem',
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column',
                        border: '1px solid #30363D'
                    }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2, color: '#8B949E', borderBottom: '1px solid #30363D', pb: 1 }}>
                            <Typography variant="caption" fontWeight={900} sx={{ letterSpacing: '0.1em' }} fontSize="inherit">REAL-TIME PRODUCTION LOGS</Typography>
                            <Box sx={{ display: 'flex', gap: 1 }}>
                                <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: '#6EE7B7', animation: 'pulse 1s infinite' }} />
                                <Typography variant="caption" fontSize="inherit">LIVE</Typography>
                            </Box>
                        </Box>
                        <Box sx={{ flex: 1, overflowY: 'auto' }}>
                            <Typography sx={{ mb: 0.5 }}>[12:42:01] INFO  com.buildpro.core.auth - JWT Validated (Tenant: Titan)</Typography>
                            <Typography sx={{ mb: 0.5 }}>[12:42:04] WARN  com.buildpro.io.s3   - Retrying upload for artifact_012.pdf</Typography>
                            <Typography sx={{ mb: 0.5, color: '#FCA5A5' }}>[12:42:04] ERROR com.buildpro.db.pool  - Connection reset by peer (Node-EU)</Typography>
                            <Typography sx={{ mb: 0.5 }}>[12:42:08] INFO  com.buildpro.api.gw  - Request: POST /api/v1/projects (24ms)</Typography>
                            <Typography sx={{ mb: 0.5 }}>[12:42:12] INFO  com.buildpro.core.mq - Kafka Producer synced to partition [3]</Typography>
                            <Typography sx={{ mb: 0.5 }}>[12:42:15] INFO  com.buildpro.billing - Invoice generated #INV-2026-0045</Typography>
                            <Typography sx={{ mb: 0.5 }}>[12:42:18] INFO  com.buildpro.core.auth - JWT Validated (Tenant: Skyline)</Typography>
                            <Typography sx={{ mb: 0.5 }}>[12:42:20] INFO  com.buildpro.api.gw  - Request: GET /api/v1/tenants/status (4ms)</Typography>
                        </Box>
                    </Paper>
                </Box>
            </Box>
        </Box>
    );
}
