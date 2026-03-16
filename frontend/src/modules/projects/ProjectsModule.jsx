import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Typography, Box, Button, Card, CardContent, Grid, LinearProgress,
    Chip, IconButton, CircularProgress, Alert, Dialog, DialogTitle, Tooltip,
    DialogContent, DialogActions, TextField, MenuItem, Select, FormControl,
    InputLabel, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    TablePagination, Menu, InputAdornment, alpha,
    Stepper, Step, StepLabel
} from '@mui/material';
import { Add, Edit, Delete, Visibility, MoreVert, Search, Close, Flag, LocationOn, Description, Group, Business, Assignment, Person, ArrowBack, ArrowForward } from '@mui/icons-material';
import projectService from '../../services/projectService';
import clientService from '../../services/clientService';
import contractService from '../../services/contractService';
import employeeService from '../../services/employeeService';
import { useAuth } from '../../context/AuthContext';
import { STATUS_CONFIG } from '../../config/constants';
import { TableSkeleton, CardSkeleton } from '../../components/ui/Skeleton';

export default function ProjectsModule({ config }) {
    const { user, loading: authLoading } = useAuth();
    const navigate = useNavigate();

    const { title = 'Projects', subtitle = 'Physical Site / Scope Management', permissions = {} } = config || {};
    const { canCreate = false, canEdit = false, canDelete = false, viewPathPrefix = '' } = permissions;

    const [projects, setProjects] = useState([]);
    const [clients, setClients] = useState([]);
    const [contracts, setContracts] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalElements, setTotalElements] = useState(0);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editProject, setEditProject] = useState(null);
    const [anchorEl, setAnchorEl] = useState(null);
    const [selectedProject, setSelectedProject] = useState(null);
    const [activeStep, setActiveStep] = useState(0);

    const [formData, setFormData] = useState({
        contractId: '',
        name: '',
        description: '',
        projectCode: '',
        location: '',
        status: 'PLANNED',
        startDate: new Date().toISOString().split('T')[0],
        plannedEndDate: '',
        headcountRequired: 0,
        totalBudget: 0,
        actualCost: 0,
        progressPercentage: 0,
        supervisorId: '',
        notes: ''
    });

    useEffect(() => {
        if (!authLoading) {
            loadProjects();
            loadMetadata();
        }
    }, [authLoading, page, rowsPerPage, statusFilter]);

    useEffect(() => {
        const timer = setTimeout(() => {
            setPage(0);
            loadProjects();
        }, 500);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    const loadMetadata = async () => {
        try {
            const [clientsData, employeesData] = await Promise.all([
                clientService.getAllClients(),
                employeeService.getAllEmployees()
            ]);
            setClients(clientsData);
            setEmployees(employeesData);
        } catch (err) {
            console.error("Failed to load metadata", err);
        }
    };

    const loadProjects = async () => {
        try {
            setLoading(true);
            const data = await projectService.getAllProjects(page, rowsPerPage, 'createdAt', 'DESC', statusFilter || null, searchTerm || '');
            setProjects(data.content || []);
            setTotalElements(data.totalElements || 0);
            setError(null);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load projects');
        } finally {
            setLoading(false);
        }
    };

    const handleContractList = async (clientId) => {
        if (!clientId) return;
        try {
            const contractsData = await contractService.getContractsByClient(clientId);
            setContracts(contractsData);
        } catch (err) {
            console.error("Failed to load contracts", err);
        }
    };

    const handleSave = async () => {
        try {
            if (editProject) await projectService.updateProject(editProject.id, formData);
            else await projectService.createProject(formData);
            setDialogOpen(false);
            resetForm();
            loadProjects();
        } catch (err) { setError(err.response?.data?.message || 'Failed to save'); }
    };

    const resetForm = () => {
        setEditProject(null);
        setFormData({
            contractId: '', name: '', description: '', projectCode: '', location: '', status: 'PLANNED',
            startDate: new Date().toISOString().split('T')[0], plannedEndDate: '',
            headcountRequired: 0, totalBudget: 0, actualCost: 0, progressPercentage: 0,
            supervisorId: '', notes: ''
        });
        setContracts([]);
        setActiveStep(0);
    };

    const openEditDialog = async (project) => {
        setEditProject(project);

        // Fetch contracts for the client if available
        if (project.contractId) {
            try {
                const contract = await contractService.getContractById(project.contractId);
                await handleContractList(contract.clientId);
            } catch (err) {
                console.error("Failed to preload contracts", err);
            }
        }

        setFormData({
            contractId: project.contractId || '',
            name: project.name,
            description: project.description || '',
            projectCode: project.projectCode,
            location: project.location,
            status: project.status,
            startDate: project.startDate,
            plannedEndDate: project.plannedEndDate || '',
            headcountRequired: project.headcountRequired || 0,
            totalBudget: project.totalBudget || 0,
            actualCost: project.actualCost || 0,
            progressPercentage: project.progressPercentage || 0,
            supervisorId: project.supervisorId || '',
            notes: project.notes || ''
        });
        setDialogOpen(true);
    };

    return (
        <Box sx={{ width: '100%' }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Box>
                    <Typography variant="h4" fontFamily="var(--font-display)" fontWeight={700} color="var(--color-text-primary)">{title}</Typography>
                    <Typography variant="body2" color="var(--color-text-secondary)">{subtitle}</Typography>
                </Box>
                {canCreate && (
                    <Button variant="contained" startIcon={<Add />} onClick={() => { resetForm(); setDialogOpen(true); }}>
                        New Project
                    </Button>
                )}
            </Box>

            {loading && !projects.length ? (
                <Grid container spacing={2} sx={{ mb: 3 }}>
                    {[1, 2, 3].map((i) => (
                        <Grid item xs={12} sm={6} lg={4} key={i}>
                            <Card sx={{ height: 100, display: 'flex', alignItems: 'center', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', boxShadow: 'none' }}>
                                <CardContent sx={{ width: '100%' }}>
                                    <CardSkeleton count={1} />
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            ) : (
                <Grid container spacing={2} sx={{ mb: 3 }}>
                    {[
                        { title: 'Total Projects', value: totalElements, icon: Assignment, colorClass: 'var(--color-primary)' },
                        { title: 'Active Sites', value: projects.filter(p => p.status === 'IN_PROGRESS').length, icon: Business, colorClass: 'var(--color-success)' },
                        { title: 'Headcount Required', value: projects.reduce((acc, p) => acc + (p.headcountRequired || 0), 0), icon: Group, colorClass: 'var(--color-info)' }
                    ].map((card) => (
                        <Grid item xs={12} sm={6} lg={4} key={card.title}>
                            <Card sx={{
                                borderRadius: 'var(--radius-lg)',
                                border: '1px solid var(--color-border)',
                                backgroundColor: 'var(--color-surface)',
                                boxShadow: 'none',
                                transition: 'all var(--duration-fast) var(--ease-out-expo)',
                                '&:hover': {
                                    borderColor: 'var(--color-border-hover)',
                                    transform: 'translateY(-2px)'
                                }
                            }}>
                                <CardContent sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2, '&:last-child': { pb: 2 } }}>
                                    <Box sx={{
                                        width: 48, height: 48, borderRadius: 'var(--radius-sm)',
                                        backgroundColor: 'var(--color-surface-hover)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        border: '1px solid var(--color-border)'
                                    }}>
                                        <card.icon sx={{ color: card.colorClass, fontSize: 24 }} />
                                    </Box>
                                    <Box>
                                        <Typography variant="body2" sx={{ color: 'var(--color-text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', fontSize: '0.7rem' }}>{card.title}</Typography>
                                        <Typography variant="h5" fontFamily="var(--font-display)" fontWeight={700} sx={{ color: 'var(--color-text-primary)', mt: 0.5 }}>{card.value}</Typography>
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}

            {/* Filter Bar */}
            <Card sx={{ p: 2, mb: 3, borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', boxShadow: 'none' }}>
                <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth size="small"
                            placeholder="Search by name, site, or project code..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            InputProps={{ startAdornment: <Search sx={{ color: 'text.secondary', mr: 1 }} fontSize="small" /> }}
                        />
                    </Grid>
                    <Grid item xs={12} md={3}>
                        <FormControl fullWidth size="small">
                            <InputLabel>Status Filter</InputLabel>
                            <Select value={statusFilter} label="Status Filter" onChange={(e) => setPage(0) || setStatusFilter(e.target.value)}>
                                <MenuItem value="">All Statuses</MenuItem>
                                {Object.keys(STATUS_CONFIG.PROJECT).map(key => <MenuItem key={key} value={key}>{STATUS_CONFIG.PROJECT[key].label}</MenuItem>)}
                            </Select>
                        </FormControl>
                    </Grid>
                </Grid>
            </Card>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            <Card sx={{ overflow: 'hidden', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', boxShadow: 'none' }}>
                {loading ? (
                    <Box sx={{ p: 2 }}>
                        <TableSkeleton rows={8} columns={5} />
                    </Box>
                ) : (
                    <TableContainer>
                        <Table>
                            <TableHead sx={{ bgcolor: 'var(--color-surface-hover)' }}>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 600 }}>Project / Site</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Contract / Client</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Supervisor</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Progress</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {projects.map((project) => {
                                    const status = STATUS_CONFIG.PROJECT[project.status] || STATUS_CONFIG.PROJECT.PLANNED;
                                    return (
                                        <TableRow key={project.id} hover>
                                            <TableCell>
                                                <Typography variant="body2" fontWeight={600}>{project.name}</Typography>
                                                <Box display="flex" alignItems="center" gap={0.5} mt={0.5}>
                                                    <LocationOn sx={{ fontSize: 14, color: 'text.secondary' }} />
                                                    <Typography variant="caption" color="text.secondary">{project.location}</Typography>
                                                </Box>
                                            </TableCell>
                                            <TableCell>
                                                <Typography variant="body2">{project.contractName}</Typography>
                                                <Typography variant="caption" color="text.secondary">{project.clientName}</Typography>
                                            </TableCell>
                                            <TableCell>
                                                <Box display="flex" alignItems="center" gap={1}>
                                                    <Person sx={{ fontSize: 16, color: 'primary.main' }} />
                                                    <Typography variant="body2">{project.supervisorName || 'Not Assigned'}</Typography>
                                                </Box>
                                            </TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={status.label}
                                                    size="small"
                                                    sx={{
                                                        bgcolor: status.bg,
                                                        color: status.color,
                                                        fontWeight: 700,
                                                        fontSize: '0.65rem',
                                                        height: 22
                                                    }}
                                                />
                                            </TableCell>
                                            <TableCell sx={{ minWidth: 150 }}>
                                                <Box display="flex" alignItems="center" gap={1}>
                                                    <LinearProgress variant="determinate" value={project.progressPercentage || 0} sx={{ flex: 1, height: 6, borderRadius: 3 }} />
                                                    <Typography variant="caption" fontWeight={600}>{project.progressPercentage || 0}%</Typography>
                                                </Box>
                                            </TableCell>
                                            <TableCell>
                                                <Box display="flex" gap={0.5}>
                                                    <Tooltip title="View Details">
                                                        <IconButton size="small" onClick={() => navigate(`${viewPathPrefix}/${project.id}`)}>
                                                            <Visibility sx={{ fontSize: 18, color: 'primary.main' }} />
                                                        </IconButton>
                                                    </Tooltip>
                                                    <IconButton size="small" onClick={(e) => { setSelectedProject(project); setAnchorEl(e.currentTarget); }} aria-label="more actions">
                                                        <MoreVert sx={{ fontSize: 18 }} />
                                                    </IconButton>
                                                </Box>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}
                <TablePagination
                    component="div"
                    count={totalElements}
                    page={page}
                    onPageChange={(e, p) => setPage(p)}
                    rowsPerPage={rowsPerPage}
                    onRowsPerPageChange={(e) => setRowsPerPage(parseInt(e.target.value, 10))}
                />
            </Card>

            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
                <MenuItem onClick={() => { navigate(`${viewPathPrefix}/${selectedProject?.id}`); setAnchorEl(null); }}><Visibility sx={{ mr: 1, fontSize: 18 }} /> View Details</MenuItem>
                {canEdit && <MenuItem onClick={() => { openEditDialog(selectedProject); setAnchorEl(null); }}><Edit sx={{ mr: 1, fontSize: 18 }} /> Edit</MenuItem>}
                {canDelete && <MenuItem onClick={() => { if (window.confirm('Delete?')) projectService.deleteProject(selectedProject.id).then(loadProjects); setAnchorEl(null); }} sx={{ color: 'error.main' }}><Delete sx={{ mr: 1, fontSize: 18 }} /> Delete</MenuItem>}
            </Menu>

            <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ pb: 1 }}>
                    <Typography variant="h6" fontWeight={700}>
                        {editProject ? 'Edit Project' : 'Create New Project'}
                    </Typography>
                    <Stepper activeStep={activeStep} sx={{ mt: 2, mb: 1 }}>
                        <Step><StepLabel>Overview</StepLabel></Step>
                        <Step><StepLabel>Schedule</StepLabel></Step>
                        <Step><StepLabel>Resources</StepLabel></Step>
                    </Stepper>
                </DialogTitle>
                <DialogContent>
                    <Box sx={{ mt: 2, minHeight: 400 }}>
                        {activeStep === 0 && (
                            <Grid container spacing={2.5}>
                                <Grid item xs={12}>
                                    <TextField fullWidth label="Project / Site Name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} autoFocus />
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField fullWidth label="Site Address" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} />
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <FormControl fullWidth>
                                        <InputLabel>Client</InputLabel>
                                        <Select label="Client" onChange={(e) => handleContractList(e.target.value)}>
                                            {clients.map(c => <MenuItem key={c.id} value={c.id}>{c.clientName}</MenuItem>)}
                                        </Select>
                                    </FormControl>
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <FormControl fullWidth>
                                        <InputLabel>Select Contract</InputLabel>
                                        <Select
                                            label="Select Contract"
                                            value={formData.contractId}
                                            onChange={(e) => setFormData({ ...formData, contractId: e.target.value })}
                                        >
                                            {contracts.map(c => <MenuItem key={c.id} value={c.id}>{c.contractName}</MenuItem>)}
                                        </Select>
                                    </FormControl>
                                </Grid>
                            </Grid>
                        )}

                        {activeStep === 1 && (
                            <Grid container spacing={2.5}>
                                <Grid item xs={12} md={6}>
                                    <TextField fullWidth label="Start Date" type="date" InputLabelProps={{ shrink: true }} value={formData.startDate} onChange={(e) => setFormData({ ...formData, startDate: e.target.value })} />
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <TextField fullWidth label="Planned End Date" type="date" InputLabelProps={{ shrink: true }} value={formData.plannedEndDate} onChange={(e) => setFormData({ ...formData, plannedEndDate: e.target.value })} />
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField fullWidth label="Total Budget Amount" type="number" value={formData.totalBudget} onChange={(e) => setFormData({ ...formData, totalBudget: parseFloat(e.target.value) })} />
                                </Grid>
                            </Grid>
                        )}

                        {activeStep === 2 && (
                            <Grid container spacing={2.5}>
                                <Grid item xs={12} md={6}>
                                    <TextField fullWidth label="Headcount Required" type="number" value={formData.headcountRequired} onChange={(e) => setFormData({ ...formData, headcountRequired: parseInt(e.target.value) })} />
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <FormControl fullWidth>
                                        <InputLabel>Assign Supervisor</InputLabel>
                                        <Select
                                            label="Assign Supervisor"
                                            value={formData.supervisorId}
                                            onChange={(e) => setFormData({ ...formData, supervisorId: e.target.value })}
                                        >
                                            {employees.filter(e => e.role === 'SITE_SUPERVISOR').map(emp => (
                                                <MenuItem key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName}</MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField fullWidth multiline rows={2} label="Notes" value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} />
                                </Grid>
                                <Grid item xs={12}>
                                    <FormControl fullWidth>
                                        <InputLabel>Initial Status</InputLabel>
                                        <Select
                                            label="Initial Status"
                                            value={formData.status}
                                            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                        >
                                            <MenuItem value="PLANNED">Planning</MenuItem>
                                            <MenuItem value="IN_PROGRESS">Active</MenuItem>
                                            <MenuItem value="ON_HOLD">On Hold</MenuItem>
                                            <MenuItem value="COMPLETED">Completed</MenuItem>
                                        </Select>
                                    </FormControl>
                                </Grid>
                            </Grid>
                        )}
                    </Box>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2.5 }}>
                    <Button onClick={() => setDialogOpen(false)} color="inherit">Cancel</Button>
                    <Box sx={{ flex: 1 }} />
                    {activeStep > 0 && (
                        <Button onClick={() => setActiveStep(activeStep - 1)} startIcon={<ArrowBack />}>Back</Button>
                    )}
                    {activeStep < 2 ? (
                        <Button variant="contained" onClick={() => setActiveStep(activeStep + 1)} endIcon={<ArrowForward />}>Next</Button>
                    ) : (
                        <Button variant="contained" onClick={handleSave} disabled={loading}>{editProject ? 'Update Project' : 'Create Project'}</Button>
                    )}
                </DialogActions>
            </Dialog>
        </Box>
    );
}
