import { useState } from 'react';
import {
    Box, Typography, Grid, Card, CardContent, Avatar,
    Chip, Button, IconButton, LinearProgress, Stack,
    Paper, TextField, InputAdornment, MenuItem, Divider,
    Tooltip, List, ListItem, ListItemButton, ListItemText,
    ListItemAvatar, Badge, alpha
} from '@mui/material';
import {
    People, Search, Add, MoreVert, FilterList,
    AssignmentInd, Engineering, SupportAgent, BugReport,
    Timeline, Assessment, Email, Phone, LinkedIn,
    Terminal, Hub, Speed, Security, RadioButtonChecked,
    Bolt, Layers, ViewQuilt, Warning, Insights,
    ConnectWithoutContact, Lan
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';

const TEAM_MEMBERS = [
    { id: 1, name: 'Sarah Chen', role: 'Product Owner', status: 'Active', tasks: 12, completed: 8, expertise: 'Product Strategy', email: 's.chen@buildpro.ai', load: 82, color: '#8B5CF6' },
    { id: 2, name: 'Marcus Wright', role: 'Lead Developer', status: 'Focused', tasks: 18, completed: 5, expertise: 'Backend / Ops', email: 'm.wright@buildpro.ai', load: 94, color: '#3B82F6' },
    { id: 3, name: 'Elena Rodriguez', role: 'Senior Designer', status: 'Active', tasks: 8, completed: 6, expertise: 'UI / UX Design', email: 'e.rod@buildpro.ai', load: 45, color: '#EC4899' },
    { id: 4, name: 'David Kim', role: 'QA Engineer', status: 'Idle', tasks: 24, completed: 15, expertise: 'Automation', email: 'd.kim @buildpro.ai', load: 68, color: '#10B981' },
    { id: 5, name: 'James Wilson', role: 'Support Staff', status: 'Active', tasks: 10, completed: 9, expertise: 'Customer Success', email: 'j.wilson@buildpro.ai', load: 32, color: '#F59E0B' },
];

export default function InternalTeamPage() {
    const [selectedId, setSelectedId] = useState(1);
    const selectedMember = TEAM_MEMBERS.find(m => m.id === selectedId) || TEAM_MEMBERS[0];

    return (
        <Box sx={{ minHeight: '100vh', bgcolor: 'var(--color-bg)', p: { xs: 2, lg: 6 } }}>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>

                {/* ── Personnel Hub Header ── */}
                <Box sx={{ mb: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                    <Box>
                        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
                            <Box sx={{ p: 1, borderRadius: '12px', bgcolor: 'var(--color-primary)', color: '#fff' }}><Lan /></Box>
                            <Typography variant="overline" fontWeight={900} color="var(--color-primary)" sx={{ letterSpacing: '0.2em' }}>AGENT ORCHESTRATION</Typography>
                        </Stack>
                        <Typography variant="h3" fontWeight={900} sx={{ letterSpacing: '-0.04em' }}>Personnel Deck</Typography>
                    </Box>
                    <Stack direction="row" spacing={2}>
                        <Button variant="outlined" startIcon={<Terminal />} sx={{ borderRadius: 'var(--radius-md)', fontWeight: 800, px: 4 }}>Access Logs</Button>
                        <Button variant="contained" startIcon={<Add />} sx={{ bgcolor: 'var(--color-text-primary)', borderRadius: 'var(--radius-md)', fontWeight: 900, px: 6, py: 1.5, '&:hover': { bgcolor: '#000' } }}>Provision Agent</Button>
                    </Stack>
                </Box>

                <Grid container spacing={6}>
                    {/* ── Active Agent Directory ── */}
                    <Grid item xs={12} lg={4}>
                        <Paper sx={{ p: 4, borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-md)' }}>
                            <TextField
                                fullWidth
                                placeholder="Scan for agents..."
                                InputProps={{
                                    startAdornment: <Search sx={{ mr: 1, color: 'text.muted' }} />,
                                    sx: { borderRadius: 'var(--radius-md)', bgcolor: 'var(--color-bg)', mb: 4 }
                                }}
                            />
                            <Stack spacing={2.5}>
                                {TEAM_MEMBERS.map((m) => (
                                    <ListItemButton
                                        key={m.id}
                                        onClick={() => setSelectedId(m.id)}
                                        sx={{
                                            p: 2, borderRadius: 'var(--radius-md)', transition: '0.3s',
                                            border: '1px solid',
                                            borderColor: selectedId === m.id ? 'var(--color-primary)' : 'transparent',
                                            bgcolor: selectedId === m.id ? alpha(m.color, 0.05) : 'transparent',
                                            display: 'flex', gap: 2.5
                                        }}
                                    >
                                        <Badge overlap="circular" variant="dot" anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} sx={{ '& .MuiBadge-badge': { bgcolor: m.status === 'Active' ? '#10B981' : '#F59E0B', width: 10, height: 10, borderRadius: '50%', border: '2px solid #fff' } }}>
                                            <Avatar sx={{ width: 44, height: 44, fontSize: '0.9rem', fontWeight: 900, bgcolor: alpha(m.color, 0.1), color: m.color, border: `1px solid ${alpha(m.color, 0.2)}` }}>{m.name[0]}</Avatar>
                                        </Badge>
                                        <Box sx={{ flex: 1 }}>
                                            <Typography variant="body1" fontWeight={900}>{m.name}</Typography>
                                            <Typography variant="caption" color="text.muted" fontWeight={800}>{m.role.toUpperCase()}</Typography>
                                        </Box>
                                        <Typography variant="caption" fontWeight={900} color={m.load > 85 ? 'error.main' : 'text.muted'}>{m.load}% LOAD</Typography>
                                    </ListItemButton>
                                ))}
                            </Stack>
                        </Paper>
                    </Grid>

                    {/* ── Agent Focus Deck ── */}
                    <Grid item xs={12} lg={8}>
                        <AnimatePresence mode="wait">
                            {selectedMember && (
                                <motion.div key={selectedMember.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                                    <Paper className="premium-card" sx={{ p: 6 }}>
                                        <Box sx={{ display: 'flex', gap: 4, mb: 8, alignItems: 'center' }}>
                                            <Avatar sx={{ width: 120, height: 120, fontSize: '3rem', fontWeight: 900, bgcolor: alpha(selectedMember.color, 0.05), color: selectedMember.color, border: `4px solid ${alpha(selectedMember.color, 0.1)}` }}>{selectedMember.name[0]}</Avatar>
                                            <Box sx={{ flex: 1 }}>
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                                    <Box>
                                                        <Typography variant="h3" fontWeight={900} sx={{ mb: 1 }}>{selectedMember.name}</Typography>
                                                        <Chip label={selectedMember.status} size="small" sx={{ fontWeight: 900, bgcolor: alpha(selectedMember.color, 0.1), color: selectedMember.color, borderRadius: '8px' }} />
                                                    </Box>
                                                    <Stack direction="row" spacing={1.5}>
                                                        <IconButton sx={{ bgcolor: 'var(--color-bg)' }}><Email sx={{ fontSize: 20 }} /></IconButton>
                                                        <IconButton sx={{ bgcolor: 'var(--color-bg)' }}><ConnectWithoutContact sx={{ fontSize: 20 }} /></IconButton>
                                                    </Stack>
                                                </Box>
                                                <Typography variant="h6" color="text.secondary" fontWeight={500} sx={{ mt: 2 }}>{selectedMember.role} • {selectedMember.email}</Typography>
                                            </Box>
                                        </Box>

                                        <Grid container spacing={4}>
                                            <Grid item xs={12} md={7}>
                                                <Box sx={{ p: 4, borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', bgcolor: 'var(--color-bg)' }}>
                                                    <Typography variant="subtitle2" fontWeight={900} sx={{ mb: 4, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                                        <Speed sx={{ color: 'var(--color-primary)' }} /> Live Load Distribution
                                                    </Typography>
                                                    <Box sx={{ textAlign: 'center', py: 4 }}>
                                                        <Typography variant="h2" fontWeight={900} color={selectedMember.load > 85 ? 'error.main' : 'var(--color-text-primary)'}>{selectedMember.load}%</Typography>
                                                        <Typography variant="caption" fontWeight={800} color="text.muted" sx={{ letterSpacing: '0.1em' }}>AGGREGATE UTILIZATION</Typography>
                                                    </Box>
                                                    <LinearProgress variant="determinate" value={selectedMember.load} sx={{ height: 10, borderRadius: 5, bgcolor: alpha('#0F172A', 0.05), '& .MuiLinearProgress-bar': { bgcolor: selectedMember.load > 85 ? 'error.main' : 'var(--color-primary)' } }} />
                                                    <Stack spacing={2} sx={{ mt: 4 }}>
                                                        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                            <Typography variant="caption" fontWeight={800} color="text.muted">THROUGHPUT RATIO</Typography>
                                                            <Typography variant="caption" fontWeight={900} color="success.main">{selectedMember.completed}/{selectedMember.tasks} DEPLOYS</Typography>
                                                        </Box>
                                                        <LinearProgress variant="determinate" value={(selectedMember.completed / selectedMember.tasks) * 100} sx={{ height: 6, borderRadius: 3, bgcolor: alpha('#10B981', 0.1), '& .MuiLinearProgress-bar': { bgcolor: '#10B981' } }} />
                                                    </Stack>
                                                </Box>
                                            </Grid>
                                            <Grid item xs={12} md={5}>
                                                <Stack spacing={4}>
                                                    <Box sx={{ p: 4, borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', bgcolor: '#F5F3FF' }}>
                                                        <Typography variant="subtitle2" fontWeight={900} color="#6D28D9" sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                                            <Lan sx={{ fontSize: 18 }} /> Expertise Sharding
                                                        </Typography>
                                                        <Stack spacing={2}>
                                                            {[
                                                                { skill: selectedMember.expertise, level: 95 },
                                                                { skill: 'Cloud Orchestration', level: 72 },
                                                                { skill: 'Security Protocol', level: 84 }
                                                            ].map((s, i) => (
                                                                <Box key={i}>
                                                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                                                        <Typography variant="caption" fontWeight={800} color="#6D28D9">{s.skill}</Typography>
                                                                        <Typography variant="caption" fontWeight={900} color="#6D28D9">{s.level}%</Typography>
                                                                    </Box>
                                                                    <LinearProgress variant="determinate" value={s.level} sx={{ height: 4, borderRadius: 2, bgcolor: alpha('#6D28D9', 0.1), '& .MuiLinearProgress-bar': { bgcolor: '#6D28D9' } }} />
                                                                </Box>
                                                            ))}
                                                        </Stack>
                                                    </Box>
                                                    <Box sx={{ p: 4, borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', bgcolor: '#FDF2F8' }}>
                                                        <Typography variant="subtitle2" fontWeight={900} color="#BE123C" sx={{ mb: 2 }}>Action Log</Typography>
                                                        <Typography variant="caption" color="#BE123C" sx={{ fontWeight: 600, display: 'block', mb: 2 }}>Agent Sarah Chen recently successfully deployed the Geofencing Core to the production cluster APS-01.</Typography>
                                                        <Button size="small" sx={{ color: '#BE123C', fontWeight: 900, p: 0 }}>Review Trace</Button>
                                                    </Box>
                                                </Stack>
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
