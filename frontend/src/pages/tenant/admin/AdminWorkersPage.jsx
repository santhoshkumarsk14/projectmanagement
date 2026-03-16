import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box, Typography, Button, Card, Grid, TextField, MenuItem,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TablePagination,
    Paper, Chip, IconButton, InputAdornment
} from '@mui/material';
import { Add, Search, Visibility, Edit, Person, Engineering } from '@mui/icons-material';
import workerService from '../../../services/workerService';
import { STATUS_CONFIG } from '../../../config/constants';
import { TableSkeleton, CardSkeleton } from '../../../components/ui/Skeleton';

/**
 * AdminWorkersPage - Full workforce management for OPERATIONS_ADMIN
 * Features: Create, edit, full lifecycle management
 */
export default function AdminWorkersPage() {
    const navigate = useNavigate();
    const [workers, setWorkers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [categoryFilter, setCategoryFilter] = useState('ALL');
    const [categories, setCategories] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const [workersData, categoriesData] = await Promise.all([
                workerService.getAllWorkers(),
                workerService.getCategories()
            ]);
            setWorkers(workersData);
            setCategories(categoriesData);
        } catch (error) {
            console.error('Failed to load workers:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredWorkers = workers.filter(worker => {
        const matchesSearch = worker.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            worker.icPassportNo?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'ALL' || worker.status === statusFilter;
        const matchesCategory = categoryFilter === 'ALL' || worker.categoryId === categoryFilter;
        return matchesSearch && matchesStatus && matchesCategory;
    });

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
                <Box>
                    <Typography variant="h4" fontFamily="var(--font-display)" fontWeight={700} color="var(--color-text-primary)">
                        Worker Registry (Admin)
                    </Typography>
                    <Typography variant="body2" color="var(--color-text-secondary)">
                        Full lifecycle workforce management
                    </Typography>
                </Box>
                <Button
                    variant="contained"
                    startIcon={<Add />}
                    onClick={() => navigate('/app/admin/workers/new')}
                    sx={{ borderRadius: '10px', textTransform: 'none', fontWeight: 600 }}
                >
                    Onboard Worker
                </Button>
            </Box>

            {loading && !workers.length ? (
                <Grid container spacing={3} mb={4}>
                    {[1, 2].map((i) => (
                        <Grid item xs={12} md={3} key={i}>
                            <Card sx={{ p: 2, height: 80, borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                                <CardSkeleton count={1} />
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            ) : (
                <Grid container spacing={3} mb={4}>
                    <Grid item xs={12} md={3}>
                        <Card sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2, borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                            <Box sx={{ p: 1.5, borderRadius: 'var(--radius-md)', bgcolor: 'primary.lighter', color: 'primary.main' }}>
                                <Person />
                            </Box>
                            <Box>
                                <Typography variant="h5" fontWeight={700}>{workers.length}</Typography>
                                <Typography variant="caption" color="text.secondary">Total Workforce</Typography>
                            </Box>
                        </Card>
                    </Grid>
                    <Grid item xs={12} md={3}>
                        <Card sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2, borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                            <Box sx={{ p: 1.5, borderRadius: 'var(--radius-md)', bgcolor: 'success.lighter', color: 'success.main' }}>
                                <Engineering />
                            </Box>
                            <Box>
                                <Typography variant="h5" fontWeight={700}>{workers.filter(w => w.status === 'ACTIVE').length}</Typography>
                                <Typography variant="caption" color="text.secondary">Active Deployment</Typography>
                            </Box>
                        </Card>
                    </Grid>
                </Grid>
            )}

            <Card sx={{ mb: 4, p: 2, borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} md={4}>
                        <TextField
                            fullWidth
                            placeholder="Search name or ID..."
                            size="small"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            InputProps={{ startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> }}
                        />
                    </Grid>
                    <Grid item xs={12} md={3}>
                        <TextField select fullWidth size="small" label="Status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                            <MenuItem value="ALL">All Statuses</MenuItem>
                            <MenuItem value="ACTIVE">Active</MenuItem>
                            <MenuItem value="INACTIVE">Inactive</MenuItem>
                            <MenuItem value="ON_LEAVE">On Leave</MenuItem>
                            <MenuItem value="TERMINATED">Terminated</MenuItem>
                        </TextField>
                    </Grid>
                    <Grid item xs={12} md={3}>
                        <TextField select fullWidth size="small" label="Category" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                            <MenuItem value="ALL">All Categories</MenuItem>
                            {categories.map(cat => (<MenuItem key={cat.id} value={cat.id}>{cat.name}</MenuItem>))}
                        </TextField>
                    </Grid>
                </Grid>
            </Card>

            <TableContainer component={Paper} sx={{ borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                {loading ? (
                    <Box sx={{ p: 2 }}><TableSkeleton rows={8} columns={6} /></Box>
                ) : (
                    <Table>
                        <TableHead sx={{ bgcolor: 'var(--color-surface-hover)' }}>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 600 }}>Worker Details</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Category / Skill</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Employment</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Contact</TableCell>
                                <TableCell sx={{ fontWeight: 600 }} align="right">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {filteredWorkers.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((worker) => {
                                const status = STATUS_CONFIG.WORKER[worker.status] || STATUS_CONFIG.WORKER.INACTIVE;
                                return (
                                    <TableRow key={worker.id} hover>
                                        <TableCell>
                                            <Box display="flex" alignItems="center" gap={2}>
                                                <Box sx={{
                                                    width: 40, height: 40, borderRadius: '10px', bgcolor: 'primary.main',
                                                    color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                    fontWeight: 800, fontSize: '0.9rem'
                                                }}>
                                                    {worker.fullName?.charAt(0)}
                                                </Box>
                                                <Box>
                                                    <Typography variant="body2" fontWeight={700}>{worker.fullName}</Typography>
                                                    <Typography variant="caption" color="text.secondary">ID: {worker.icPassportNo}</Typography>
                                                </Box>
                                            </Box>
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2">{worker.categoryName || 'General'}</Typography>
                                            <Typography variant="caption" color="text.secondary">{worker.skillLevel}</Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Chip label={worker.employmentType} size="small" variant="outlined" sx={{ borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600 }} />
                                        </TableCell>
                                        <TableCell>
                                            <Chip label={status.label} size="small" sx={{ bgcolor: status.bg, color: status.color, fontWeight: 700, fontSize: '0.75rem' }} />
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2">{worker.phone}</Typography>
                                            <Typography variant="caption" color="text.secondary">{worker.email}</Typography>
                                        </TableCell>
                                        <TableCell align="right">
                                            <IconButton size="small" onClick={() => navigate(`/app/admin/workers/${worker.id}`)}>
                                                <Visibility fontSize="small" />
                                            </IconButton>
                                            <IconButton size="small" onClick={() => navigate(`/app/admin/workers/edit/${worker.id}`)}>
                                                <Edit fontSize="small" />
                                            </IconButton>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                )}
                <TablePagination
                    component="div"
                    count={filteredWorkers.length}
                    page={page}
                    onPageChange={(e, p) => setPage(p)}
                    rowsPerPage={rowsPerPage}
                    onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
                    rowsPerPageOptions={[5, 10, 25, 50]}
                />
            </TableContainer>
        </Box>
    );
}
