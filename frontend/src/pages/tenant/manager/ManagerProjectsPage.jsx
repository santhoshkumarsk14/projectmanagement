import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Typography, Box, Card, CardContent, Grid, LinearProgress, Chip,
    IconButton, Alert, TableContainer, Table, TableHead, TableRow,
    TableCell, TableBody, TablePagination, Tooltip, TextField, InputAdornment
} from '@mui/material';
import { Visibility, Search, LocationOn, Person, Business, Assignment, Group } from '@mui/icons-material';
import projectService from '../../../services/projectService';
import { STATUS_CONFIG } from '../../../config/constants';
import { TableSkeleton, CardSkeleton } from '../../../components/ui/Skeleton';

/**
 * ManagerProjectsPage - Assigned projects view for PROJECT_MANAGER
 * Features: View assigned projects, track progress, manage execution
 * Permissions: Read-only list, can edit project details
 */
export default function ManagerProjectsPage() {
    const navigate = useNavigate();
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalElements, setTotalElements] = useState(0);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        loadProjects();
    }, [page, rowsPerPage]);

    useEffect(() => {
        const timer = setTimeout(() => {
            setPage(0);
            loadProjects();
        }, 500);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    const loadProjects = async () => {
        try {
            setLoading(true);
            // Manager sees only their assigned projects
            const data = await projectService.getAllProjects(page, rowsPerPage, 'createdAt', 'DESC', null, searchTerm || '');
            setProjects(data.content || []);
            setTotalElements(data.totalElements || 0);
            setError(null);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load projects');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box sx={{ width: '100%' }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Box>
                    <Typography variant="h4" fontFamily="var(--font-display)" fontWeight={700} color="var(--color-text-primary)">
                        Assigned Projects
                    </Typography>
                    <Typography variant="body2" color="var(--color-text-secondary)">
                        Manage projects under your supervision
                    </Typography>
                </Box>
            </Box>

            {loading && !projects.length ? (
                <Grid container spacing={2} sx={{ mb: 3 }}>
                    {[1, 2, 3].map((i) => (
                        <Grid item xs={12} sm={6} lg={4} key={i}>
                            <Card sx={{ height: 100, borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                                <CardContent><CardSkeleton count={1} /></CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            ) : (
                <Grid container spacing={2} sx={{ mb: 3 }}>
                    {[
                        { title: 'My Projects', value: totalElements, icon: Assignment, colorClass: 'var(--color-primary)' },
                        { title: 'Active Sites', value: projects.filter(p => p.status === 'IN_PROGRESS').length, icon: Business, colorClass: 'var(--color-success)' },
                        { title: 'Total Workers', value: projects.reduce((acc, p) => acc + (p.headcountRequired || 0), 0), icon: Group, colorClass: 'var(--color-info)' }
                    ].map((card) => (
                        <Grid item xs={12} sm={6} lg={4} key={card.title}>
                            <Card sx={{
                                borderRadius: 'var(--radius-lg)',
                                border: '1px solid var(--color-border)',
                                backgroundColor: 'var(--color-surface)',
                                '&:hover': { borderColor: 'var(--color-border-hover)', transform: 'translateY(-2px)' }
                            }}>
                                <CardContent sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <Box sx={{
                                        width: 48, height: 48, borderRadius: 'var(--radius-sm)',
                                        backgroundColor: 'var(--color-surface-hover)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                                    }}>
                                        <card.icon sx={{ color: card.colorClass, fontSize: 24 }} />
                                    </Box>
                                    <Box>
                                        <Typography variant="body2" sx={{ color: 'var(--color-text-secondary)', fontWeight: 600, textTransform: 'uppercase', fontSize: '0.7rem' }}>
                                            {card.title}
                                        </Typography>
                                        <Typography variant="h5" fontFamily="var(--font-display)" fontWeight={700} color="var(--color-text-primary)">
                                            {card.value}
                                        </Typography>
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}

            <Card sx={{ p: 2, mb: 3, borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                <TextField
                    fullWidth size="small"
                    placeholder="Search assigned projects..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    InputProps={{ startAdornment: <Search sx={{ color: 'text.secondary', mr: 1 }} fontSize="small" /> }}
                />
            </Card>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            <Card sx={{ borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                {loading ? (
                    <Box sx={{ p: 2 }}><TableSkeleton rows={8} columns={5} /></Box>
                ) : (
                    <TableContainer>
                        <Table>
                            <TableHead sx={{ bgcolor: 'var(--color-surface-hover)' }}>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 600 }}>Project / Site</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Client</TableCell>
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
                                                <Typography variant="body2">{project.clientName}</Typography>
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
                                                    sx={{ bgcolor: status.bg, color: status.color, fontWeight: 700, fontSize: '0.65rem', height: 22 }}
                                                />
                                            </TableCell>
                                            <TableCell sx={{ minWidth: 150 }}>
                                                <Box display="flex" alignItems="center" gap={1}>
                                                    <LinearProgress variant="determinate" value={project.progressPercentage || 0} sx={{ flex: 1, height: 6, borderRadius: 3 }} />
                                                    <Typography variant="caption" fontWeight={600}>{project.progressPercentage || 0}%</Typography>
                                                </Box>
                                            </TableCell>
                                            <TableCell>
                                                <Tooltip title="View & Manage">
                                                    <IconButton size="small" onClick={() => navigate(`/app/manager/projects/${project.id}`)}>
                                                        <Visibility sx={{ fontSize: 18, color: 'primary.main' }} />
                                                    </IconButton>
                                                </Tooltip>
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
        </Box>
    );
}
