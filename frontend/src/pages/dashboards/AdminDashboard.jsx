import { useState, useEffect } from 'react';
import {
    Box, Typography, Grid, Card, CardContent, LinearProgress, Chip, Avatar,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    Tooltip, Button, IconButton, Tabs, Tab, Divider, TablePagination, CircularProgress,
    Stack, List, ListItem, ListItemAvatar, ListItemText, Paper
} from '@mui/material';
import {
    Business, People, AccountBalance, Inventory2, TrendingUp,
    CheckCircle, Warning, Schedule, PauseCircle, Handyman,
    ThumbUp, ThumbDown, MonetizationOn, Groups, Star,
    Construction, ArrowForward, MoreVert, Speed, AccountBalanceWallet,
    Assignment, Assessment, Security, Policy, Campaign, NotificationsActive,
    ElectricBolt, Radar, Explore
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import ownerService from '../../services/ownerService';
import projectService from '../../services/projectService';
import { STATUS_CONFIG } from '../../config/constants';
import { TableSkeleton, CardSkeleton } from '../../components/ui/Skeleton';
import ProjectDetailsModal from '../../components/dashboards/owner/ProjectDetailsModal';
import BudgetRequestModal from '../../components/dashboards/owner/BudgetRequestModal';
import CreateProjectModal from '../../components/dashboards/owner/CreateProjectModal';

const MetricTile = ({ label, value, trend, icon: Icon, color }) => (
    <Box sx={{ flex: 1, minWidth: 140 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
            <Icon sx={{ fontSize: 14, color: 'text.secondary' }} />
            <Typography variant="caption" fontWeight={800} color="text.secondary">{label.toUpperCase()}</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
            <Typography variant="h5" fontWeight={900}>{value}</Typography>
            {trend && <Typography variant="caption" fontWeight={900} color={trend.startsWith('+') || trend === 'OPTIMAL' ? 'success.main' : 'error.main'}>{trend}</Typography>}
        </Box>
    </Box>
);

export default function AdminDashboard() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState(null);
    const [projects, setProjects] = useState([]);
    const [budgetRequests, setBudgetRequests] = useState([]);

    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(5);

    const [selectedProject, setSelectedProject] = useState(null);
    const [selectedBudgetRequest, setSelectedBudgetRequest] = useState(null);
    const [showCreateProjectModal, setShowCreateProjectModal] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const [statsRes, projectsRes, budgReqRes] = await Promise.all([
                ownerService.getDashboardStats(),
                projectService.getAllProjects(),
                ownerService.getBudgetRequests()
            ]);
            setStats(statsRes);
            setProjects(Array.isArray(projectsRes) ? projectsRes : (projectsRes?.content || []));
            setBudgetRequests(budgReqRes || []);
        } catch (error) {
            console.error("Failed to load admin dashboard data", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return (
        <Box sx={{ height: 'calc(100vh - 64px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CircularProgress size={40} thickness={4} />
        </Box>
    );

    return (
        <Box sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
        }}>
            {/* ── Top Ribbon: Corporate Telemetry ── */}
            <Box sx={{
                p: 2, px: 3,
                display: 'flex',
                bgcolor: 'var(--color-surface)',
                borderBottom: '1px solid var(--color-border)',
                gap: 4,
                alignItems: 'center'
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, pr: 4, borderRight: '1px solid var(--color-border)' }}>
                    <Box sx={{ p: 1, bgcolor: 'primary.main', borderRadius: 'var(--radius-sm)' }}>
                        <Business sx={{ color: '#fff', fontSize: 20 }} />
                    </Box>
                    <Box>
                        <Typography variant="overline" sx={{ fontWeight: 900, lineHeight: 1, display: 'block' }}>CORPORATE BRIDGE</Typography>
                        <Typography variant="h6" fontWeight={900} sx={{ lineHeight: 1 }}>Executive Dashboard</Typography>
                    </Box>
                </Box>

                <Stack direction="row" spacing={4} sx={{ flex: 1 }}>
                    <MetricTile label="Active Projects" value={stats?.activeProjects || 0} trend="+2 THIS WEEK" icon={Radar} />
                    <MetricTile label="Total Budget" value={`$${((stats?.totalBudget || 0) / 1e6).toFixed(1)}M`} trend="OPTIMAL" icon={AccountBalance} />
                    <MetricTile label="Monthly Burn" value={`$${((stats?.cashSummary?.monthlyBurn || 0) / 1000).toFixed(0)}K`} trend="-4% DELTA" icon={TrendingUp} />
                    <MetricTile label="Workforce" value={stats?.totalEmployees || 0} trend="98% ACTIVE" icon={People} />
                </Stack>

                <Stack direction="row" spacing={1.5}>
                    <Button variant="outlined" startIcon={<Assessment />} onClick={() => navigate('/app/admin/reports')} sx={{ fontWeight: 800 }}>Audit Financials</Button>
                    <Button variant="contained" startIcon={<Construction />} onClick={() => setShowCreateProjectModal(true)} sx={{ fontWeight: 800 }}>New Project</Button>
                </Stack>
            </Box>

            <Box sx={{ flex: 1, display: 'flex', gap: 2, p: 2, overflow: 'hidden', bgcolor: 'var(--color-bg)' }}>
                {/* ── Column 1: Project Real-Estate ── */}
                <Box sx={{ width: 340, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Typography variant="caption" fontWeight={900}>PORTFOLIO VITALITY</Typography>
                    <Card variant="outlined" sx={{ flex: 1, display: 'flex', flexDirection: 'column', bgcolor: 'var(--color-surface)' }}>
                        <Box sx={{ p: 2, borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between' }}>
                            <Typography variant="caption" fontWeight={900}>PROJECT PIPELINE</Typography>
                            <Explore sx={{ fontSize: 14, color: 'primary.main' }} />
                        </Box>
                        <List sx={{ flex: 1, overflow: 'auto', p: 0 }}>
                            {projects.map(p => {
                                const pct = p.progressPercentage || 0;
                                return (
                                    <ListItem key={p.id} sx={{ borderBottom: '1px solid var(--color-border)', py: 1.5, flexDirection: 'column', alignItems: 'stretch' }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                            <Typography variant="body2" fontWeight={800} sx={{ cursor: 'pointer', '&:hover': { color: 'primary.main' } }} onClick={() => setSelectedProject(p)}>{p.name}</Typography>
                                            <Chip label={p.status} size="small" sx={{ height: 16, fontSize: '0.55rem', fontWeight: 900 }} color={p.status === 'COMPLETED' ? 'success' : 'primary'} />
                                        </Box>
                                        <LinearProgress variant="determinate" value={pct} sx={{ height: 4, borderRadius: 2 }} color={pct === 100 ? 'success' : 'primary'} />
                                    </ListItem>
                                );
                            })}
                        </List>
                        <Box sx={{ p: 2, borderTop: '1px solid var(--color-border)', bgcolor: 'alpha.black1' }}>
                            <Typography variant="caption" fontWeight={800} color="text.secondary" display="block">TOTAL PROJECTS</Typography>
                            <Typography variant="h5" fontWeight={900}>{projects.length}</Typography>
                        </Box>
                    </Card>
                </Box>

                {/* ── Column 2: Capital Governance ── */}
                <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, overflow: 'hidden' }}>
                    <Card variant="outlined" sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <Box sx={{ p: 2, borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="caption" fontWeight={900}>BUDGET APPROVAL QUEUE</Typography>
                            <Chip label={`${budgetRequests.length} PENDING`} color="warning" size="small" sx={{ fontWeight: 900, height: 18, fontSize: '0.6rem' }} />
                        </Box>
                        <TableContainer sx={{ flex: 1, overflowX: 'auto' }}>
                            <Table stickyHeader size="small" sx={{ width: '100%', tableLayout: 'fixed', minWidth: 600 }}>
                                <TableHead sx={{ bgcolor: 'var(--color-surface-hover)' }}>
                                    <TableRow>
                                        <TableCell sx={{ fontSize: '0.65rem', fontWeight: 900, width: '25%' }}>PROJECT</TableCell>
                                        <TableCell sx={{ fontSize: '0.65rem', fontWeight: 900, width: '20%' }}>REQUESTER</TableCell>
                                        <TableCell sx={{ fontSize: '0.65rem', fontWeight: 900, width: '15%' }}>AMOUNT</TableCell>
                                        <TableCell sx={{ fontSize: '0.65rem', fontWeight: 900, width: '25%' }}>REASON</TableCell>
                                        <TableCell sx={{ fontSize: '0.65rem', fontWeight: 900, width: '15%', textAlign: 'right' }}>ACTION</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {budgetRequests.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={5} sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
                                                No pending budget requests.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        budgetRequests.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map(req => (
                                            <TableRow key={req.id} hover sx={{ transition: 'all 0.2s', '&:hover': { bgcolor: 'var(--color-surface-hover)' } }}>
                                                <TableCell><Typography variant="body2" fontWeight={800} color="text.primary">{projects.find(p => p.id === req.projectId)?.name || 'Unknown'}</Typography></TableCell>
                                                <TableCell><Typography variant="body2" fontWeight={700} color="text.secondary">{req.requesterName || 'Manager'}</Typography></TableCell>
                                                <TableCell><Typography variant="body2" fontWeight={800} color="primary.main">${(req.amount || 0).toLocaleString()}</Typography></TableCell>
                                                <TableCell><Typography variant="caption" fontWeight={800} color="text.secondary" sx={{ display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{req.reason}</Typography></TableCell>
                                                <TableCell sx={{ textAlign: 'right' }}>
                                                    <Button size="small" variant="contained" onClick={() => setSelectedBudgetRequest(req)} sx={{ height: 24, fontSize: '0.6rem', fontWeight: 900, px: 2, borderRadius: 'var(--radius-sm)' }}>Review</Button>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                        <TablePagination
                            component="div"
                            count={budgetRequests.length}
                            page={page}
                            onPageChange={(e, p) => setPage(p)}
                            rowsPerPage={rowsPerPage}
                            onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
                            rowsPerPageOptions={[5, 10, 25]}
                            sx={{ borderTop: '1px solid var(--color-border)', '.MuiTablePagination-toolbar': { minHeight: 40 } }}
                        />
                    </Card>

                    <Box sx={{ height: 140, display: 'flex', gap: 2 }}>
                        <Card variant="outlined" sx={{ flex: 1, p: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
                            <AccountBalanceWallet sx={{ fontSize: 32, color: 'success.main' }} />
                            <Box>
                                <Typography variant="h5" fontWeight={900}>${((stats?.cashSummary?.cashOnHand || 0) / 1e6).toFixed(2)}M</Typography>
                                <Typography variant="caption" fontWeight={800} color="text.secondary">LIQUIDITY RESERVES</Typography>
                            </Box>
                        </Card>
                        <Card variant="outlined" sx={{ flex: 1, p: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Inventory2 sx={{ fontSize: 32, color: 'warning.main' }} />
                            <Box>
                                <Typography variant="h5" fontWeight={900}>$128K</Typography>
                                <Typography variant="caption" fontWeight={800} color="text.secondary">INV VALUATION</Typography>
                            </Box>
                        </Card>
                    </Box>
                </Box>

                {/* ── Column 3: Organization Pulse ── */}
                <Box sx={{ width: 320, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Typography variant="caption" fontWeight={900}>ORGANIZATION PULSE</Typography>

                    <Card variant="outlined" sx={{ p: 2 }}>
                        <Typography variant="caption" fontWeight={900} sx={{ mb: 1.5, display: 'block' }}>OPERATIONAL HEALTH</Typography>
                        <Stack spacing={1.5}>
                            <Box>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                    <Typography variant="caption" fontWeight={800}>CONTRACT COMPLIANCE</Typography>
                                    <Typography variant="caption" fontWeight={900}>98%</Typography>
                                </Box>
                                <LinearProgress variant="determinate" value={98} sx={{ height: 3, borderRadius: 2 }} color="success" />
                            </Box>
                            <Box>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                    <Typography variant="caption" fontWeight={800}>SAFETY SCORE</Typography>
                                    <Typography variant="caption" fontWeight={900}>94</Typography>
                                </Box>
                                <LinearProgress variant="determinate" value={94} sx={{ height: 3, borderRadius: 2 }} color="info" />
                            </Box>
                        </Stack>
                    </Card>

                    <Card variant="outlined" sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <Box sx={{ p: 2, borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Typography variant="caption" fontWeight={900}>EXECUTIVE ALERTS</Typography>
                            <NotificationsActive sx={{ fontSize: 14, color: 'error.main' }} />
                        </Box>
                        <Stack spacing={2} sx={{ p: 2, overflow: 'auto' }}>
                            <Box sx={{ p: 1.5, borderRadius: 1, border: '1px solid var(--color-border)', bgcolor: 'rgba(239, 68, 68, 0.05)' }}>
                                <Typography variant="caption" fontWeight={900} color="error.main">DELAY ALERT</Typography>
                                <Typography variant="body2" fontWeight={800}>Marina Bay Block C delayed by 4 days due to supply chain hitch.</Typography>
                            </Box>
                            <Box sx={{ p: 1.5, borderRadius: 1, border: '1px solid var(--color-border)', bgcolor: 'rgba(59, 130, 246, 0.05)' }}>
                                <Typography variant="caption" fontWeight={900} color="primary.main">POLICY FLASH</Typography>
                                <Typography variant="body2" fontWeight={800}>New over-time threshold of 44h/week enforced globally.</Typography>
                            </Box>
                        </Stack>
                    </Card>

                    <Box sx={{ p: 2, bgcolor: 'var(--color-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                            <ElectricBolt sx={{ fontSize: 16, color: 'primary.main' }} />
                            <Typography variant="caption" fontWeight={900}>QUICK ACCESS</Typography>
                        </Box>
                        <Stack spacing={1}>
                            <Button fullWidth variant="outlined" size="small" onClick={() => navigate('/app/admin/settings')} sx={{ fontWeight: 800 }}>Platform Settings</Button>
                            <Button fullWidth variant="outlined" size="small" onClick={() => navigate('/app/admin/reports')} sx={{ fontWeight: 800 }}>Organization Audit</Button>
                        </Stack>
                    </Box>
                </Box>
            </Box>

            <ProjectDetailsModal open={!!selectedProject} project={selectedProject} onClose={() => setSelectedProject(null)} />
            <CreateProjectModal open={showCreateProjectModal} onClose={() => setShowCreateProjectModal(false)} onProjectCreated={loadData} />
            <BudgetRequestModal
                open={!!selectedBudgetRequest}
                request={selectedBudgetRequest ? {
                    ...selectedBudgetRequest,
                    project: projects.find(p => p.id === selectedBudgetRequest.projectId)?.name || 'Unknown Project',
                    manager: selectedBudgetRequest.requesterName || 'Manager'
                } : null}
                onApprove={loadData}
                onReject={loadData}
                onClose={() => setSelectedBudgetRequest(null)}
            />
        </Box>
    );
}
