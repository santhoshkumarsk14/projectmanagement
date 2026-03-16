import { useState, useMemo, useEffect } from 'react';
import {
    Box, Typography, Grid, Card, CardContent, Chip, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow, Button,
    LinearProgress, Tabs, Tab, TextField, IconButton, Rating,
    Select, MenuItem, FormControl, InputAdornment, Snackbar, Alert,
    CircularProgress
} from '@mui/material';
import {
    Add, Search, Refresh, Star, Assignment, Phone, Warning as WarningIcon,
    ArrowUpward, ArrowDownward, Remove
} from '@mui/icons-material';
import subcontractorService from '../../services/subcontractorService';
import projectService from '../../services/projectService';

/* ═══ STAT CARD ═══ */
const StatCard = ({ title, value, subtitle, gradient, delay = 0 }) => (
    <Card sx={{
        position: 'relative', overflow: 'hidden', border: 'none', background: gradient, color: '#fff',
        '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 10px 25px rgba(0,0,0,0.12)' },
    }}>
        <Box sx={{ position: 'absolute', top: -15, right: -15, width: 70, height: 70, borderRadius: '50%', background: 'rgba(255,255,255,0.1)' }} />
        <CardContent sx={{ position: 'relative', p: 2, '&:last-child': { pb: 2 } }}>
            <Typography variant="caption" sx={{ opacity: 0.85, fontWeight: 500, fontSize: '0.68rem' }}>{title}</Typography>
            <Typography variant="h4" fontWeight={800} sx={{ lineHeight: 1.1 }}>{value}</Typography>
            {subtitle && <Typography variant="caption" sx={{ opacity: 0.7, fontSize: '0.6rem' }}>{subtitle}</Typography>}
        </CardContent>
    </Card>
);

