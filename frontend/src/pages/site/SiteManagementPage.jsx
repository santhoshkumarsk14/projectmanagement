import { useEffect, useState, useMemo } from 'react';
import {
    Box, Typography, Grid, Card, CardContent, Chip, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow, Button, Avatar,
    LinearProgress, Tabs, Tab, TextField, IconButton, Divider,
    Snackbar, Alert, FormControl, Select, MenuItem, InputAdornment
} from '@mui/material';
import {
    Add, Search, WbSunny, ArrowBack, ArrowForward,
    Warning, Assignment, SafetyCheck, LocalShipping, Build, Delete,
    Edit, Visibility, HealthAndSafety, People,
    Description, Refresh
} from '@mui/icons-material';
import siteService from '../../services/siteService';
import projectService from '../../services/projectService';
import workerService from '../../services/workerService';
import { useAuth } from '../../context/AuthContext';

/* ═══ STAT CARD ═══ */
const StatCard = ({ title, value, subtitle, gradient, delay = 0 }) => (
    <Card sx={{
        position: 'relative', overflow: 'hidden', border: 'none', background: gradient, color: '#fff',
        animation: `fadeInUp 0.5s cubic-bezier(0.16,1,0.3,1) ${delay}ms both`,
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

const SectionTitle = ({ icon: Icon, title, action }) => (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Icon sx={{ fontSize: 18, color: '#6366F1' }} />
            <Typography variant="subtitle2" fontWeight={700}>{title}</Typography>
        </Box>
        {action}
    </Box>
);

const priorityStyle = (p) => {
    const m = { CRITICAL: { label: '🔴 Critical', bg: '#FEE2E2', color: '#DC2626' }, HIGH: { label: '🟠 High', bg: '#FFFBEB', color: '#D97706' }, MEDIUM: { label: '🟡 Medium', bg: '#FEF9C3', color: '#A16207' }, LOW: { label: '🟢 Low', bg: '#ECFDF5', color: '#059669' } };
    return m[p] || { label: p, bg: '#F1F5F9', color: '#64748B' };
};

const statusStyle = (s) => {
    const m = { NOT_STARTED: { label: 'Not Started', bg: '#F1F5F9', color: '#64748B' }, IN_PROGRESS: { label: 'In Progress', bg: '#EFF6FF', color: '#3B82F6' }, DONE: { label: 'Done', bg: '#ECFDF5', color: '#059669' }, BLOCKED: { label: 'Blocked', bg: '#FEE2E2', color: '#DC2626' } };
    return m[s] || { label: s, bg: '#F1F5F9', color: '#64748B' };
};

/* ═══ MAIN COMPONENT ═══ */
export default function SiteManagementPage() {
    const { user } = useAuth();
    const [tab, setTab] = useState(0);
    const [selectedProjectId, setSelectedProjectId] = useState('');
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [projects, setProjects] = useState([]);
    const [data, setData] = useState({
        tasks: [],
        logs: [],
        workers: [],
        weather: null,
        equipment: [],
        deliveries: []
    });
    const [loading, setLoading] = useState(true);
    const [taskFilter, setTaskFilter] = useState('ALL');
    const [searchQuery, setSearchQuery] = useState('');
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    // Initial load: Projects
    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const projs = await projectService.getAllProjectsList();
                setProjects(projs);
                if (projs.length > 0) setSelectedProjectId(projs[0].id);
            } catch (err) {
                console.error('Failed to load projects:', err);
            }
        };
        fetchProjects();
    }, []);

    // Load data when project or date changes
    useEffect(() => {
        if (selectedProjectId) {
            loadData();
        }
    }, [selectedProjectId, selectedDate]);

    const loadData = async () => {
        try {
            setLoading(true);
            const [tasks, logs, workers, weather] = await Promise.all([
                siteService.getTasksByDate(selectedDate),
                siteService.getDailyLogsByDate(selectedDate),
                workerService.getWorkersByProject(selectedProjectId),
                siteService.getSiteWeather(selectedProjectId)
            ]);

            setData({
                tasks: tasks.filter(t => t.projectId === selectedProjectId),
                logs: logs.filter(l => l.projectId === selectedProjectId),
                workers: workers,
                weather: weather,
                equipment: [],
                deliveries: []
            });
        } catch (error) {
            console.error('Failed to load site data:', error);
            setSnackbar({ open: true, message: 'Failed to load site data', severity: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const currentProject = projects.find(p => p.id === selectedProjectId);

    // Categorize logs
    const progressLogs = data.logs.filter(l => l.type === 'PROGRESS' || l.type === 'SUCCESS');
    const safetyLogs = data.logs.filter(l => l.type === 'SAFETY');
    const incidentLogs = data.logs.filter(l => l.type === 'ERROR' || l.type === 'ISSUE');
    const delayLogs = data.logs.filter(l => l.type === 'WARNING');

    const totalManpower = data.workers.length;
    const tasksDone = data.tasks.filter(t => t.status === 'DONE').length;

    const filteredTasks = useMemo(() => {
        return data.tasks.filter(t => {
            const matchStatus = taskFilter === 'ALL' || t.status === taskFilter;
            const matchSearch = !searchQuery || t.title.toLowerCase().includes(searchQuery.toLowerCase()) || (t.assignedWorker && t.assignedWorker.toLowerCase().includes(searchQuery.toLowerCase()));
            return matchStatus && matchSearch;
        });
    }, [data.tasks, taskFilter, searchQuery]);

    const shiftDate = (days) => {
        const d = new Date(selectedDate);
        d.setDate(d.getDate() + days);
        setSelectedDate(d.toISOString().split('T')[0]);
    };

    return (
        <Box>
            {/* Header */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box>
                    <Typography variant="h4" fontWeight={700}>Site Management</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: 0.5 }}>
                        <FormControl size="small" sx={{ minWidth: 220 }}>
                            <Select
                                value={selectedProjectId}
                                onChange={(e) => setSelectedProjectId(e.target.value)}
                                sx={{ height: 32, fontSize: '0.85rem', fontWeight: 600, bgcolor: '#fff' }}
                            >
                                {projects.map(p => (
                                    <MenuItem key={p.id} value={p.id}>{p.name} — {p.projectCode}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                        <Typography variant="body2" color="text.secondary">· Day Shift</Typography>
                    </Box>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <IconButton size="small" onClick={() => shiftDate(-1)}><ArrowBack fontSize="small" /></IconButton>
                    <TextField size="small" type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} sx={{ width: 140, '& .MuiInputBase-input': { py: 0.8, fontSize: '0.82rem' } }} InputLabelProps={{ shrink: true }} />
                    <IconButton size="small" onClick={() => shiftDate(1)}><ArrowForward fontSize="small" /></IconButton>
                    <Button variant="outlined" size="small" startIcon={<Refresh />} onClick={loadData} sx={{ textTransform: 'none', fontWeight: 600 }}>Refresh</Button>
                    <Button variant="contained" size="small" sx={{ textTransform: 'none', fontWeight: 600, ml: 1 }}>Submit Log</Button>
                </Box>
            </Box>

            {/* ═══ KPIs ═══ */}
            <Grid container spacing={1.5} sx={{ mb: 2 }}>
                {[
                    { title: 'Manpower On-Site', value: totalManpower, subtitle: `${new Set(data.workers.map(w => w.trade)).size} trades active`, gradient: 'linear-gradient(135deg, #3B82F6 0%, #6366F1 100%)' },
                    { title: 'Tasks Progress', value: `${tasksDone}/${data.tasks.length}`, subtitle: `${data.tasks.filter(t => t.status === 'BLOCKED').length} blocked`, gradient: 'linear-gradient(135deg, #10B981 0%, #059669 100%)' },
                    { title: 'Recent Logs', value: data.logs.length, subtitle: `${progressLogs.length} updates today`, gradient: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)' },
                    { title: 'Safety Issues', value: incidentLogs.length, subtitle: 'Flagged for review', gradient: incidentLogs.length > 0 ? 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)' : 'linear-gradient(135deg, #10B981 0%, #059669 100%)' },
                    { title: 'Weather Status', value: data.weather?.currentTemperature ? `${data.weather.currentTemperature}°C` : '—', subtitle: data.weather?.currentCondition || 'Unknown', gradient: data.weather?.isOutdoorWorkRecommended ? 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)' : 'linear-gradient(135deg, #1E293B 0%, #334155 100%)' },
                ].map((c, i) => (
                    <Grid item xs={6} sm={2.4} key={c.title} sx={{ flexBasis: { xs: '50%', sm: '20%' }, maxWidth: { xs: '50%', sm: '20%' } }}><StatCard {...c} delay={i * 50} /></Grid>
                ))}
            </Grid>

            {/* ═══ TABS ═══ */}
            <Card sx={{ borderRadius: 2, height: 'calc(100vh - 280px)', display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: '#F8FAFC', px: 2 }}>
                    <Tabs value={tab} onChange={(e, v) => setTab(v)} sx={{ minHeight: 48, '& .MuiTab-root': { textTransform: 'none', fontWeight: 700, fontSize: '0.85rem', minHeight: 48, minWidth: 100 } }}>
                        <Tab icon={<Description sx={{ fontSize: 18 }} />} iconPosition="start" label="Daily Log" />
                        <Tab icon={<Assignment sx={{ fontSize: 18 }} />} iconPosition="start" label="Tasks" />
                        <Tab icon={<SafetyCheck sx={{ fontSize: 18 }} />} iconPosition="start" label="Safety" />
                        <Tab icon={<LocalShipping sx={{ fontSize: 18 }} />} iconPosition="start" label="Deliveries & Equipment" />
                    </Tabs>
                </Box>

                <Box sx={{ p: 2, flex: 1, overflowY: 'auto' }}>
                    {/* ═══ TAB 0: DAILY LOG ═══ */}
                    {tab === 0 && (
                        <Box>
                            {/* Weather */}
                            <Card sx={{ mb: 2, bgcolor: '#1E293B', color: '#fff', p: 2 }}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                        <WbSunny sx={{ fontSize: 32, color: '#FCD34D' }} />
                                        <Box>
                                            <Typography variant="h6" fontWeight={700}>
                                                {data.weather?.currentTemperature ? `${data.weather.currentTemperature}°C` : '--'} · {data.weather?.currentCondition || 'Fetching...'}
                                            </Typography>
                                            <Typography variant="caption" sx={{ opacity: 0.7 }}>💧 {data.weather?.humidity || '--'}% · 💨 {data.weather?.windSpeed || '--'} km/h</Typography>
                                        </Box>
                                    </Box>
                                    <Typography variant="caption" sx={{ opacity: 0.85 }}>📅 {new Date(selectedDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</Typography>
                                </Box>
                                {data.weather?.weatherAlert && (
                                    <Box sx={{ mt: 1.5, p: 1, borderRadius: 1, bgcolor: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)' }}>
                                        <Typography variant="caption" fontWeight={600} color="#FCD34D">⚠️ {data.weather.weatherAlert}</Typography>
                                    </Box>
                                )}
                            </Card>

                            <Grid container spacing={2}>
                                {/* Manpower */}
                                <Grid item xs={12} md={6}>
                                    <SectionTitle icon={People} title={`Manpower (${data.workers.length} workers)`} />
                                    <TableContainer><Table size="small">
                                        <TableHead><TableRow>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Worker</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Trade</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Contact</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Status</TableCell>
                                        </TableRow></TableHead>
                                        <TableBody>
                                            {data.workers.map((m, i) => (
                                                <TableRow key={i} hover>
                                                    <TableCell sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                        <Avatar sx={{ width: 24, height: 24, fontSize: '0.7rem' }}>{m.firstName?.[0]}</Avatar>
                                                        <Typography variant="body2" fontWeight={600} fontSize="0.78rem">{m.firstName} {m.lastName}</Typography>
                                                    </TableCell>
                                                    <TableCell><Chip label={m.role || 'Worker'} size="small" sx={{ fontSize: '0.6rem', height: 20 }} /></TableCell>
                                                    <TableCell><Typography variant="caption">{m.phoneNumber || m.email || '-'}</Typography></TableCell>
                                                    <TableCell><Chip label={m.status || 'Active'} size="small" color={m.status === 'AVAILABLE' ? 'success' : 'primary'} sx={{ fontSize: '0.55rem', height: 18 }} /></TableCell>
                                                </TableRow>
                                            ))}
                                            {data.workers.length === 0 && (
                                                <TableRow><TableCell colSpan={4} align="center"><Typography variant="caption" sx={{ py: 2, display: 'block' }}>No workers assigned to this project</Typography></TableCell></TableRow>
                                            )}
                                        </TableBody>
                                    </Table></TableContainer>
                                </Grid>

                                {/* Progress Logs */}
                                <Grid item xs={12} md={6}>
                                    <SectionTitle icon={Assignment} title="Progress Updates Today" />
                                    {progressLogs.map((l, i) => (
                                        <Box key={i} sx={{ mb: 1.5, p: 1.5, borderRadius: 1, bgcolor: '#F8FAFC', borderLeft: '3px solid #6366F1' }}>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                                                <Typography variant="body2" fontWeight={600} fontSize="0.78rem">{l.action}</Typography>
                                                <Typography variant="caption" sx={{ fontSize: '0.65rem', color: 'text.secondary' }}>
                                                    {new Date(l.logTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </Typography>
                                            </Box>
                                            <Typography variant="caption" color="text.secondary">Reported by: {l.reportedBy}</Typography>
                                        </Box>
                                    ))}
                                    {progressLogs.length === 0 && <Typography variant="body2" color="text.secondary" sx={{ py: 2, textAlign: 'center' }}>No progress updates logged today</Typography>}
                                </Grid>

                                {/* Delays & Issues */}
                                <Grid item xs={12} md={6}>
                                    <SectionTitle icon={Warning} title={`Delays & Issues (${incidentLogs.length + delayLogs.length})`} />
                                    {[...incidentLogs, ...delayLogs].map((l, i) => (
                                        <Box key={i} sx={{ p: 1.5, mb: 1, borderRadius: 1, bgcolor: l.type === 'ERROR' ? '#FEF2F2' : '#FFFBEB', borderLeft: `3px solid ${l.type === 'ERROR' ? '#EF4444' : '#F59E0B'}` }}>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                                <Typography variant="body2" fontWeight={700} fontSize="0.78rem" color={l.type === 'ERROR' ? '#DC2626' : '#D97706'}>{l.action}</Typography>
                                                <Chip label={l.type} size="small" sx={{ fontWeight: 700, fontSize: '0.6rem', height: 18, bgcolor: l.type === 'ERROR' ? '#FEE2E2' : '#FEF9C3', color: l.type === 'ERROR' ? '#DC2626' : '#A16207' }} />
                                            </Box>
                                            <Typography variant="caption" color="text.secondary">Time: {new Date(l.logTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Typography>
                                            <Typography variant="caption" color="text.secondary" display="block">Reported by: {l.reportedBy}</Typography>
                                        </Box>
                                    ))}
                                    {(incidentLogs.length + delayLogs.length) === 0 && <Typography variant="body2" color="text.secondary" sx={{ py: 2, textAlign: 'center' }}>No delays logged ✓</Typography>}
                                </Grid>

                                {/* Site Log Summary */}
                                <Grid item xs={12} md={6}>
                                    <SectionTitle icon={Visibility} title="Site Log Summary" />
                                    <Box sx={{ p: 2, borderRadius: 1, bgcolor: '#F8FAFC', border: '1px dashed #CBD5E1' }}>
                                        <Typography variant="body2" color="text.secondary">
                                            This log captures all activities reported by Site Supervisors for <strong>{currentProject?.name}</strong>.
                                            Real-time monitoring is active for this project site.
                                        </Typography>
                                        <Box sx={{ mt: 2, display: 'flex', gap: 2 }}>
                                            <Box>
                                                <Typography variant="h6" fontWeight={700}>{data.logs.length}</Typography>
                                                <Typography variant="caption">Total Entries</Typography>
                                            </Box>
                                            <Box>
                                                <Typography variant="h6" fontWeight={700} color="primary">{progressLogs.length}</Typography>
                                                <Typography variant="caption">Milestones</Typography>
                                            </Box>
                                            <Box>
                                                <Typography variant="h6" fontWeight={700} color="error">{incidentLogs.length}</Typography>
                                                <Typography variant="caption">Incidents</Typography>
                                            </Box>
                                        </Box>
                                    </Box>
                                </Grid>
                            </Grid>
                        </Box>
                    )}

                    {/* ═══ TAB 1: TASKS ═══ */}
                    {tab === 1 && (
                        <Box>
                            <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap', alignItems: 'center' }}>
                                <TextField size="small" placeholder="Search tasks..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                                    sx={{ width: 250 }} InputProps={{ startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> }} />
                                <FormControl size="small" sx={{ minWidth: 150 }}>
                                    <Select value={taskFilter} onChange={e => setTaskFilter(e.target.value)}>
                                        <MenuItem value="ALL">All Status</MenuItem>
                                        <MenuItem value="NOT_STARTED">Not Started</MenuItem>
                                        <MenuItem value="IN_PROGRESS">In Progress</MenuItem>
                                        <MenuItem value="DONE">Done</MenuItem>
                                        <MenuItem value="BLOCKED">Blocked</MenuItem>
                                    </Select>
                                </FormControl>
                                <Box sx={{ flex: 1 }} />
                                <Button variant="contained" size="small" startIcon={<Add sx={{ fontSize: 16 }} />} sx={{ textTransform: 'none', fontWeight: 600 }}>New Task</Button>
                            </Box>
                            <TableContainer>
                                <Table size="small">
                                    <TableHead><TableRow>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Task</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Trade</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Assigned To</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Priority</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Progress</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Status</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Due</TableCell>
                                    </TableRow></TableHead>
                                    <TableBody>
                                        {filteredTasks.map(t => {
                                            const ps = priorityStyle(t.priority);
                                            const ts = statusStyle(t.status);
                                            return (
                                                <TableRow key={t.id} hover sx={{ opacity: t.status === 'DONE' ? 0.6 : 1 }}>
                                                    <TableCell>
                                                        <Typography variant="body2" fontWeight={600} fontSize="0.78rem" sx={{ textDecoration: t.status === 'DONE' ? 'line-through' : 'none' }}>{t.title}</Typography>
                                                    </TableCell>
                                                    <TableCell><Chip label={t.trade || 'General'} size="small" sx={{ fontSize: '0.55rem', height: 18 }} /></TableCell>
                                                    <TableCell><Typography variant="caption">{t.assignedWorker || 'Unassigned'}</Typography></TableCell>
                                                    <TableCell><Chip label={ps.label} size="small" sx={{ fontWeight: 700, fontSize: '0.55rem', height: 18, bgcolor: ps.bg, color: ps.color }} /></TableCell>
                                                    <TableCell>
                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 80 }}>
                                                            <LinearProgress variant="determinate" value={t.progress || 0} sx={{ flex: 1, height: 6, borderRadius: 3, bgcolor: '#F1F5F9', '& .MuiLinearProgress-bar': { borderRadius: 3, background: (t.progress || 0) === 100 ? '#10B981' : (t.progress || 0) > 50 ? '#3B82F6' : '#F59E0B' } }} />
                                                            <Typography variant="caption" fontWeight={600} fontSize="0.6rem">{t.progress || 0}%</Typography>
                                                        </Box>
                                                    </TableCell>
                                                    <TableCell><Chip label={ts.label} size="small" sx={{ fontWeight: 700, fontSize: '0.55rem', height: 18, bgcolor: ts.bg, color: ts.color }} /></TableCell>
                                                    <TableCell><Typography variant="caption" fontWeight={500}>{t.dueDate ? new Date(t.dueDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'No date'}</Typography></TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Box>
                    )}

                    {/* ═══ TAB 2: SAFETY ═══ */}
                    {tab === 2 && (
                        <Box>
                            <Grid container spacing={2}>
                                {/* Safety Logs */}
                                <Grid item xs={12} md={7}>
                                    <SectionTitle icon={SafetyCheck} title={`Safety Logs (${safetyLogs.length})`}
                                        action={<Chip label={safetyLogs.length > 0 ? 'Safety Active ✓' : 'No safety logs today'} size="small" sx={{ fontWeight: 700, fontSize: '0.6rem', bgcolor: safetyLogs.length > 0 ? '#ECFDF5' : '#FEE2E2', color: safetyLogs.length > 0 ? '#059669' : '#DC2626' }} />} />
                                    {safetyLogs.map(l => (
                                        <Box key={l.id} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', py: 1, px: 1, borderRadius: 1, '&:hover': { bgcolor: '#F8FAFC' } }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <HealthAndSafety color="success" sx={{ fontSize: 18 }} />
                                                <Typography variant="body2" fontSize="0.78rem" fontWeight={600}>{l.action}</Typography>
                                            </Box>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <Typography variant="caption" color="text.secondary" fontSize="0.65rem">
                                                    {new Date(l.logTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </Typography>
                                                <Typography variant="caption" fontWeight={600} sx={{ fontSize: '0.6rem' }}>{l.reportedBy}</Typography>
                                            </Box>
                                        </Box>
                                    ))}
                                    {safetyLogs.length === 0 && <Typography variant="body2" color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>No safety inspections logged for this date</Typography>}
                                </Grid>

                                {/* Incidents */}
                                <Grid item xs={12} md={5}>
                                    <SectionTitle icon={Warning} title="Incident History"
                                        action={<Button size="small" startIcon={<Add sx={{ fontSize: 14 }} />} sx={{ fontSize: '0.7rem', textTransform: 'none', fontWeight: 600 }}>Report New</Button>} />
                                    {incidentLogs.map(inc => (
                                        <Box key={inc.id} sx={{ p: 1.5, mb: 1.5, borderRadius: 1, bgcolor: '#F8FAFC', borderLeft: `3px solid ${inc.type === 'ERROR' ? '#EF4444' : '#F59E0B'}` }}>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                                                <Chip label={inc.type} size="small" sx={{ fontWeight: 700, fontSize: '0.6rem', height: 20, bgcolor: inc.type === 'ERROR' ? '#FEE2E2' : '#FFFBEB', color: inc.type === 'ERROR' ? '#DC2626' : '#D97706' }} />
                                                <Typography variant="caption" color="text.secondary">{new Date(inc.logTime).toLocaleDateString()}</Typography>
                                            </Box>
                                            <Typography variant="body2" fontSize="0.78rem" sx={{ mb: 0.5 }}>{inc.action}</Typography>
                                            <Typography variant="caption" color="text.secondary">Reported by: {inc.reportedBy}</Typography>
                                        </Box>
                                    ))}
                                    {incidentLogs.length === 0 && <Typography variant="body2" color="text.secondary" sx={{ py: 2, textAlign: 'center' }}>No incidents reported today ✓</Typography>}
                                    <Divider sx={{ my: 2 }} />
                                    <Box sx={{ p: 1.5, borderRadius: 1, bgcolor: '#F0FDF4', textAlign: 'center' }}>
                                        <Typography variant="h4" fontWeight={800} color="#059669">--</Typography>
                                        <Typography variant="caption" fontWeight={600} color="#059669">Days Since Last Major Incident</Typography>
                                    </Box>
                                </Grid>
                            </Grid>
                        </Box>
                    )}

                    {/* ═══ TAB 3: DELIVERIES & EQUIPMENT ═══ */}
                    {tab === 3 && (
                        <Box>
                            <Grid container spacing={2}>
                                {/* Deliveries */}
                                <Grid item xs={12} md={7}>
                                    <SectionTitle icon={LocalShipping} title={`Project Deliveries (${data.deliveries.length})`} action={<Button size="small" startIcon={<Add sx={{ fontSize: 14 }} />} sx={{ fontSize: '0.7rem', textTransform: 'none', fontWeight: 600 }}>Log Delivery</Button>} />
                                    <Box sx={{ p: 4, textAlign: 'center', bgcolor: '#F8FAFC', borderRadius: 1, border: '1px dashed #CBD5E1' }}>
                                        <LocalShipping sx={{ fontSize: 40, color: 'text.disabled', mb: 1 }} />
                                        <Typography variant="body2" color="text.secondary">No active deliveries tracked for this project in the current period.</Typography>
                                        <Typography variant="caption" color="text.disabled">Deliveries are now integrated with the main inventory system.</Typography>
                                    </Box>
                                </Grid>

                                {/* Equipment */}
                                <Grid item xs={12} md={5}>
                                    <SectionTitle icon={Build} title={`Site Equipment (${data.equipment.length})`} />
                                    <Box sx={{ p: 4, textAlign: 'center', bgcolor: '#F8FAFC', borderRadius: 1, border: '1px dashed #CBD5E1' }}>
                                        <Build sx={{ fontSize: 40, color: 'text.disabled', mb: 1 }} />
                                        <Typography variant="body2" color="text.secondary">Asset tracking is temporarily unavailable for this site.</Typography>
                                        <Typography variant="caption" color="text.disabled">Contact fleet management for equipment allocation.</Typography>
                                    </Box>
                                </Grid>
                            </Grid>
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
