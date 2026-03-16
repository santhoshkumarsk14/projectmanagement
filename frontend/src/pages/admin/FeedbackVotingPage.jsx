import { useState } from 'react';
import {
    Box, Typography, Grid, Card, CardContent, Chip,
    Button, IconButton, Stack, Paper, Divider,
    Avatar, TextField, InputAdornment, List, ListItem,
    ListItemText, ListItemAvatar, ListItemButton,
    LinearProgress, Tooltip, alpha
} from '@mui/material';
import {
    Groups, Search, ThumbUp, ChatBubbleOutline,
    FilterList, RocketLaunch, CheckCircle,
    Block, LocalOffer, Sort, Message,
    Psychology, SentimentSatisfiedAlt, TrendingUp,
    BookmarkBorder, MoreHoriz, Forum, Assessment,
    Public, Speed, Timeline
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

const CATEGORIES = ['Reports', 'Mobile', 'Billing', 'Core', 'Integration'];

export default function FeedbackVotingPage() {
    const [selectedId, setSelectedId] = useState(1);
    const [filter, setFilter] = useState('ALL');

    const feedbackItems = [
        { id: 1, title: 'Geofencing for site attendance', votes: 242, category: 'Mobile', tenant: 'Titan Structures', date: '2d ago', sentiment: 92, status: 'NEW', priority: 'HIGH' },
        { id: 2, title: 'Bulk PDF export for payroll', votes: 156, category: 'Reports', tenant: 'Global Build', date: '4d ago', sentiment: 78, status: 'REVIEWED', priority: 'MED' },
        { id: 3, title: 'Stripe autopay integration', votes: 89, category: 'Billing', tenant: 'Apex Const.', date: '1w ago', sentiment: 85, status: 'NEW', priority: 'HIGH' },
        { id: 4, title: 'Custom field mapping for Procore', votes: 42, category: 'Integration', tenant: 'Skyline', date: '2w ago', sentiment: 64, status: 'DECLINED', priority: 'LOW' }
    ];

    const selectedItem = feedbackItems.find(i => i.id === selectedId);

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: 'var(--color-bg)', p: { xs: 2, lg: 6 } }}>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>

                {/* ── Community Intelligence Header ── */}
                <Box sx={{ mb: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                    <Box>
                        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
                            <Box sx={{ p: 1, borderRadius: '12px', bgcolor: 'var(--color-primary)', color: '#fff' }}><Groups /></Box>
                            <Typography variant="overline" fontWeight={900} color="var(--color-primary)" sx={{ letterSpacing: '0.2em' }}>NETWORK SIGNALS</Typography>
                        </Stack>
                        <Typography variant="h3" fontWeight={900} sx={{ letterSpacing: '-0.04em' }}>Tenant Voice</Typography>
                    </Box>
                    <Stack direction="row" spacing={2}>
                        <Button variant="outlined" startIcon={<Timeline />} sx={{ borderRadius: 'var(--radius-md)', fontWeight: 800, px: 4 }}>Sentiment Trends</Button>
                        <Button variant="contained" startIcon={<Message />} sx={{ bgcolor: 'var(--color-text-primary)', borderRadius: 'var(--radius-md)', fontWeight: 900, px: 6, py: 1.5, '&:hover': { bgcolor: '#000' } }}>Broadcast Announcement</Button>
                    </Stack>
                </Box>

                <Grid container spacing={6}>
                    {/* ── Filtered Feedback Feed ── */}
                    <Grid item xs={12} lg={4}>
                        <Paper sx={{ p: 4, borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-md)' }}>
                            <TextField
                                fullWidth
                                placeholder="Filter market signals..."
                                InputProps={{
                                    startAdornment: <Search sx={{ mr: 1, color: 'text.muted' }} />,
                                    sx: { borderRadius: 'var(--radius-md)', bgcolor: 'var(--color-bg)', mb: 3 }
                                }}
                            />
                            <Stack direction="row" spacing={1} sx={{ mb: 4, overflowX: 'auto', pb: 1 }}>
                                {['ALL', ...CATEGORIES].map((c) => (
                                    <Chip
                                        key={c}
                                        label={c}
                                        onClick={() => setFilter(c)}
                                        sx={{
                                            fontWeight: 800,
                                            bgcolor: filter === c ? 'var(--color-text-primary)' : 'transparent',
                                            color: filter === c ? '#fff' : 'text.primary',
                                            border: '1px solid var(--color-border)'
                                        }}
                                    />
                                ))}
                            </Stack>
                            <Stack spacing={2}>
                                {feedbackItems.map((item) => (
                                    <ListItemButton
                                        key={item.id}
                                        onClick={() => setSelectedId(item.id)}
                                        sx={{
                                            p: 2.5, borderRadius: 'var(--radius-md)', transition: '0.3s',
                                            border: '1px solid',
                                            borderColor: selectedId === item.id ? 'var(--color-primary)' : 'transparent',
                                            bgcolor: selectedId === item.id ? alpha('#3B82F6', 0.05) : 'transparent',
                                            display: 'flex', gap: 2, alignItems: 'flex-start'
                                        }}
                                    >
                                        <Box sx={{ p: 1, borderRadius: '10px', bgcolor: '#fff', border: '1px solid var(--color-border)', textAlign: 'center', minWidth: 44 }}>
                                            <ThumbUp sx={{ fontSize: 16, color: 'var(--color-primary)' }} />
                                            <Typography variant="caption" fontWeight={900} display="block" sx={{ mt: 0.5 }}>{item.votes}</Typography>
                                        </Box>
                                        <Box sx={{ flex: 1 }}>
                                            <Typography variant="body2" fontWeight={900}>{item.title}</Typography>
                                            <Typography variant="caption" color="text.muted" fontWeight={800}>{item.tenant.toUpperCase()} • {item.date}</Typography>
                                        </Box>
                                    </ListItemButton>
                                ))}
                            </Stack>
                        </Paper>
                    </Grid>

                    {/* ── Signaling Workspace ── */}
                    <Grid item xs={12} lg={8}>
                        <AnimatePresence mode="wait">
                            {selectedItem && (
                                <motion.div key={selectedItem.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                                    <Paper className="premium-card" sx={{ p: 6 }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 6 }}>
                                            <Box>
                                                <Typography variant="h4" fontWeight={900} sx={{ mb: 1 }}>{selectedItem.title}</Typography>
                                                <Typography variant="body1" color="text.secondary" fontWeight={600}>Requested by {selectedItem.tenant} • Segment: {selectedItem.category}</Typography>
                                            </Box>
                                            <Stack direction="row" spacing={1.5}>
                                                <Button variant="outlined" color="error" startIcon={<Block />} sx={{ fontWeight: 800, borderRadius: 'var(--radius-md)' }}>Decline</Button>
                                                <Button variant="contained" startIcon={<RocketLaunch />} sx={{ bgcolor: 'var(--color-primary)', fontWeight: 900, borderRadius: 'var(--radius-md)' }}>Push to Roadmap</Button>
                                            </Stack>
                                        </Box>

                                        <Typography variant="h6" fontWeight={800} sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                            <Forum sx={{ color: 'var(--color-primary)' }} /> Customer Narrative
                                        </Typography>
                                        <Typography variant="body1" sx={{ p: 4, bgcolor: 'var(--color-bg)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', lineHeight: 1.8, fontSize: '1.1rem', fontStyle: 'italic', color: 'text.secondary', mb: 6 }}>
                                            "Our field staff currently has to manually log their entries which leads to a lot of errors.
                                            If we could have geofencing, it would automate the whole clock-in process and save us about
                                            10 hours of admin work every week. This is a non-negotiable for our Q3 expansion."
                                        </Typography>

                                        <Grid container spacing={4}>
                                            <Grid item xs={12} md={6}>
                                                <Box sx={{ p: 4, borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', bgcolor: '#F0F9FF', height: '100%' }}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
                                                        <Psychology sx={{ fontSize: 24, color: '#0369A1' }} />
                                                        <Typography variant="subtitle1" fontWeight={900} color="#0369A1">Sentiment Analysis</Typography>
                                                    </Box>
                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                                        <Typography variant="caption" fontWeight={900} color="#0369A1">POSITIVE DEMAND</Typography>
                                                        <Typography variant="caption" fontWeight={900} color="#0369A1">{selectedItem.sentiment}%</Typography>
                                                    </Box>
                                                    <LinearProgress variant="determinate" value={selectedItem.sentiment} sx={{ height: 8, borderRadius: 4, bgcolor: alpha('#0369A1', 0.1), '& .MuiLinearProgress-bar': { bgcolor: '#0369A1' } }} />
                                                    <Typography variant="caption" sx={{ mt: 3, display: 'block', fontWeight: 600, color: '#0369A1', opacity: 0.8 }}>
                                                        The community sentiment for this request has trended **+14% higher** over the last 30 days.
                                                    </Typography>
                                                </Box>
                                            </Grid>
                                            <Grid item xs={12} md={6}>
                                                <Box sx={{ p: 4, borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', bgcolor: '#F0FDF4', height: '100%' }}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
                                                        <TrendingUp sx={{ fontSize: 24, color: '#166534' }} />
                                                        <Typography variant="subtitle1" fontWeight={900} color="#166534">Conversion Impact</Typography>
                                                    </Box>
                                                    <Stack spacing={2.5}>
                                                        {[
                                                            { label: 'Retention Lift', val: 'High', icon: <CheckCircle sx={{ fontSize: 16 }} /> },
                                                            { label: 'Upsell Readiness', val: 'Critical', icon: <Public sx={{ fontSize: 16 }} /> },
                                                            { label: 'Segment Reach', val: 'Global', icon: <Assessment sx={{ fontSize: 16 }} /> }
                                                        ].map((impact, i) => (
                                                            <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                                <Typography variant="body2" fontWeight={800} color="#166534" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>{impact.icon} {impact.label}</Typography>
                                                                <Typography variant="caption" fontWeight={900} color="#166534">{impact.val.toUpperCase()}</Typography>
                                                            </Box>
                                                        ))}
                                                    </Stack>
                                                </Box>
                                            </Grid>
                                        </Grid>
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
