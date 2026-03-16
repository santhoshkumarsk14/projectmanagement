import { useState } from 'react';
import {
    Box, Typography, Grid, Card, CardContent, Chip, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow, Tab, Tabs, Button,
    Avatar, TextField, InputAdornment, TablePagination, IconButton, Tooltip,
    Dialog, DialogTitle, DialogContent, DialogActions, MenuItem, Divider,
    LinearProgress, Stepper, Step, StepLabel, Snackbar, Alert
} from '@mui/material';
import {
    People, PersonAdd, Search, Edit, Visibility, EventBusy,
    ThumbUp, ThumbDown, Warning, CheckCircle, Schedule, Add,
    Business, Badge, HealthAndSafety, Description, Download, Refresh
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { getRoleConfig } from '../../config/roleConfig';
import employeeService from '../../services/employeeService';
import projectService from '../../services/projectService';
import { useEffect } from 'react';

/* ─── Stat Card ─── */
const StatCard = ({ title, value, subtitle, icon: Icon, colorClass = 'var(--color-primary)', delay = 0 }) => (
    <Card sx={{
        position: 'relative', overflow: 'hidden',
        border: '1px solid var(--color-border)',
        backgroundColor: 'var(--color-surface)',
        animation: `fadeInUp 0.5s cubic-bezier(0.16,1,0.3,1) ${delay}ms both`,
        transition: 'all var(--duration-fast) var(--ease-out-expo)',
        '&:hover': {
            borderColor: 'var(--color-border-hover)',
            transform: 'translateY(-2px)'
        },
    }}>
        <CardContent sx={{ position: 'relative', p: 2, '&:last-child': { pb: 2 } }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                    <Typography variant="caption" sx={{ color: 'var(--color-text-secondary)', fontWeight: 600, fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{title}</Typography>
                    <Typography variant="h4" fontFamily="var(--font-display)" fontWeight={700} sx={{ lineHeight: 1.1, color: 'var(--color-text-primary)', mt: 0.5 }}>{value}</Typography>
                    {subtitle && <Typography variant="caption" sx={{ color: 'var(--color-text-muted)', fontSize: '0.65rem', mt: 0.5, display: 'block' }}>{subtitle}</Typography>}
                </Box>
                <Box sx={{
                    width: 40, height: 40, borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--color-surface-hover)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    border: '1px solid var(--color-border)'
                }}>
                    <Icon sx={{ fontSize: 20, color: colorClass }} />
                </Box>
            </Box>
        </CardContent>
    </Card>
);

/* ═══ DATA ═══ */
// Onboarding data is loaded from API


const ONBOARDING_STEPS = ['Documents', 'Medical', 'Permit', 'Safety Course', 'Site Ready'];

const leaveStatusColor = (mgr, hr) => {
    if (mgr === 'REJECTED') return { label: 'Rejected by Manager', bg: '#FEE2E2', color: '#DC2626' };
    if (hr === 'APPROVED') return { label: 'Approved', bg: '#ECFDF5', color: '#059669' };
    if (mgr === 'APPROVED' && hr === 'PENDING') return { label: 'Pending HR', bg: '#FFFBEB', color: '#D97706' };
    return { label: 'Pending Manager', bg: '#EFF6FF', color: '#3B82F6' };
};

const daysUntil = (dateStr) => {
    if (!dateStr || dateStr === 'N/A') return 999;
    return Math.ceil((new Date(dateStr) - new Date('2026-02-16')) / 86400000);
};

const expiryChip = (dateStr) => {
    const d = daysUntil(dateStr);
    if (dateStr === 'N/A') return <Chip label="N/A" size="small" sx={{ fontWeight: 600, fontSize: '0.6rem', height: 20, bgcolor: '#F1F5F9', color: '#94A3B8' }} />;
    if (d < 0) return <Chip label={`${Math.abs(d)}d overdue`} size="small" sx={{ fontWeight: 700, fontSize: '0.6rem', height: 20, bgcolor: '#FEE2E2', color: '#DC2626' }} />;
    if (d <= 30) return <Chip label={`${d}d left`} size="small" sx={{ fontWeight: 700, fontSize: '0.6rem', height: 20, bgcolor: '#FFFBEB', color: '#D97706' }} />;
    return <Chip label="Valid" size="small" sx={{ fontWeight: 600, fontSize: '0.6rem', height: 20, bgcolor: '#ECFDF5', color: '#059669' }} />;
};

export default function EmployeesPage() {
    const { user } = useAuth();
    const roleConfig = getRoleConfig(user?.role);
    const isHR = roleConfig.dashboardType === 'hr';

    const [employees, setEmployees] = useState([]);
    const [leaveRequests, setLeaveRequests] = useState([]);
    const [stats, setStats] = useState(null);
    const [projects, setProjects] = useState([]);
    const [onboardingList, setOnboardingList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState(0);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(0);
    const [perPage, setPerPage] = useState(10);
    const [totalEmployees, setTotalEmployees] = useState(0);
    const [addOpen, setAddOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [selectedEmp, setSelectedEmp] = useState(null);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
    const [country, setCountry] = useState('SG');
    const [formData, setFormData] = useState({
        firstName: '', lastName: '', email: '', phone: '', position: '',
        department: '', hireDate: new Date().toISOString().split('T')[0],
        salary: 0, status: 'ACTIVE'
    });

    useEffect(() => {
        loadData();
    }, [page, perPage, tab, search]);

    const loadData = async () => {
        try {
            setLoading(true);
            if (tab === 0 || tab === 3) {
                const data = search
                    ? await employeeService.searchEmployees(search, page, perPage)
                    : await employeeService.getAllEmployees(page, perPage);
                setEmployees(data.content || []);
                setTotalEmployees(data.totalElements || 0);
            } else if (tab === 1) {
                const onbData = await employeeService.getEmployeesByStatus('ONBOARDING').catch(() => []);
                setOnboardingList(Array.isArray(onbData) ? onbData : onbData?.content || []);
            } else if (tab === 2) {
                const data = await employeeService.getLeaveRequests();
                setLeaveRequests(data || []);
            }

            const [statsData, projData] = await Promise.all([
                employeeService.getEmployeeStats(),
                projectService.getAllProjectsList()
            ]);
            setStats(statsData);
            setProjects(projData);
        } catch (error) {
            console.error('Failed to load employee data:', error);
            setSnackbar({ open: true, message: 'Failed to load employee data', severity: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleAddEmployee = async () => {
        try {
            await employeeService.createEmployee(formData);
            setAddOpen(false);
            setSnackbar({ open: true, message: 'Employee added successfully', severity: 'success' });
            loadData();
        } catch (error) {
            console.error('Failed to add employee:', error);
            setSnackbar({ open: true, message: 'Failed to add employee', severity: 'error' });
        }
    };

    const pendingHR = leaveRequests.filter(l => l.managerStatus === 'APPROVED' && l.hrStatus === 'PENDING');

    const openProfile = (emp) => { setSelectedEmp(emp); setProfileOpen(true); };

    return (
        <Box>
            {/* Header */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box>
                    <Typography variant="h4" fontFamily="var(--font-display)" fontWeight={700} color="var(--color-text-primary)">{isHR ? 'HR — Employee Management' : 'Employees'}</Typography>
                    <Typography variant="body2" color="var(--color-text-secondary)">
                        {isHR ? 'Onboarding · Leave management · Work permits · Certifications' : 'View and manage employees'}
                    </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                        variant="outlined"
                        size="small"
                        startIcon={<Refresh sx={{ fontSize: 16 }} />}
                        onClick={loadData}
                        sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '8px' }}
                    >
                        Refresh
                    </Button>
                    {isHR && (
                        <Button
                            variant="contained"
                            size="small"
                            startIcon={<Add sx={{ fontSize: 16 }} />}
                            onClick={() => setAddOpen(true)}
                            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '8px' }}
                        >
                            New Worker
                        </Button>
                    )}
                </Box>
            </Box>

            {/* KPI Cards */}
            <Grid container spacing={1.5} sx={{ mb: 2 }}>
                {[
                    { title: 'Total Workforce', value: stats?.totalEmployees || 0, subtitle: `${stats?.terminatedCount || 0} terminated`, icon: People, colorClass: 'var(--color-primary)' },
                    { title: 'Onboarding', value: stats?.onboardingCount || onboardingList.length, subtitle: 'in pipeline', icon: PersonAdd, colorClass: 'var(--color-success)' },
                    { title: 'Pending Leave', value: pendingHR.length, subtitle: 'Awaiting HR approval', icon: EventBusy, colorClass: 'var(--color-warning)' },
                    { title: 'Expiring Permits', value: stats?.expiringPermitsCount || 0, subtitle: 'Next 30 days', icon: Warning, colorClass: 'var(--color-error)' },
                ].map((c, i) => (
                    <Grid item xs={6} sm={3} key={c.title}><StatCard {...c} delay={i * 50} /></Grid>
                ))}
            </Grid>

            {/* Tabs */}
            <Tabs value={tab} onChange={(_, v) => { setTab(v); setPage(0); }} sx={{ mb: 2, '& .MuiTab-root': { textTransform: 'none', fontWeight: 600, fontSize: '0.85rem' } }}>
                <Tab label="Employee Directory" />
                <Tab label="Onboarding" />
                <Tab label={<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>Leave Management {pendingHR.length > 0 && <Chip label={pendingHR.length} size="small" sx={{ bgcolor: '#D97706', color: '#fff', fontWeight: 700, fontSize: '0.6rem', height: 18, minWidth: 18 }} />}</Box>} />
                <Tab label="Work Permits & Certs" />
            </Tabs>

            {/* ═══ TAB 0: EMPLOYEE DIRECTORY ═══ */}
            {tab === 0 && (
                <Card sx={{ border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', boxShadow: 'none' }}>
                    <Box sx={{ p: 2, pb: 1 }}>
                        <TextField size="small" placeholder="Search by name, project, nationality…" value={search} onChange={e => { setSearch(e.target.value); setPage(0); }} InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 18 }} /></InputAdornment> }} sx={{ width: 320 }} />
                    </Box>
                    <TableContainer>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Employee</TableCell>
                                    <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Role</TableCell>
                                    <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Project</TableCell>
                                    <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Nationality</TableCell>
                                    <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Permit Status</TableCell>
                                    <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Skill Tier</TableCell>
                                    <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Joined</TableCell>
                                    <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="center">Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {employees.map(emp => (
                                    <TableRow key={emp.id} hover>
                                        <TableCell>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <Avatar sx={{ width: 28, height: 28, fontSize: '0.6rem', background: 'linear-gradient(135deg, #3B82F6, #6366F1)' }}>{emp.firstName?.[0]}{emp.lastName?.[0]}</Avatar>
                                                <Typography variant="body2" fontWeight={600} fontSize="0.78rem">{emp.firstName} {emp.lastName}</Typography>
                                            </Box>
                                        </TableCell>
                                        <TableCell><Typography variant="caption">{emp.position}</Typography></TableCell>
                                        <TableCell><Typography variant="caption">{emp.projectName || '-'}</Typography></TableCell>
                                        <TableCell><Chip label={emp.nationality || 'N/A'} size="small" sx={{ fontWeight: 700, fontSize: '0.6rem', height: 20, bgcolor: '#F1F5F9' }} /></TableCell>
                                        <TableCell>{expiryChip(emp.workPermitExpiry)}</TableCell>
                                        <TableCell><Chip label={emp.skillLevel || 'N/A'} size="small" sx={{ fontWeight: 700, fontSize: '0.6rem', height: 20, bgcolor: emp.skillLevel === 'R1' ? '#ECFDF5' : emp.skillLevel === 'Local' ? '#EFF6FF' : '#F1F5F9', color: emp.skillLevel === 'R1' ? '#059669' : emp.skillLevel === 'Local' ? '#3B82F6' : '#64748B' }} /></TableCell>
                                        <TableCell><Typography variant="caption">{emp.joiningDate ? new Date(emp.joiningDate).toLocaleDateString() : '-'}</Typography></TableCell>
                                        <TableCell align="center">
                                            <Tooltip title="View Profile"><IconButton size="small" onClick={() => openProfile(emp)}><Visibility sx={{ fontSize: 16 }} /></IconButton></Tooltip>
                                            {isHR && <Tooltip title="Edit"><IconButton size="small"><Edit sx={{ fontSize: 16 }} /></IconButton></Tooltip>}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                    <TablePagination component="div" count={totalEmployees} page={page} onPageChange={(_, p) => setPage(p)} rowsPerPage={perPage} onRowsPerPageChange={e => { setPerPage(parseInt(e.target.value)); setPage(0); }} rowsPerPageOptions={[5, 10, 25]} />
                </Card>
            )}

            {/* ═══ TAB 1: ONBOARDING PIPELINE ═══ */}
            {tab === 1 && (
                <Card sx={{ border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', boxShadow: 'none' }}>
                    <Box sx={{ p: 2, pb: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="h6" fontWeight={700} fontSize="1rem">Onboarding Pipeline</Typography>
                        <Button variant="contained" size="small" startIcon={<Add sx={{ fontSize: 14 }} />} onClick={() => setAddOpen(true)} sx={{ textTransform: 'none', fontWeight: 600 }}>New Worker</Button>
                    </Box>
                    {onboardingList.length > 0 ? onboardingList.map(o => (
                        <Box key={o.id} sx={{ px: 2, py: 1.5, borderBottom: '1px solid #F1F5F9' }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                                    <Avatar sx={{ width: 32, height: 32, fontSize: '0.65rem', background: 'linear-gradient(135deg, #3B82F6, #6366F1)' }}>{o.firstName?.[0]}{o.lastName?.[0]}</Avatar>
                                    <Box>
                                        <Typography variant="body2" fontWeight={700}>{o.firstName} {o.lastName}</Typography>
                                        <Typography variant="caption" color="text.secondary">{o.position || 'Worker'} · {o.projectName || '-'} · {o.nationality || 'N/A'}</Typography>
                                    </Box>
                                </Box>
                                <Chip label={o.status || 'ONBOARDING'} size="small" sx={{ bgcolor: '#EFF6FF', color: '#3B82F6', fontWeight: 700, fontSize: '0.65rem' }} />
                            </Box>
                        </Box>
                    )) : (
                        <Box sx={{ p: 4, textAlign: 'center' }}>
                            <Typography variant="caption" color="text.secondary">No employees in onboarding pipeline</Typography>
                        </Box>
                    )}
                </Card>
            )}

            {/* ═══ TAB 2: LEAVE MANAGEMENT ═══ */}
            {tab === 2 && (
                <Box>
                    {/* Pending HR Action */}
                    {pendingHR.length > 0 && (
                        <Card sx={{ mb: 1.5, border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', boxShadow: 'none' }}>
                            <Box sx={{ p: 2, pb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Typography variant="subtitle2" fontWeight={700} color="warning.main">⏳ Pending HR Approval</Typography>
                                <Chip label={pendingHR.length} size="small" sx={{ bgcolor: '#D97706', color: '#fff', fontWeight: 700, height: 20 }} />
                            </Box>
                            <TableContainer>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Employee</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Type</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Period</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="center">Days</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Balance</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Manager</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Reason</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="center">Actions</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {pendingHR.map(l => (
                                            <TableRow key={l.id} hover sx={{ bgcolor: '#FFFDF5' }}>
                                                <TableCell>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                        <Avatar sx={{ width: 24, height: 24, fontSize: '0.55rem', background: 'linear-gradient(135deg, #3B82F6, #6366F1)' }}>{l.name.split(' ').map(n => n[0]).join('').slice(0, 2)}</Avatar>
                                                        <Box>
                                                            <Typography variant="body2" fontWeight={600} fontSize="0.78rem">{l.name}</Typography>
                                                            <Typography variant="caption" color="text.secondary" fontSize="0.6rem">{l.project}</Typography>
                                                        </Box>
                                                    </Box>
                                                </TableCell>
                                                <TableCell><Chip label={l.type} size="small" sx={{ fontWeight: 600, fontSize: '0.6rem', height: 20 }} /></TableCell>
                                                <TableCell><Typography variant="caption">{l.from} → {l.to}</Typography></TableCell>
                                                <TableCell align="center"><Typography variant="body2" fontWeight={700}>{l.days}</Typography></TableCell>
                                                <TableCell><Typography variant="caption">{l.balance - l.days} left</Typography></TableCell>
                                                <TableCell><Typography variant="caption">✓ {l.manager}</Typography></TableCell>
                                                <TableCell><Typography variant="caption" sx={{ maxWidth: 100, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{l.reason}</Typography></TableCell>
                                                <TableCell align="center">
                                                    <Box sx={{ display: 'flex', gap: 0.3, justifyContent: 'center' }}>
                                                        <Tooltip title="Approve"><IconButton size="small" sx={{ color: '#10B981' }} onClick={() => setSnackbar({ open: true, message: `Leave approved for ${l.name}` })}><ThumbUp sx={{ fontSize: 16 }} /></IconButton></Tooltip>
                                                        <Tooltip title="Reject"><IconButton size="small" sx={{ color: '#EF4444' }} onClick={() => setSnackbar({ open: true, message: `Leave rejected for ${l.name}` })}><ThumbDown sx={{ fontSize: 16 }} /></IconButton></Tooltip>
                                                    </Box>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Card>
                    )}

                    {/* All Leave Requests */}
                    <Card sx={{ border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', boxShadow: 'none' }}>
                        <Box sx={{ p: 2, pb: 1 }}><Typography variant="subtitle2" fontWeight={700}>All Leave Requests</Typography></Box>
                        <TableContainer>
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Employee</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Type</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Period</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="center">Days</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Manager</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Status</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {leaveRequests.map(l => {
                                        const status = leaveStatusColor(l.managerStatus, l.hrStatus);
                                        return (
                                            <TableRow key={l.id} hover>
                                                <TableCell>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                        <Avatar sx={{ width: 24, height: 24, fontSize: '0.55rem', background: 'linear-gradient(135deg, #3B82F6, #6366F1)' }}>{l.employeeName?.split(' ').map(n => n[0]).join('').slice(0, 2)}</Avatar>
                                                        <Typography variant="body2" fontWeight={600} fontSize="0.78rem">{l.employeeName}</Typography>
                                                    </Box>
                                                </TableCell>
                                                <TableCell><Chip label={l.leaveType} size="small" sx={{ fontWeight: 600, fontSize: '0.6rem', height: 20 }} /></TableCell>
                                                <TableCell><Typography variant="caption">{l.startDate} → {l.endDate}</Typography></TableCell>
                                                <TableCell align="center"><Typography variant="body2" fontWeight={600}>{l.totalDays}</Typography></TableCell>
                                                <TableCell><Typography variant="caption">{l.managerName || '-'}</Typography></TableCell>
                                                <TableCell><Chip label={status.label} size="small" sx={{ bgcolor: status.bg, color: status.color, fontWeight: 700, fontSize: '0.6rem', height: 20 }} /></TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Card>
                </Box>
            )}

            {/* ═══ TAB 3: WORK PERMITS & CERTIFICATIONS ═══ */}
            {tab === 3 && (
                <Card sx={{ border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', boxShadow: 'none' }}>
                    <Box sx={{ p: 2, pb: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="h6" fontWeight={700} fontSize="1rem">Work Permits & Certifications</Typography>
                        <Button variant="outlined" size="small" startIcon={<Download sx={{ fontSize: 14 }} />} onClick={() => setSnackbar({ open: true, message: 'Exporting employee records...' })} sx={{ textTransform: 'none', fontWeight: 600 }}>Export</Button>
                    </Box>
                    <TableContainer>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Employee</TableCell>
                                    <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Nationality</TableCell>
                                    <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Permit Type</TableCell>
                                    <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Permit No.</TableCell>
                                    <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Permit Expiry</TableCell>
                                    <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>CSOC/SICW</TableCell>
                                    <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Medical Ins.</TableCell>
                                    <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Bond</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {employees.filter(e => e.status === 'ACTIVE').map(emp => (
                                    <TableRow key={emp.id} hover>
                                        <TableCell>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <Avatar sx={{ width: 24, height: 24, fontSize: '0.55rem', background: 'linear-gradient(135deg, #3B82F6, #6366F1)' }}>{emp.firstName?.[0]}{emp.lastName?.[0]}</Avatar>
                                                <Box>
                                                    <Typography variant="body2" fontWeight={600} fontSize="0.78rem">{emp.firstName} {emp.lastName}</Typography>
                                                    <Typography variant="caption" color="text.secondary" fontSize="0.6rem">{emp.projectName || '-'}</Typography>
                                                </Box>
                                            </Box>
                                        </TableCell>
                                        <TableCell><Chip label={emp.nationality || 'N/A'} size="small" sx={{ fontWeight: 700, fontSize: '0.6rem', height: 20 }} /></TableCell>
                                        <TableCell><Typography variant="caption">{emp.workPermitType || '-'}</Typography></TableCell>
                                        <TableCell><Typography variant="caption" fontWeight={600}>{emp.workPermitNo || '-'}</Typography></TableCell>
                                        <TableCell>{expiryChip(emp.workPermitExpiry)}</TableCell>
                                        <TableCell>{expiryChip(emp.csocExpiry)}</TableCell>
                                        <TableCell>{expiryChip(emp.medicalInsuranceExpiry)}</TableCell>
                                        <TableCell>
                                            <Chip label={emp.securityBondStatus || 'N/A'} size="small" sx={{ fontWeight: 600, fontSize: '0.6rem', height: 20, bgcolor: emp.securityBondStatus === 'Active' ? '#ECFDF5' : emp.securityBondStatus === 'Overdue' ? '#FEE2E2' : '#F1F5F9', color: emp.securityBondStatus === 'Active' ? '#059669' : emp.securityBondStatus === 'Overdue' ? '#DC2626' : '#94A3B8' }} />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Card>
            )}

            {/* ═══ ADD NEW WORKER DIALOG ═══ */}
            <Dialog open={addOpen} onClose={() => setAddOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle><Typography variant="h6" fontWeight={700}>Add New Worker</Typography></DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {/* Country Toggle */}
                        <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                            <Chip label="🇸🇬 Singapore" onClick={() => setCountry('SG')} sx={{ fontWeight: 700, bgcolor: country === 'SG' ? '#3B82F6' : '#F1F5F9', color: country === 'SG' ? '#fff' : '#64748B', cursor: 'pointer' }} />
                            <Chip label="🇲🇾 Malaysia" onClick={() => setCountry('MY')} sx={{ fontWeight: 700, bgcolor: country === 'MY' ? '#3B82F6' : '#F1F5F9', color: country === 'MY' ? '#fff' : '#64748B', cursor: 'pointer' }} />
                        </Box>

                        <Typography variant="subtitle2" fontWeight={700} color="text.secondary">Personal Details</Typography>
                        <Grid container spacing={2}>
                            <Grid size={6}><TextField label="First Name" fullWidth size="small" value={formData.firstName} onChange={e => setFormData({ ...formData, firstName: e.target.value })} /></Grid>
                            <Grid size={6}><TextField label="Last Name" fullWidth size="small" value={formData.lastName} onChange={e => setFormData({ ...formData, lastName: e.target.value })} /></Grid>
                            <Grid size={6}><TextField label="Email" fullWidth size="small" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} /></Grid>
                            <Grid size={6}><TextField label="Phone" fullWidth size="small" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} /></Grid>
                        </Grid>

                        <Divider sx={{ my: 1 }} />
                        <Typography variant="subtitle2" fontWeight={700} color="text.secondary">Employment</Typography>
                        <Grid container spacing={2}>
                            <Grid size={6}><TextField select label="Role/Position" fullWidth size="small" value={formData.position} onChange={e => setFormData({ ...formData, position: e.target.value })}>{['Mason', 'Electrician', 'Plumber', 'Welder', 'Carpenter', 'Painter', 'General Worker', 'Crane Operator', 'Safety Officer', 'Site Foreman', 'HR Manager', 'Project Manager'].map(r => <MenuItem key={r} value={r}>{r}</MenuItem>)}</TextField></Grid>
                            <Grid size={6}><TextField label="Department" fullWidth size="small" value={formData.department} onChange={e => setFormData({ ...formData, department: e.target.value })} /></Grid>
                            <Grid size={6}><TextField label="Start Date" type="date" fullWidth size="small" value={formData.hireDate} onChange={e => setFormData({ ...formData, hireDate: e.target.value })} InputLabelProps={{ shrink: true }} /></Grid>
                            <Grid size={6}><TextField label="Base Salary ($)" type="number" fullWidth size="small" value={formData.salary} onChange={e => setFormData({ ...formData, salary: e.target.value })} /></Grid>
                        </Grid>

                        <Divider sx={{ my: 1 }} />
                        <Typography variant="subtitle2" fontWeight={700} color="text.secondary">
                            {country === 'SG' ? '🇸🇬 Singapore — MOM Requirements' : '🇲🇾 Malaysia — CIDB/FWCMS Requirements'}
                        </Typography>
                        {country === 'SG' ? (
                            <Grid container spacing={2}>
                                <Grid size={6}><TextField label="IPA Number" fullWidth size="small" placeholder="IPA-XXXX" /></Grid>
                                <Grid size={6}><TextField label="IPA Expiry" type="date" fullWidth size="small" InputLabelProps={{ shrink: true }} /></Grid>
                                <Grid size={6}><TextField select label="Skill Tier" fullWidth size="small" defaultValue="R2"><MenuItem value="R1">R1 — Higher Skilled</MenuItem><MenuItem value="R2">R2 — Basic Skilled</MenuItem></TextField></Grid>
                                <Grid size={6}><TextField label="Monthly Levy ($)" type="number" fullWidth size="small" placeholder="300–950" /></Grid>
                                <Grid size={6}><TextField label="CSOC Cert Date" type="date" fullWidth size="small" InputLabelProps={{ shrink: true }} helperText="Construction Safety Orientation" /></Grid>
                                <Grid size={6}><TextField label="Medical Insurance Expiry" type="date" fullWidth size="small" InputLabelProps={{ shrink: true }} helperText="Min S$60K coverage" /></Grid>
                                <Grid size={6}><TextField select label="Security Bond" fullWidth size="small" defaultValue="Required"><MenuItem value="Required">Required (S$5,000)</MenuItem><MenuItem value="N/A">N/A (Malaysian)</MenuItem></TextField></Grid>
                                <Grid size={6}><TextField select label="SIP Completed" fullWidth size="small" defaultValue="No"><MenuItem value="Yes">Yes</MenuItem><MenuItem value="No">No</MenuItem></TextField></Grid>
                            </Grid>
                        ) : (
                            <Grid container spacing={2}>
                                <Grid size={6}><TextField label="FWCMS Ref" fullWidth size="small" placeholder="FWCMS-XXXX" /></Grid>
                                <Grid size={6}><TextField label="ePLKS Number" fullWidth size="small" placeholder="PLKS-XXXX" /></Grid>
                                <Grid size={6}><TextField label="ePLKS Expiry" type="date" fullWidth size="small" InputLabelProps={{ shrink: true }} /></Grid>
                                <Grid size={6}><TextField label="SICW Cert Date" type="date" fullWidth size="small" InputLabelProps={{ shrink: true }} helperText="Safety Induction Course" /></Grid>
                                <Grid size={6}><TextField label="CIDB Green Card No." fullWidth size="small" placeholder="GC-XXXX" /></Grid>
                                <Grid size={6}><TextField label="Green Card Expiry" type="date" fullWidth size="small" InputLabelProps={{ shrink: true }} /></Grid>
                                <Grid size={6}><TextField select label="FWHSS Insurance" fullWidth size="small" defaultValue="Pending"><MenuItem value="Active">Active</MenuItem><MenuItem value="Pending">Pending</MenuItem></TextField></Grid>
                                <Grid size={6}><TextField select label="FWCS Insurance" fullWidth size="small" defaultValue="Pending"><MenuItem value="Active">Active</MenuItem><MenuItem value="Pending">Pending</MenuItem></TextField></Grid>
                            </Grid>
                        )}
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setAddOpen(false)}>Cancel</Button>
                    <Button variant="contained" startIcon={<PersonAdd />} onClick={handleAddEmployee} sx={{ textTransform: 'none', fontWeight: 600 }}>Create Employee</Button>
                </DialogActions>
            </Dialog>

            {/* ═══ EMPLOYEE PROFILE DIALOG ═══ */}
            <Dialog open={profileOpen} onClose={() => setProfileOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle><Typography variant="h6" fontWeight={700}>Employee Profile</Typography></DialogTitle>
                <DialogContent>
                    {selectedEmp && (
                        <Box sx={{ pt: 1 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                                <Avatar sx={{ width: 48, height: 48, fontSize: '1rem', background: 'linear-gradient(135deg, #3B82F6, #6366F1)' }}>{selectedEmp.firstName?.[0]}{selectedEmp.lastName?.[0]}</Avatar>
                                <Box>
                                    <Typography variant="h6" fontWeight={700}>{selectedEmp.firstName} {selectedEmp.lastName}</Typography>
                                    <Typography variant="body2" color="text.secondary">{selectedEmp.position} · {selectedEmp.projectName || '-'}</Typography>
                                </Box>
                            </Box>
                            {[
                                { section: 'Personal', items: [['Nationality', selectedEmp.nationality], ['DOB', selectedEmp.dateOfBirth], ['Passport', selectedEmp.passportNo], ['Passport Expiry', selectedEmp.passportExpiry]] },
                                { section: 'Employment', items: [['Join Date', selectedEmp.joiningDate], ['Base Salary', `$${selectedEmp.baseSalary}`], ['Skill Level', selectedEmp.skillLevel], ['Status', selectedEmp.status]] },
                                { section: 'Permits & Certs', items: [['Permit Type', selectedEmp.workPermitType], ['Permit No.', selectedEmp.workPermitNo], ['Permit Expiry', selectedEmp.workPermitExpiry], ['CSOC Expiry', selectedEmp.csocExpiry], ['Medical Insurance', selectedEmp.medicalInsuranceExpiry], ['Security Bond', selectedEmp.securityBondStatus]] },
                            ].map(sec => (
                                <Box key={sec.section} sx={{ mb: 2 }}>
                                    <Typography variant="subtitle2" fontWeight={700} color="text.secondary" sx={{ mb: 0.5 }}>{sec.section}</Typography>
                                    <Box sx={{ bgcolor: '#F8FAFC', borderRadius: 2, p: 1.5 }}>
                                        {sec.items.map(([key, val], i) => (
                                            <Box key={key} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.4, borderBottom: i < sec.items.length - 1 ? '1px solid #E2E8F0' : 'none' }}>
                                                <Typography variant="caption" color="text.secondary">{key}</Typography>
                                                <Typography variant="caption" fontWeight={600}>{val}</Typography>
                                            </Box>
                                        ))}
                                    </Box>
                                </Box>
                            ))}
                        </Box>
                    )}
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setProfileOpen(false)}>Close</Button>
                    {isHR && <Button variant="contained" startIcon={<Edit />} sx={{ textTransform: 'none', fontWeight: 600 }}>Edit Profile</Button>}
                </DialogActions>
            </Dialog>

            <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar({ ...snackbar, open: false })} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
                <Alert severity="success" variant="filled" onClose={() => setSnackbar({ ...snackbar, open: false })}>{snackbar.message}</Alert>
            </Snackbar>
        </Box>
    );
}
