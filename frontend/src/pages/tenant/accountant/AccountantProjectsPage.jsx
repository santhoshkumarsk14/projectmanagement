import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Typography, Box, Card, CardContent, Grid, LinearProgress, Chip,
    IconButton, Alert, TableContainer, Table, TableHead, TableRow,
    TableCell, TableBody, TablePagination, Tooltip, TextField, InputAdornment
} from '@mui/material';
import { Visibility, Search, LocationOn, AttachMoney, Business, Assignment, TrendingUp } from '@mui/icons-material';
import projectService from '../../../services/projectService';
import { STATUS_CONFIG } from '../../../config/constants';
import { TableSkeleton, CardSkeleton } from '../../../components/ui/Skeleton';

/**
 * AccountantProjectsPage - Financial tracking view for ACCOUNTANT
 * Features: Budget tracking, cost analysis, financial reporting
 * Permissions: Read-only financial data
 */
export default function AccountantProjectsPage() {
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

    const totalBudget = projects.reduce((acc, p) => acc + (p.totalBudget || 0), 0);
    const totalActualCost = projects.reduce((acc, p) => acc + (p.actualCost || 0), 0);
    const budgetUtilization = totalBudget > 0 ? ((totalActualCost / totalBudget) * 100).toFixed(1) : 0;

    return (
        <Box sx={{ width: '100%' }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Box>
                    <Typography variant="h4" fontFamily="var(--font-display)" fontWeight={700} color="var(--color-text-primary)">
                        Project Financial Overview
                    </Typography>
                    <Typography variant="body2" color="var(--color-text-secondary)">
                        Budget tracking and cost analysis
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
                        { title: 'Total Budget', value: `$${totalBudget.toLocaleString()}`, icon: Assignment, colorClass: 'var(--color-primary)' },
                        { title: 'Actual Cost', value: `$${totalActualCost.toLocaleString()}`, icon: AttachMoney, colorClass: 'var(--color-info)' },
                        { title: 'Budget Utilization', value: `${budgetUtilization}%`, icon: TrendingUp, colorClass: parseFloat(budgetUtilization) > 90 ? 'var(--color-error)' : 'var(--color-success)' }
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
                    placeholder="Search projects..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    InputProps={{ startAdornment: <Search sx={{ color: 'text.secondary', mr: 1 }} fontSize="small" /> }}
                />
            </Card>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            <Card sx={{ borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                {loading ? (
                    <Box sx={{ p: 2 }}><TableSkeleton rows={8} columns={6} /></Box>
                ) : (
                    <TableContainer>
                        <Table>
                            <TableHead sx={{ bgcolor: 'var(--color-surface-hover)' }}>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 600 }}>Project</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Client</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Total Budget</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Actual Cost</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Variance</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {projects.map((project) => {
                                    const status = STATUS_CONFIG.PROJECT[project.status] || STATUS_CONFIG.PROJECT.PLANNED;
                                    const variance = (project.totalBudget || 0) - (project.actualCost || 0);
                                    const variancePercent = project.totalBudget > 0 ? ((variance / project.totalBudget) * 100).toFixed(1) : 0;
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
                                                <Typography variant="body2" fontWeight={600}>
                                                    ${(project.totalBudget || 0).toLocaleString()}
                                                </Typography>
                                            </TableCell>
                                            <TableCell>
                                                <Typography variant="body2" color={project.actualCost > project.totalBudget ? 'error.main' : 'text.primary'}>
                                                    ${(project.actualCost || 0).toLocaleString()}
                                                </Typography>
                                            </TableCell>
                                            <TableCell>
                                                <Box>
                                                    <Typography variant="body2" fontWeight={600} color={variance < 0 ? 'error.main' : 'success.main'}>
                                                        ${Math.abs(variance).toLocaleString()}
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary">
                                                        ({variance >= 0 ? '+' : '-'}{Math.abs(variancePercent)}%)
                                                    </Typography>
                                                </Box>
                                            </TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={status.label}
                                                    size="small"
                                                    sx={{ bgcolor: status.bg, color: status.color, fontWeight: 700, fontSize: '0.65rem', height: 22 }}
                                                />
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
