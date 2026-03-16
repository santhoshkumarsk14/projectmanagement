import { useState } from 'react';
import {
    Box, Typography, Grid, Card, CardContent, Chip,
    Button, IconButton, Stack, Paper, Divider,
    Avatar, LinearProgress, List, ListItem, ListItemButton,
    ListItemText, ListItemIcon, Badge, Tooltip
} from '@mui/material';
import {
    Public, Add, MoreVert, AutoMode, History,
    CheckCircle, ErrorOutline, CloudDone, NewReleases,
    BugReport, Star, NotificationsActive, Schedule,
    RocketLaunch, Terminal, Lan, Hub, Speed, AutoFixHigh,
    FlashOn, SettingsBackupRestore, OpenInNew
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

const RELEASES = [
    { version: 'v1.4.0', name: 'Logistics Core', date: '2026-02-20', status: 'STABLE', features: 12, bugs: 4, drift: '0%', health: 100 },
    { version: 'v1.3.5', name: 'Hotfix Security', date: '2026-02-12', status: 'STABLE', features: 0, bugs: 22, drift: '0%', health: 98 },
    { version: 'v1.3.0', name: 'Finance Hub', date: '2026-01-28', status: 'STABLE', features: 8, bugs: 12, drift: '2%', health: 95 },
    { version: 'v1.2.0', name: 'Beta Baseline', date: '2026-01-10', status: 'ARCHIVED', features: 15, bugs: 8, drift: '5%', health: 88 },
];

export default function ReleaseManagerPage() {
    const [selectedVer, setSelectedVer] = useState(RELEASES[0]);

    return (
        <Box sx={{
            height: 'calc(100vh - 64px)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
        }}>
            {/* ── Deployment Command Ribbon ── */}
            <Box sx={{
                p: 2, px: 3,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                bgcolor: 'var(--color-surface)',
                borderBottom: '1px solid var(--color-border)'
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ p: 1, bgcolor: 'var(--color-primary)', borderRadius: 'var(--radius-sm)' }}>
                        <RocketLaunch sx={{ color: '#fff', fontSize: 20 }} />
                    </Box>
                    <Box>
                        <Typography variant="overline" sx={{ fontWeight: 900, lineHeight: 1, display: 'block', mb: 0.5, color: 'var(--color-primary)' }}>DEPLOYMENT OPS</Typography>
                        <Typography variant="h6" fontWeight={900} sx={{ lineHeight: 1 }}>Release Manager</Typography>
                    </Box>
                </Box>

                <Box sx={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                    <Box>
                        <Typography variant="caption" fontWeight={900} color="text.secondary" display="block">CURRENT STABLE</Typography>
                        <Typography variant="body2" fontWeight={900} color="success.main">v1.4.0 (99.9% HEALTH)</Typography>
                    </Box>
                    <Divider orientation="vertical" flexItem sx={{ my: 1 }} />
                    <Box>
                        <Typography variant="caption" fontWeight={900} color="text.secondary" display="block">PENDING CANDIDATE</Typography>
                        <Typography variant="body2" fontWeight={900} color="primary.main">v1.5.0-rc.4</Typography>
                    </Box>
                </Box>

                <Stack direction="row" spacing={1.5}>
                    <Button variant="outlined" startIcon={<History />} sx={{ fontWeight: 800, textTransform: 'none' }}>Global Rollback</Button>
                    <Button variant="contained" startIcon={<Add />} sx={{ fontWeight: 800, textTransform: 'none' }}>Stage Release</Button>
                </Stack>
            </Box>

            <Box sx={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
                {/* ── Version Library ── */}
                <Box sx={{
                    width: 320,
                    borderRight: '1px solid var(--color-border)',
                    p: 1.5,
                    bgcolor: 'var(--color-bg)',
                    display: 'flex',
                    flexDirection: 'column'
                }}>
                    <Typography variant="caption" fontWeight={900} color="text.secondary" sx={{ p: 1, display: 'block' }}>VERSION REPOSITORY</Typography>
                    <List disablePadding sx={{ flex: 1, overflowY: 'auto' }}>
                        {RELEASES.map((rel) => (
                            <ListItem key={rel.version} disablePadding sx={{ mb: 0.5 }}>
                                <ListItemButton
                                    selected={selectedVer.version === rel.version}
                                    onClick={() => setSelectedVer(rel)}
                                    sx={{
                                        borderRadius: 'var(--radius-md)',
                                        border: selectedVer.version === rel.version ? '1px solid var(--color-primary)' : '1px solid transparent',
                                        '&.Mui-selected': { bgcolor: 'var(--color-primary-faded)' }
                                    }}
                                >
                                    <ListItemText
                                        primary={
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <Typography variant="body2" fontWeight={900}>{rel.version}</Typography>
                                                <Chip label={rel.status} size="small" sx={{ height: 16, fontSize: '0.55rem', fontWeight: 900 }} />
                                            </Box>
                                        }
                                        secondary={
                                            <Typography variant="caption" color="text.secondary" fontWeight={600}>{rel.name}</Typography>
                                        }
                                    />
                                    <Box sx={{ textAlign: 'right', ml: 2 }}>
                                        <Typography variant="caption" fontWeight={900} color={rel.health > 95 ? 'success.main' : 'warning.main'}>
                                            {rel.health}%
                                        </Typography>
                                    </Box>
                                </ListItemButton>
                            </ListItem>
                        ))}
                    </List>
                </Box>

                {/* ── Center: Inspector ── */}
                <Box sx={{ flex: 1, p: 3, overflowY: 'auto', bgcolor: 'var(--color-surface)' }}>
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={selectedVer.version}
                            initial={{ opacity: 0, x: 10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                            transition={{ duration: 0.2 }}
                        >
                            <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <Box>
                                    <Typography variant="h4" fontWeight={900} sx={{ letterSpacing: '-0.02em' }}>{selectedVer.version}</Typography>
                                    <Typography variant="body1" color="text.secondary" fontWeight={600}>{selectedVer.name}</Typography>
                                </Box>
                                <Stack direction="row" spacing={1}>
                                    <Button variant="outlined" size="small" startIcon={<OpenInNew />} sx={{ fontWeight: 800 }}>Release Notes</Button>
                                    <Button variant="outlined" size="small" color="error" startIcon={<SettingsBackupRestore />} sx={{ fontWeight: 800 }}>Rollback</Button>
                                </Stack>
                            </Box>

                            <Grid container spacing={3}>
                                <Grid item xs={12} md={4}>
                                    <Card variant="outlined">
                                        <CardContent sx={{ p: 2 }}>
                                            <Typography variant="caption" fontWeight={900} color="text.secondary">FUNCTIONAL DELTA</Typography>
                                            <Box sx={{ mt: 2, display: 'flex', gap: 4 }}>
                                                <Box>
                                                    <Typography variant="h5" fontWeight={900} color="primary.main">{selectedVer.features}</Typography>
                                                    <Typography variant="caption" fontWeight={700}>SHIPPED PROPS</Typography>
                                                </Box>
                                                <Box>
                                                    <Typography variant="h5" fontWeight={900} color="warning.main">{selectedVer.bugs}</Typography>
                                                    <Typography variant="caption" fontWeight={700}>PATCHED VULNS</Typography>
                                                </Box>
                                            </Box>
                                        </CardContent>
                                    </Card>
                                </Grid>
                                <Grid item xs={12} md={4}>
                                    <Card variant="outlined">
                                        <CardContent sx={{ p: 2 }}>
                                            <Typography variant="caption" fontWeight={900} color="text.secondary">STABILITY METRIC</Typography>
                                            <Box sx={{ mt: 2 }}>
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                                    <Typography variant="caption" fontWeight={800}>CRASH-FREE RATE</Typography>
                                                    <Typography variant="caption" fontWeight={900}>{selectedVer.health}%</Typography>
                                                </Box>
                                                <LinearProgress variant="determinate" value={selectedVer.health} sx={{ height: 4, borderRadius: 2 }} />
                                            </Box>
                                        </CardContent>
                                    </Card>
                                </Grid>
                                <Grid item xs={12} md={4}>
                                    <Card variant="outlined">
                                        <CardContent sx={{ p: 2 }}>
                                            <Typography variant="caption" fontWeight={900} color="text.secondary">SCHEMA DRIFT</Typography>
                                            <Box sx={{ mt: 2 }}>
                                                <Typography variant="h5" fontWeight={900} color={selectedVer.drift === '0%' ? 'success.main' : 'error.main'}>
                                                    {selectedVer.drift}
                                                </Typography>
                                                <Typography variant="caption" fontWeight={700}>DATA COMPLIANCE</Typography>
                                            </Box>
                                        </CardContent>
                                    </Card>
                                </Grid>

                                <Grid item xs={12}>
                                    <Paper variant="outlined" sx={{ p: 2, bgcolor: 'var(--color-bg)' }}>
                                        <Typography variant="caption" fontWeight={900} display="block" sx={{ mb: 2 }}>COMMIT MANIFEST</Typography>
                                        <Stack spacing={1}>
                                            {[
                                                { id: 'sh-a4f12', msg: 'Merge Logistics Core into Mainline', author: 'm.wright' },
                                                { id: 'sh-b9d21', msg: 'Refactor Billing Shard for Tiering', author: 's.chen' },
                                                { id: 'sh-c2e88', msg: 'Security: Fix JWT Rotation Policy', author: 'm.wright' },
                                            ].map((commit, i) => (
                                                <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1, borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                                                    <Box sx={{ display: 'flex', gap: 2 }}>
                                                        <Typography variant="caption" sx={{ fontFamily: 'var(--font-mono)', bgcolor: 'rgba(0,0,0,0.05)', px: 0.5, borderRadius: 0.5 }}>{commit.id}</Typography>
                                                        <Typography variant="body2" fontWeight={600}>{commit.msg}</Typography>
                                                    </Box>
                                                    <Typography variant="caption" color="text.secondary">{commit.author}</Typography>
                                                </Box>
                                            ))}
                                        </Stack>
                                    </Paper>
                                </Grid>
                            </Grid>
                        </motion.div>
                    </AnimatePresence>
                </Box>

                {/* ── Right: CI/CD Pipeline ── */}
                <Box sx={{
                    width: 340,
                    borderLeft: '1px solid var(--color-border)',
                    bgcolor: 'var(--color-bg)',
                    p: 2.5,
                    overflowY: 'auto'
                }}>
                    <Typography variant="caption" fontWeight={900} color="text.secondary" sx={{ mb: 3, display: 'block' }}>CI/CD PIPELINE STATUS</Typography>

                    <Stack spacing={2.5}>
                        {[
                            { step: 'Core Build & Lint', status: 'SUCCESS', time: '1m 24s' },
                            { step: 'Integration Tests', status: 'SUCCESS', time: '4m 12s' },
                            { step: 'Docker Sharding', status: 'RUNNING', time: 'Active' },
                            { step: 'Canary Push (EU)', status: 'WAITING', time: 'Pending' },
                        ].map((step, i) => (
                            <Box key={i} sx={{ position: 'relative', pl: 3 }}>
                                <Box sx={{
                                    position: 'absolute', left: 0, top: 4, width: 8, height: 8,
                                    borderRadius: '50%', bgcolor: step.status === 'SUCCESS' ? 'success.main' : step.status === 'RUNNING' ? 'primary.main' : 'text.muted'
                                }} />
                                {i < 3 && <Box sx={{ position: 'absolute', left: 3.5, top: 12, width: 1, height: 20, bgcolor: 'var(--color-border)' }} />}
                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Typography variant="body2" fontWeight={800}>{step.step}</Typography>
                                    <Typography variant="caption" fontWeight={900}>{step.time}</Typography>
                                </Box>
                                <Typography variant="caption" color="text.secondary" fontWeight={700}>{step.status}</Typography>
                            </Box>
                        ))}
                    </Stack>

                    <Divider sx={{ my: 4 }} />

                    <Box sx={{ p: 2, bgcolor: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)' }}>
                        <Typography variant="caption" fontWeight={900} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                            <NotificationsActive sx={{ fontSize: 14 }} /> AUTO-ROLLOUT RULES
                        </Typography>
                        <Stack spacing={1.5}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant="caption" fontWeight={700}>Health Threshold</Typography>
                                <Typography variant="caption" fontWeight={900}>&gt;99.8%</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant="caption" fontWeight={700}>Canary Scope</Typography>
                                <Typography variant="caption" fontWeight={900}>5% Nodes</Typography>
                            </Box>
                            <Button fullWidth variant="outlined" size="small" startIcon={<AutoFixHigh />} sx={{ mt: 1, fontWeight: 800, textTransform: 'none' }}>Config Pipelines</Button>
                        </Stack>
                    </Box>

                    <Box sx={{ mt: 4, p: 4, textAlign: 'center', opacity: 0.5 }}>
                        <Hub sx={{ fontSize: 40, mb: 1 }} />
                        <Typography variant="caption" fontWeight={800} display="block">INFRASTRUCTURE SYNCED</Typography>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}
