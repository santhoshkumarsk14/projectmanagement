import { useState } from 'react';
import {
    Box, Typography, Grid, Card, CardContent, Chip,
    Button, IconButton, TextField, InputAdornment,
    MenuItem, Divider, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, Paper, Avatar,
    LinearProgress, Stack, Tooltip, Badge, List, ListItem, ListItemButton, ListItemText
} from '@mui/material';
import {
    BugReport, Search, Add, FilterList, Warning,
    CheckCircle, AccessTime, BugReportOutlined,
    Sort, FilterAlt, FileDownload, MoreVert,
    FlashOn, ErrorOutline, Assignment, Psychology,
    Terminal, Hub, Speed, Security
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

const BUGS = [
    { id: 'BUG-1024', title: 'Payment processing infinite loading', tenant: 'Titan Structures', severity: 'CRITICAL', status: 'IN_PROGRESS', reporter: 'User A', assignedTo: 'Marcus Wright', timeOpen: '4h', impact: '$12k/h' },
    { id: 'BUG-1025', title: 'Mobile menu overlap on iOS', tenant: 'Global Build', severity: 'MEDIUM', status: 'OPEN', reporter: 'QA Elena', assignedTo: 'Sarah Chen', timeOpen: '1d 2h', impact: 'UX Only' },
    { id: 'BUG-1026', title: 'API timeout on huge reports', tenant: 'Skyline Const', severity: 'HIGH', status: 'OPEN', reporter: 'User B', assignedTo: 'Marcus Wright', timeOpen: '12h', impact: 'Data Reg' },
    { id: 'BUG-1027', title: 'CSV Export date formatting', tenant: 'Nexus Infra', severity: 'LOW', status: 'RESOLVED', reporter: 'User C', assignedTo: 'David Kim', timeOpen: '3d', impact: 'Minor' },
    { id: 'BUG-1028', title: 'Auth token expiry issue', tenant: 'Titan Structures', severity: 'HIGH', status: 'IN_PROGRESS', reporter: 'System', assignedTo: 'Marcus Wright', timeOpen: '1h', impact: 'Security' },
    { id: 'BUG-1029', title: 'Webhook retry loop error', tenant: 'BuildRight', severity: 'CRITICAL', status: 'OPEN', reporter: 'Auto', assignedTo: 'Maya G.', timeOpen: '20m', impact: 'API Lock' },
];

const SEVERITY_UI = {
    CRITICAL: { color: '#EF4444', bg: '#FEE2E2', icon: ErrorOutline },
    HIGH: { color: '#F59E0B', bg: '#FEF3C7', icon: Warning },
    MEDIUM: { color: '#3B82F6', bg: '#DBEAFE', icon: AccessTime },
    LOW: { color: '#10B981', bg: '#D1FAE5', icon: CheckCircle }
};

export default function BugTrackerPage() {
    const [selectedId, setSelectedId] = useState('BUG-1024');
    const selectedBug = BUGS.find(b => b.id === selectedId) || BUGS[0];

    return (
        <Box sx={{
            height: 'calc(100vh - 64px)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
        }}>
            {/* ── Top Metric Ribbon ─────────────────────────────────── */}
            <Box sx={{
                p: 1.5, px: 3,
                bgcolor: 'var(--color-surface)',
                borderBottom: '1px solid var(--color-border)',
                display: 'flex',
                alignItems: 'center',
                gap: 4
            }}>
                <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <BugReport sx={{ color: 'var(--color-primary)', fontSize: 18 }} />
                        <Typography variant="overline" sx={{ fontWeight: 900, color: 'var(--color-primary)' }}>DEFECT SHARD</Typography>
                    </Box>
                    <Typography variant="h6" fontWeight={900}>Bug Console</Typography>
                </Box>

                <Divider orientation="vertical" flexItem sx={{ my: 1 }} />

                <Stack direction="row" spacing={4} sx={{ flex: 1 }}>
                    <Box>
                        <Typography variant="caption" fontWeight={800} color="error.main" display="block">UNRESOLVED CRITICAL</Typography>
                        <Typography variant="h5" fontWeight={900}>04 <Typography component="span" variant="caption" color="text.secondary">/ 14% SLA</Typography></Typography>
                    </Box>
                    <Box>
                        <Typography variant="caption" fontWeight={800} color="text.secondary" display="block">AVG RESOLUTION</Typography>
                        <Typography variant="h5" fontWeight={900}>2.4h <Typography component="span" variant="caption" color="success.main">-12%</Typography></Typography>
                    </Box>
                    <Box>
                        <Typography variant="caption" fontWeight={800} color="text.secondary" display="block">REVENUE AT RISK</Typography>
                        <Typography variant="h5" fontWeight={900}>$142.5k</Typography>
                    </Box>
                </Stack>

                <Stack direction="row" spacing={1.5}>
                    <Button size="small" variant="outlined" startIcon={<FileDownload />} sx={{ fontWeight: 700, textTransform: 'none' }}>Export CSV</Button>
                    <Button size="small" variant="contained" startIcon={<Add />} sx={{ fontWeight: 800, textTransform: 'none', px: 3 }}>Report Bug</Button>
                </Stack>
            </Box>

            {/* ── Split Layout ────────────────────────────────────────── */}
            <Box sx={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

                {/* ── Left Sidebar: Advanced Filtering ── */}
                <Box sx={{
                    width: 240,
                    bgcolor: 'var(--color-bg)',
                    borderRight: '1px solid var(--color-border)',
                    p: 2
                }}>
                    <Typography variant="caption" fontWeight={900} color="text.secondary" sx={{ mb: 2, display: 'block' }}>FILTER BY SEVERITY</Typography>
                    <Stack spacing={0.5} sx={{ mb: 4 }}>
                        {Object.entries(SEVERITY_UI).map(([key, config]) => (
                            <ListItemButton key={key} sx={{ borderRadius: 'var(--radius-sm)', py: 0.5 }}>
                                <config.icon sx={{ fontSize: 16, color: config.color, mr: 1.5 }} />
                                <ListItemText primary={<Typography variant="body2" fontWeight={700}>{key}</Typography>} />
                                <Typography variant="caption" fontWeight={800}>4</Typography>
                            </ListItemButton>
                        ))}
                    </Stack>

                    <Typography variant="caption" fontWeight={900} color="text.secondary" sx={{ mb: 2, display: 'block' }}>TENANT IMPACT</Typography>
                    <Stack spacing={1}>
                        <Paper sx={{ p: 1, border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', bgcolor: 'var(--color-surface)' }}>
                            <Typography variant="caption" fontWeight={800} display="block">Titan Structures</Typography>
                            <LinearProgress variant="determinate" value={80} color="error" sx={{ height: 2, mt: 0.5 }} />
                        </Paper>
                        <Paper sx={{ p: 1, border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', bgcolor: 'var(--color-surface)' }}>
                            <Typography variant="caption" fontWeight={800} display="block">Global Build</Typography>
                            <LinearProgress variant="determinate" value={30} sx={{ height: 2, mt: 0.5 }} />
                        </Paper>
                    </Stack>
                </Box>

                {/* ── Center: Table View ── */}
                <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', bgcolor: 'var(--color-surface)' }}>
                    <Box sx={{ p: 2, borderBottom: '1px solid var(--color-border)', display: 'flex', gap: 2 }}>
                        <TextField
                            size="small"
                            fullWidth
                            placeholder="Locate issue by ID, Title or Hash..."
                            InputProps={{
                                startAdornment: <Search sx={{ fontSize: 18, mr: 1, color: 'text.secondary' }} />,
                                sx: { borderRadius: 'var(--radius-md)', bgcolor: 'var(--color-bg)', fontWeight: 600 }
                            }}
                        />
                        <IconButton><Sort /></IconButton>
                    </Box>

                    <TableContainer sx={{ flex: 1, overflowY: 'auto' }}>
                        <Table stickyHeader size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 900, bgcolor: 'var(--color-bg)', fontSize: '0.7rem' }}>ID</TableCell>
                                    <TableCell sx={{ fontWeight: 900, bgcolor: 'var(--color-bg)', fontSize: '0.7rem' }}>TITLE / SUMMARY</TableCell>
                                    <TableCell sx={{ fontWeight: 900, bgcolor: 'var(--color-bg)', fontSize: '0.7rem' }}>SEVERITY</TableCell>
                                    <TableCell sx={{ fontWeight: 900, bgcolor: 'var(--color-bg)', fontSize: '0.7rem' }}>STATUS</TableCell>
                                    <TableCell sx={{ fontWeight: 900, bgcolor: 'var(--color-bg)', fontSize: '0.7rem' }}>IMPACT</TableCell>
                                    <TableCell sx={{ fontWeight: 900, bgcolor: 'var(--color-bg)', fontSize: '0.7rem' }}>OWNER</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {BUGS.map((bug) => (
                                    <TableRow
                                        key={bug.id}
                                        hover
                                        selected={selectedId === bug.id}
                                        onClick={() => setSelectedId(bug.id)}
                                        sx={{
                                            cursor: 'pointer',
                                            '&.Mui-selected': { bgcolor: 'rgba(225, 29, 72, 0.04)' }
                                        }}
                                    >
                                        <TableCell sx={{ fontFamily: 'var(--font-mono)', fontWeight: 800, fontSize: '0.75rem' }}>{bug.id}</TableCell>
                                        <TableCell>
                                            <Typography variant="body2" fontWeight={800}>{bug.title}</Typography>
                                            <Typography variant="caption" color="text.secondary" fontWeight={600}>{bug.tenant}</Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: SEVERITY_UI[bug.severity].color }} />
                                                <Typography variant="caption" fontWeight={900}>{bug.severity}</Typography>
                                            </Box>
                                        </TableCell>
                                        <TableCell>
                                            <Chip label={bug.status.replace('_', ' ')} size="small" sx={{ fontWeight: 900, fontSize: '0.6rem', height: 20 }} variant="outlined" />
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="caption" fontWeight={900} color={bug.impact.startsWith('$') ? 'error.main' : 'text.secondary'}>
                                                {bug.impact}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Avatar sx={{ width: 24, height: 24, fontSize: '0.65rem', bgcolor: 'var(--color-primary)', fontWeight: 900 }}>{bug.assignedTo[0]}</Avatar>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Box>

                {/* ── Right: Bug Insight / Inspector ── */}
                <Box sx={{
                    width: 320,
                    borderLeft: '1px solid var(--color-border)',
                    bgcolor: 'var(--color-bg)',
                    display: 'flex',
                    flexDirection: 'column',
                    overflowY: 'auto',
                    p: 2.5
                }}>
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={selectedBug.id}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.2 }}
                        >
                            <Box sx={{ mb: 4 }}>
                                <Typography variant="caption" fontWeight={900} color="var(--color-primary)" sx={{ mb: 1, display: 'block' }}>DEBUG SESSION</Typography>
                                <Typography variant="h6" fontWeight={900} sx={{ lineHeight: 1.2, mb: 1 }}>{selectedBug.id}: {selectedBug.title}</Typography>
                                <Typography variant="body2" color="text.secondary" fontWeight={600}>Reported by {selectedBug.reporter} • {selectedBug.timeOpen} ago</Typography>
                            </Box>

                            <Stack spacing={2} sx={{ mb: 4 }}>
                                <Card variant="outlined" sx={{ bgcolor: 'var(--color-surface)' }}>
                                    <CardContent sx={{ p: 2 }}>
                                        <Typography variant="caption" fontWeight={800} sx={{ mb: 1.5, display: 'block' }}>SLA COMPLIANCE</Typography>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                            <Typography variant="caption" fontWeight={700}>Time Reamining</Typography>
                                            <Typography variant="caption" fontWeight={900} color="error.main">12m 40s</Typography>
                                        </Box>
                                        <LinearProgress variant="determinate" value={92} color="error" sx={{ height: 6, borderRadius: 3 }} />
                                    </CardContent>
                                </Card>

                                <Card variant="outlined" sx={{ bgcolor: 'var(--color-surface)' }}>
                                    <CardContent sx={{ p: 2 }}>
                                        <Typography variant="caption" fontWeight={800} sx={{ mb: 1.5, display: 'block' }}>REVENUE AT RISK</Typography>
                                        <Typography variant="h4" fontWeight={900}>{selectedBug.impact}</Typography>
                                        <Typography variant="caption" color="text.secondary" fontWeight={600}>Based on tenant tier MRR</Typography>
                                    </CardContent>
                                </Card>
                            </Stack>

                            <Typography variant="caption" fontWeight={900} sx={{ mb: 2, display: 'block' }}>QUICK ACTIONS</Typography>
                            <Stack spacing={1}>
                                <Button variant="contained" fullWidth startIcon={<Psychology />} sx={{ textTransform: 'none', fontWeight: 800 }}>AI Root Cause Analysis</Button>
                                <Button variant="outlined" fullWidth startIcon={<Terminal />} sx={{ textTransform: 'none', fontWeight: 700 }}>Inspect Stack Trace</Button>
                                <Button variant="outlined" fullWidth startIcon={<Assignment />} sx={{ textTransform: 'none', fontWeight: 700 }}>Reassign Ticket</Button>
                            </Stack>

                            <Divider sx={{ my: 4 }} />

                            <Box sx={{ p: 2, bgcolor: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)' }}>
                                <Typography variant="caption" fontWeight={900} color="text.secondary" display="block" sx={{ mb: 1.5 }}>RECENT ACTIVITY</Typography>
                                <Stack spacing={1.5}>
                                    {[
                                        { action: 'Severity upgraded', time: '5m', user: 'System' },
                                        { action: 'Comment added', time: '14m', user: 'Marcus' },
                                    ].map((act, i) => (
                                        <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <Typography variant="caption" fontWeight={700}>{act.action}</Typography>
                                            <Typography variant="caption" fontWeight={600} color="text.muted">{act.time}</Typography>
                                        </Box>
                                    ))}
                                </Stack>
                            </Box>
                        </motion.div>
                    </AnimatePresence>
                </Box>
            </Box>
        </Box>
    );
}