export default function SubcontractorsModule({ config }) {
    const {
        title = 'Subcontractor Management',
        subtitle = 'Field Oversight',
        permissions = {}
    } = config || {};

    const { canCreate = false } = permissions;

    const [tab, setTab] = useState(0);
    const [searchQuery, setSearchQuery] = useState('');
    const [subcontractors, setSubcontractors] = useState([]);
    const [projects, setProjects] = useState([]);
    const [selectedProject, setSelectedProject] = useState('ALL');
    const [loading, setLoading] = useState(true);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const [subs, projs] = await Promise.all([
                subcontractorService.getAllSubcontractors(),
                projectService.getAllProjectsList()
            ]);
            setSubcontractors(subs || []);
            setProjects(projs || []);
        } catch (error) {
            console.error('Failed to load subcontractor data:', error);
            setSnackbar({ open: true, message: 'Failed to load data', severity: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const filteredSubs = useMemo(() => {
        return subcontractors.filter(s => {
            const matchesSearch = !searchQuery || s.name?.toLowerCase().includes(searchQuery.toLowerCase()) || s.trade?.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesSearch;
        });
    }, [subcontractors, searchQuery]);

    const activeSubs = filteredSubs.filter(s => (s.status === 'ACTIVE'));

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '40vh' }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box>
            {/* ═══ HEADER ═══ */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box>
                    <Typography variant="h4" fontWeight={700}>{title}</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                        <FormControl size="small" sx={{ minWidth: 200 }}>
                            <Select
                                value={selectedProject}
                                onChange={(e) => setSelectedProject(e.target.value)}
                                sx={{ height: 32, fontSize: '0.85rem', fontWeight: 600, bgcolor: '#fff' }}
                            >
                                <MenuItem value="ALL">All Projects</MenuItem>
                                {projects.map(p => (
                                    <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                        <Typography variant="body2" color="text.secondary">· {subtitle}</Typography>
                    </Box>
                </Box>
                <Box sx={{ display: 'flex', gap: 1 }}>
                    <IconButton size="small" onClick={loadData}><Refresh fontSize="small" /></IconButton>
                    <Button variant="outlined" size="small" startIcon={<Phone sx={{ fontSize: 16 }} />} sx={{ textTransform: 'none', fontWeight: 600 }}>Contact List</Button>
                    {canCreate && <Button variant="contained" size="small" startIcon={<Add sx={{ fontSize: 16 }} />} sx={{ textTransform: 'none', fontWeight: 600 }}>New Subcontractor</Button>}
                </Box>
            </Box>

            {/* ═══ KPIs ═══ */}
            <Grid container spacing={1.5} sx={{ mb: 2 }}>
                {[
                    { title: 'Subcontractors', value: filteredSubs.length, subtitle: `${activeSubs.length} active on site`, gradient: 'linear-gradient(135deg, #3B82F6 0%, #6366F1 100%)' },
                    { title: 'Workforce Today', value: 0, subtitle: '0% attendance', gradient: 'linear-gradient(135deg, #10B981 0%, #059669 100%)' },
                    { title: 'Avg. Progress', value: `0%`, subtitle: 'Across active scopes', gradient: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)' },
                    { title: 'Open Issues', value: 0, subtitle: 'Punch list items', gradient: 'linear-gradient(135deg, #10B981 0%, #059669 100%)' },
                ].map((c, i) => (
                    <Grid item xs={6} sm={3} key={c.title}><StatCard {...c} delay={i * 50} /></Grid>
                ))}
            </Grid>

            {/* ═══ TABS ═══ */}
            <Card>
                <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ borderBottom: 1, borderColor: 'divider', px: 2, '& .MuiTab-root': { textTransform: 'none', fontWeight: 600, fontSize: '0.82rem', minHeight: 42 } }}>
                    <Tab label="🏗️ Active Subs" />
                    <Tab label="👷 Workforce" />
                    <Tab label="📊 Work Progress" />
                    <Tab label="⚠️ Issues" />
                </Tabs>

                <Box sx={{ p: 2 }}>
                    {tab === 0 && (
                        <Box>
                            <Box sx={{ display: 'flex', gap: 1, mb: 2, alignItems: 'center' }}>
                                <TextField size="small" placeholder="Search..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} sx={{ width: 200 }}
                                    InputProps={{ startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> }} />
                            </Box>
                            <TableContainer>
                                <Table size="small">
                                    <TableHead><TableRow>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Company</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Trade</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Contact Info</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="center">Workers</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Progress</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Rating</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="center">Actions</TableCell>
                                    </TableRow></TableHead>
                                    <TableBody>
                                        {filteredSubs.map(sub => (
                                            <TableRow key={sub.id} hover>
                                                <TableCell>
                                                    <Typography variant="body2" fontWeight={700} fontSize="0.78rem">{sub.name}</Typography>
                                                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.6rem' }}>{sub.registrationNumber || 'No ID'}</Typography>
                                                </TableCell>
                                                <TableCell><Chip label={sub.trade || 'General'} size="small" sx={{ fontSize: '0.55rem', height: 18 }} /></TableCell>
                                                <TableCell>
                                                    <Typography variant="caption" fontWeight={600} display="block">{sub.contactPerson}</Typography>
                                                    <Typography variant="caption" color="text.secondary">{sub.contactNumber}</Typography>
                                                </TableCell>
                                                <TableCell align="center">
                                                    <Typography variant="body2" fontWeight={700}>{sub.workersToday || 0}</Typography>
                                                </TableCell>
                                                <TableCell>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 80 }}>
                                                        <LinearProgress variant="determinate" value={sub.progress || 0} sx={{ flex: 1, height: 6, borderRadius: 3, bgcolor: '#F1F5F9', '& .MuiLinearProgress-bar': { borderRadius: 3, background: (sub.progress || 0) > 50 ? '#10B981' : '#3B82F6' } }} />
                                                        <Typography variant="caption" fontWeight={600} fontSize="0.6rem">{sub.progress || 0}%</Typography>
                                                    </Box>
                                                </TableCell>
                                                <TableCell>
                                                    <Rating value={sub.rating || 0} precision={0.5} size="small" readOnly sx={{ fontSize: '0.85rem' }} />
                                                </TableCell>
                                                <TableCell align="center">
                                                    <IconButton size="small" color="primary"><Assignment sx={{ fontSize: 16 }} /></IconButton>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Box>
                    )}
                    {tab > 0 && (
                        <Box sx={{ py: 8, textAlign: 'center', bgcolor: '#F8FAFC', borderRadius: 2, border: '1px dashed #CBD5E1' }}>
                            <WarningIcon sx={{ fontSize: 40, color: 'text.disabled', mb: 1 }} />
                            <Typography variant="body2" color="text.secondary">This section is being integrated.</Typography>
                        </Box>
                    )}
                </Box>
            </Card>

            <Snackbar open={snackbar.open} autoHideDuration={2000} onClose={() => setSnackbar({ ...snackbar, open: false })} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
                <Alert severity={snackbar.severity} variant="filled">{snackbar.message}</Alert>
            </Snackbar>
        </Box>
    );
}
