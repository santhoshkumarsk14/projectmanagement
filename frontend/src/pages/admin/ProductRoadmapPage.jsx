import { useState } from 'react';
import {
    Box, Typography, Grid, Card, CardContent, Chip,
    Button, IconButton, Stack, Paper, Divider,
    Avatar, LinearProgress, TextField, Dialog, DialogTitle,
    DialogContent, DialogActions, MenuItem, alpha
} from '@mui/material';
import {
    RocketLaunch, Add, MoreVert, ThumbUp,
    ChatBubbleOutline, Flag, Timer, CheckCircle,
    Lightbulb, History, Link, FilterList,
    TrendingUp, Groups, Dashboard, BarChart,
    Assessment, Insights, AutoGraph, Engineering
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

const STATUS_UI = {
    IDEA: { label: 'In Discovery', color: '#8B5CF6', icon: Lightbulb, bg: '#F5F3FF' },
    BACKLOG: { label: 'Ready for Dev', color: '#F59E0B', icon: Timer, bg: '#FFFBEB' },
    PROGRESS: { label: 'Developing', color: '#3B82F6', icon: RocketLaunch, bg: '#EFF6FF' },
    DONE: { label: 'Released', color: '#10B981', icon: CheckCircle, bg: '#F0FDF4' },
};

export default function ProductRoadmapPage() {
    const [selectedId, setSelectedId] = useState(1);
    const [view, setView] = useState('GRID');

    const roadmapItems = [
        { id: 1, title: 'Geofencing Core Implementation', description: 'Enterprise-grade location telemetry for automated workforce validation across global sites.', status: 'PROGRESS', priority: 'HIGH', votes: 142, category: 'Mobile', effort: 65, reach: 'Enterprise', impact: 'High', owner: 'Sarah Chen' },
        { id: 2, title: 'Multi-Tenant Auth Sharding', description: 'Next-gen identity isolation layers for hyper-scale organization scaling.', status: 'BACKLOG', priority: 'HIGH', votes: 89, category: 'Infra', effort: 20, reach: 'System', impact: 'Critical', owner: 'Marcus Wright' },
        { id: 3, title: 'CSV Mass Injection Engine', description: 'High-throughput data ingestion for transitioning legacy construction records.', status: 'IDEA', priority: 'MEDIUM', votes: 215, category: 'Ops', effort: 0, reach: 'SMB', impact: 'High', owner: 'Elena Rod.' },
        { id: 4, title: 'Dynamic Ledger Rendering', description: 'Real-time financial visualization engine for high-frequency billing cycles.', status: 'DONE', priority: 'LOW', votes: 64, category: 'Billing', effort: 100, reach: 'Global', impact: 'Medium', owner: 'Alex Rivera' }
    ];

    const selectedItem = roadmapItems.find(i => i.id === selectedId);

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: 'var(--color-bg)', p: { xs: 2, lg: 6 } }}>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>

                {/* ── Strategic Navigation Ribbon ── */}
                <Box sx={{ mb: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                    <Box>
                        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
                            <Box sx={{ p: 1, borderRadius: '12px', bgcolor: 'var(--color-primary)', color: '#fff' }}><RocketLaunch /></Box>
                            <Typography variant="overline" fontWeight={900} color="var(--color-primary)" sx={{ letterSpacing: '0.2em' }}>ENGINEERING PIPELINE</Typography>
                        </Stack>
                        <Typography variant="h3" fontWeight={900} sx={{ letterSpacing: '-0.04em' }}>Feature Foundry</Typography>
                    </Box>
                    <Stack direction="row" spacing={2}>
                        <Button variant="outlined" startIcon={<History />} sx={{ borderRadius: 'var(--radius-md)', fontWeight: 800, px: 4 }}>Sprint Archives</Button>
                        <Button variant="contained" startIcon={<Add />} sx={{ bgcolor: 'var(--color-text-primary)', borderRadius: 'var(--radius-md)', fontWeight: 900, px: 6, py: 1.5, '&:hover': { bgcolor: '#000' } }}>Propose Feature</Button>
                    </Stack>
                </Box>

                <Grid container spacing={6}>
                    {/* ── Board Layout (Breathable & Premium) ── */}
                    <Grid item xs={12} lg={4}>
                        <Typography variant="h6" fontWeight={900} sx={{ mb: 4, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            Active Trajectories <Chip label={roadmapItems.length} size="small" sx={{ fontWeight: 900 }} />
                        </Typography>
                        <Stack spacing={3}>
                            {roadmapItems.map((item) => (
                                <Card
                                    key={item.id}
                                    onClick={() => setSelectedId(item.id)}
                                    sx={{
                                        p: 3, borderRadius: 'var(--radius-lg)', cursor: 'pointer', transition: 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
                                        border: '1px solid',
                                        bgcolor: selectedId === item.id ? '#fff' : 'transparent',
                                        borderColor: selectedId === item.id ? alpha('#3B82F6', 0.2) : 'var(--color-border)',
                                        boxShadow: selectedId === item.id ? 'var(--shadow-lg)' : 'none',
                                        '&:hover': { transform: 'scale(1.02)', borderColor: 'var(--color-primary)' }
                                    }}
                                >
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                                        <Chip
                                            icon={<item.icon sx={{ fontSize: 14 }} />}
                                            label={STATUS_UI[item.status].label}
                                            size="small"
                                            sx={{ fontWeight: 800, bgcolor: STATUS_UI[item.status].bg, color: STATUS_UI[item.status].color }}
                                        />
                                        <Typography variant="caption" fontWeight={900} color="text.muted" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                            <ThumbUp sx={{ fontSize: 12 }} /> {item.votes}
                                        </Typography>
                                    </Box>
                                    <Typography variant="body1" fontWeight={900} sx={{ mb: 1 }}>{item.title}</Typography>
                                    <Typography variant="caption" color="text.muted" fontWeight={700} sx={{ display: 'block', mb: 3 }}>{item.reach.toUpperCase()} IMPACT • Q1 RELEASE</Typography>
                                    <LinearProgress variant="determinate" value={item.effort} sx={{ height: 6, borderRadius: 3, bgcolor: alpha(STATUS_UI[item.status].color, 0.1), '& .MuiLinearProgress-bar': { bgcolor: STATUS_UI[item.status].color } }} />
                                </Card>
                            ))}
                        </Stack>
                    </Grid>

                    {/* ── Spec Workspace (Content-Rich) ── */}
                    <Grid item xs={12} lg={8}>
                        <AnimatePresence mode="wait">
                            {selectedItem && (
                                <motion.div key={selectedItem.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                                    <Paper className="premium-card" sx={{ p: 6 }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 6 }}>
                                            <Box>
                                                <Typography variant="h4" fontWeight={900} sx={{ mb: 2 }}>{selectedItem.title}</Typography>
                                                <Stack direction="row" spacing={2} sx={{ mb: 1 }}>
                                                    <Chip label={selectedItem.category} variant="outlined" sx={{ fontWeight: 800, borderRadius: '8px' }} />
                                                    <Chip label={`${selectedItem.priority} PRIORITY`} sx={{ fontWeight: 900, bgcolor: alpha('#EF4444', 0.1), color: '#EF4444' }} />
                                                </Stack>
                                            </Box>
                                            <Avatar sx={{ width: 56, height: 56, bgcolor: alpha(STATUS_UI[selectedItem.status].color, 0.1), color: STATUS_UI[selectedItem.status].color, border: `2px solid ${alpha(STATUS_UI[selectedItem.status].color, 0.2)}` }}>
                                                <STATUS_UI[selectedItem.status].icon sx={{ fontSize: 32 }} />
                                            </Avatar>
                                        </Box>

                                        <Typography variant="h6" fontWeight={800} sx={{ mb: 2 }}>Strategic Rationale</Typography>
                                        <Typography variant="body1" color="text.secondary" sx={{ mb: 6, lineHeight: 1.8, fontSize: '1.1rem' }}>
                                            {selectedItem.description} By integrating this functionality, we address critical feedback from over **200+ Enterprise clients** who require verifiable site telemetry for payroll accuracy.
                                        </Typography>

                                        <Divider sx={{ mb: 6, borderStyle: 'dashed' }} />

                                        <Grid container spacing={4} sx={{ mb: 6 }}>
                                            <Grid item xs={12} md={4}>
                                                <Box sx={{ p: 3, bgcolor: 'var(--color-bg)', borderRadius: 'var(--radius-md)' }}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                                        <Insights sx={{ fontSize: 18, color: 'var(--color-primary)' }} />
                                                        <Typography variant="caption" fontWeight={900} color="text.muted">MARKET REACH</Typography>
                                                    </Box>
                                                    <Typography variant="h5" fontWeight={900}>{selectedItem.reach}</Typography>
                                                    <Typography variant="caption" fontWeight={700}>System-wide Adoption</Typography>
                                                </Box>
                                            </Grid>
                                            <Grid item xs={12} md={4}>
                                                <Box sx={{ p: 3, bgcolor: 'var(--color-bg)', borderRadius: 'var(--radius-md)' }}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                                        <AutoGraph sx={{ fontSize: 18, color: 'var(--color-success)' }} />
                                                        <Typography variant="caption" fontWeight={900} color="text.muted">COMMERCIAL IMPACT</Typography>
                                                    </Box>
                                                    <Typography variant="h5" fontWeight={900} color="var(--color-success)">{selectedItem.impact}</Typography>
                                                    <Typography variant="caption" fontWeight={700}>Retention & Upsell Priority</Typography>
                                                </Box>
                                            </Grid>
                                            <Grid item xs={12} md={4}>
                                                <Box sx={{ p: 3, bgcolor: 'var(--color-bg)', borderRadius: 'var(--radius-md)' }}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                                        <Engineering sx={{ fontSize: 18, color: 'var(--color-warning)' }} />
                                                        <Typography variant="caption" fontWeight={900} color="text.muted">ENGINEERING OWNER</Typography>
                                                    </Box>
                                                    <Typography variant="h5" fontWeight={900}>{selectedItem.owner.split(' ')[0]}</Typography>
                                                    <Typography variant="caption" fontWeight={700}>{selectedItem.owner.split(' ')[1]}</Typography>
                                                </Box>
                                            </Grid>
                                        </Grid>

                                        {/* Symbolic Development Timeline (Fills space with premium visuals) */}
                                        <Box>
                                            <Typography variant="h6" fontWeight={800} sx={{ mb: 4 }}>Engineering Trajectory</Typography>
                                            <Box sx={{ position: 'relative', pt: 4, pb: 4 }}>
                                                <LinearProgress variant="determinate" value={selectedItem.effort} sx={{ height: 12, borderRadius: 6, bgcolor: alpha('#0F172A', 0.05) }} />
                                                <Grid container sx={{ mt: 3 }}>
                                                    {['Architecture', 'Kernel v1', 'Beta Testing', 'Global Rollout'].map((step, i) => (
                                                        <Grid item xs={3} key={i} sx={{ textAlign: i === 3 ? 'right' : i === 0 ? 'left' : 'center' }}>
                                                            <Typography variant="caption" fontWeight={900} sx={{ display: 'block', color: i / 3 * 100 <= selectedItem.effort ? 'var(--color-text-primary)' : 'text.muted' }}>{step}</Typography>
                                                            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: i / 3 * 100 <= selectedItem.effort ? 'var(--color-primary)' : 'var(--color-border)', mx: i === 3 ? 'auto' : i === 0 ? 0 : 'auto', mr: i === 3 ? 0 : 'auto', mt: 1 }} />
                                                        </Grid>
                                                    ))}
                                                </Grid>
                                            </Box>
                                        </Box>
                                    </Paper>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </Grid>
                </Grid>
            </motion.div>
        </Box>
    );
}
