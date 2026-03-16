import { useState, useEffect } from 'react';
import {
    Box, Typography, Grid, Card, CardContent, LinearProgress, Chip,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    CircularProgress, Button, IconButton, List, ListItem, ListItemText,
    ListItemAvatar, Avatar, Divider, Tooltip, Badge, Tab, Tabs,
    Paper, Stack, TextField
} from '@mui/material';
import {
    Business, People, AccountBalance, Engineering,
    Assignment, NotificationsActive, CheckCircle, Warning,
    Build, AttachMoney, PersonAdd, Inventory2, Receipt,
    EventNote, AccessTime, EventBusy, TrendingUp, LocalShipping,
    Construction, Schedule, MoreVert, Speed, BarChart,
    TrackChanges, PrecisionManufacturing, Flag
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import projectService from '../../services/projectService';
import { STATUS_CONFIG } from '../../config/constants';
import { TableSkeleton, CardSkeleton } from '../../components/ui/Skeleton';
import BudgetRequestFormModal from '../../components/dashboards/manager/BudgetRequestFormModal';
import EmployeeAllocationModal from '../../components/dashboards/manager/EmployeeAllocationModal';
import ApprovalModal from '../../components/dashboards/manager/ApprovalModal';
import ExpenseFormModal from '../../components/dashboards/manager/ExpenseFormModal';
import InventoryClaimModal from '../../components/dashboards/manager/InventoryClaimModal';
import DailySiteLogModal from '../../components/dashboards/manager/DailySiteLogModal';
import employeeService from '../../services/employeeService';
import expenseService from '../../services/expenseService';
import inventoryService from '../../services/inventoryService';
import siteService from '../../services/siteService';
import budgetService from '../../services/budgetService';

const MetricTile = ({ label, value, trend, icon: Icon, color }) => (
    <Box sx={{ flex: 1, minWidth: 140 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
            <Icon sx={{ fontSize: 14, color: 'text.secondary' }} />
            <Typography variant="caption" fontWeight={800} color="text.secondary">{label.toUpperCase()}</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
            <Typography variant="h5" fontWeight={900}>{value}</Typography>
            {trend && <Typography variant="caption" fontWeight={900} color={trend.startsWith('+') ? 'success.main' : 'error.main'}>{trend}</Typography>}
        </Box>
    </Box>
);

export default function ManagerDashboard() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [projects, setProjects] = useState([]);
    const [workers, setWorkers] = useState([]);
    const [otRequests, setOtRequests] = useState([]);
    const [leaveRequests, setLeaveRequests] = useState([]);
    const [expenses, setExpenses] = useState([]);
    const [claims, setClaims] = useState([]);
    const [logs, setLogs] = useState([]);

    const [selectedProjectId, setSelectedProjectId] = useState(null);

    // Modal states
    const [showBudgetModal, setShowBudgetModal] = useState(false);
    const [showAllocationModal, setShowAllocationModal] = useState(false);
    const [showApprovalModal, setShowApprovalModal] = useState(false);
    const [showExpenseModal, setShowExpenseModal] = useState(false);
    const [showInventoryModal, setShowInventoryModal] = useState(false);
    const [showSiteLogModal, setShowSiteLogModal] = useState(false);
    const [selectedProject, setSelectedProject] = useState(null);
    const [selectedApprovalItem, setSelectedApprovalItem] = useState(null);

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const [
                projectsRes,
                workersRes,
                otRes,
                leaveRes,
                expensesRes,
                claimsRes,
                logsRes
            ] = await Promise.all([
                projectService.getAllProjects(),
                employeeService.getAllEmployees(),
                employeeService.getOvertimeRequests(),
                employeeService.getLeaveRequests(),
                expenseService.getAllExpenses(),
                inventoryService.getClaims(),
                siteService.getAllDailyLogs()
            ]);

            const projList = Array.isArray(projectsRes) ? projectsRes : (projectsRes?.content || []);
            setProjects(projList);
            if (projList.length > 0) setSelectedProjectId(projList[0].id);

            setWorkers(Array.isArray(workersRes) ? workersRes : (workersRes?.content || []));
            setOtRequests(Array.isArray(otRes) ? otRes : []);
            setLeaveRequests(Array.isArray(leaveRes) ? leaveRes : []);
            setExpenses(Array.isArray(expensesRes) ? expensesRes : []);
            setClaims(Array.isArray(claimsRes) ? claimsRes : []);
            setLogs(Array.isArray(logsRes) ? logsRes : []);
        } catch (error) {
            console.error("Failed to load dashboard data", error);
        } finally {
            setLoading(false);
        }
    };

    const selectedProj = projects.find(p => p.id === selectedProjectId);

    if (loading) return <Box sx={{ p: 4 }}><CircularProgress /></Box>;

    return (
        <Box sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
        }}>
            {/* ── Top Ribbon: Operations Telemetry ── */}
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
                        <Typography variant="overline" sx={{ fontWeight: 900, lineHeight: 1, display: 'block' }}>OPERATIONS HUB</Typography>
                        <Typography variant="h6" fontWeight={900} sx={{ lineHeight: 1 }}>Project Workspace</Typography>
                    </Box>
                </Box>

                <Stack direction="row" spacing={4} sx={{ flex: 1 }}>
                    <MetricTile label="Active Projects" value={projects.filter(p => p.status === 'IN_PROGRESS').length} trend="+1" icon={Construction} />
                    <MetricTile label="Workers On-Site" value={workers.filter(w => w.status === 'ON_SITE').length} trend="+12" icon={People} />
                    <MetricTile label="Pending Approvals" value={otRequests.length + leaveRequests.length} trend="+4" icon={Assignment} />
                    <MetricTile label="Budget Compliance" value="94%" trend="+1.2%" icon={AccountBalance} />
                </Stack>

                <Stack direction="row" spacing={1.5}>
                    <Button variant="outlined" startIcon={<EventNote />} onClick={() => setShowSiteLogModal(true)} sx={{ fontWeight: 800 }}>Daily Log</Button>
                    <Button variant="contained" startIcon={<AttachMoney />} onClick={() => setShowBudgetModal(true)} sx={{ fontWeight: 800 }}>Request Budget</Button>
                </Stack>
            </Box>

            <Box sx={{ flex: 1, display: 'flex', gap: 2, p: 2, overflow: 'hidden', bgcolor: 'var(--color-bg)' }}>
                {/* ── Column 1: Project Portfolio ── */}
                <Box sx={{ width: 340, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Typography variant="caption" fontWeight={900}>PORTFOLIO ARCHITECTURE</Typography>
                    <Card variant="outlined" sx={{ flex: 1, display: 'flex', flexDirection: 'column', bgcolor: 'var(--color-surface)' }}>
                        <Box sx={{ p: 2, borderBottom: '1px solid var(--color-border)' }}>
                            <TextField
                                fullWidth size="small"
                                placeholder="Search projects..."
                                InputProps={{ startAdornment: <BarChart sx={{ mr: 1, color: 'text.muted', fontSize: 18 }} /> }}
                            />
                        </Box>
                        <List sx={{ flex: 1, overflow: 'auto', p: 0 }}>
                            {projects.map(p => (
                                <ListItem
                                    button
                                    key={p.id}
                                    selected={selectedProjectId === p.id}
                                    onClick={() => setSelectedProjectId(p.id)}
                                    sx={{
                                        flexDirection: 'column', alignItems: 'flex-start', py: 2, px: 2.5,
                                        borderBottom: '1px solid var(--color-border)',
                                        '&.Mui-selected': { bgcolor: 'var(--color-primary-faded)', borderLeft: '4px solid var(--color-primary)' }
                                    }}
                                >
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', mb: 0.5 }}>
                                        <Typography variant="subtitle2" fontWeight={800}>{p.name}</Typography>
                                        <Typography variant="caption" fontWeight={800} color="primary">${((p.actualCost || 0) / 1000).toFixed(0)}K</Typography>
                                    </Box>
                                    <Box sx={{ width: '100%', mt: 1 }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                            <Typography variant="caption" color="text.secondary">Progress</Typography>
                                            <Typography variant="caption" fontWeight={700}>{p.progressPercentage || 0}%</Typography>
                                        </Box>
                                        <LinearProgress variant="determinate" value={p.progressPercentage || 0} sx={{ height: 4, borderRadius: 2 }} />
                                    </Box>
                                </ListItem>
                            ))}
                        </List>
                    </Card>
                </Box>

                {/* ── Column 2: Operational Intelligence ── */}
                <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, overflow: 'hidden' }}>
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={selectedProjectId}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}
                        >
                            {selectedProj && (
                                <>
                                    <Card variant="outlined" sx={{ p: 2 }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                            <Box>
                                                <Typography variant="h5" fontWeight={900}>{selectedProj.name}</Typography>
                                                <Typography variant="caption" color="text.secondary" fontWeight={700}>PROJECT ID: {selectedProj.id} | LOCATION: {selectedProj.site || 'TBD'}</Typography>
                                            </Box>
                                            <Stack direction="row" spacing={1}>
                                                <IconButton size="small"><MoreVert /></IconButton>
                                            </Stack>
                                        </Box>
                                        <Grid container spacing={4} sx={{ mt: 1 }}>
                                            <Grid item xs={3}>
                                                <Typography variant="caption" fontWeight={900} color="text.secondary">BUDGET SCALE</Typography>
                                                <Typography variant="h6" fontWeight={900}>${((selectedProj.totalBudget || 0) / 1e6).toFixed(1)}M</Typography>
                                            </Grid>
                                            <Grid item xs={3}>
                                                <Typography variant="caption" fontWeight={900} color="text.secondary">ACTUAL COST</Typography>
                                                <Typography variant="h6" fontWeight={900} color="error.main">${((selectedProj.actualCost || 0) / 1e6).toFixed(1)}M</Typography>
                                            </Grid>
                                            <Grid item xs={3}>
                                                <Typography variant="caption" fontWeight={900} color="text.secondary">SCHEDULED END</Typography>
                                                <Typography variant="h6" fontWeight={900}>{selectedProj.plannedEndDate || 'TBD'}</Typography>
                                            </Grid>
                                            <Grid item xs={3}>
                                                <Typography variant="caption" fontWeight={900} color="text.secondary">TEAM SIZE</Typography>
                                                <Typography variant="h6" fontWeight={900}>{workers.filter(w => w.project === selectedProj.name).length} PAX</Typography>
                                            </Grid>
                                        </Grid>
                                    </Card>

                                    <Box sx={{ flex: 1, display: 'flex', gap: 2, overflow: 'hidden' }}>
                                        <Card variant="outlined" sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                            <Box sx={{ p: 2, borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <Typography variant="caption" fontWeight={900}>APPROVAL QUEUE</Typography>
                                                <Chip label={`${otRequests.length} OT | ${leaveRequests.length} LV`} size="small" variant="outlined" sx={{ fontWeight: 900, height: 18, fontSize: '0.6rem' }} />
                                            </Box>
                                            <List sx={{ flex: 1, overflow: 'auto', p: 0 }}>
                                                {[...otRequests, ...leaveRequests].map(req => (
                                                    <ListItem key={req.id} sx={{ borderBottom: '1px solid var(--color-border)', py: 1.5 }}>
                                                        <ListItemAvatar><Avatar sx={{ width: 32, height: 32, fontSize: '0.7rem' }}>{req.employeeName?.[0]}</Avatar></ListItemAvatar>
                                                        <ListItemText
                                                            primary={<Typography variant="body2" fontWeight={800}>{req.employeeName} — {req.hours || req.days} {req.hours ? 'HR' : 'DAY'}</Typography>}
                                                            secondary={<Typography variant="caption" color="text.secondary">{req.reason}</Typography>}
                                                        />
                                                        <Button size="small" variant="contained" sx={{ px: 2, fontWeight: 900, fontSize: '0.65rem' }} onClick={() => { setSelectedApprovalItem(req); setShowApprovalModal(true); }}>REVIEW</Button>
                                                    </ListItem>
                                                ))}
                                            </List>
                                        </Card>

                                        <Card variant="outlined" sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                            <Box sx={{ p: 2, borderBottom: '1px solid var(--color-border)' }}>
                                                <Typography variant="caption" fontWeight={900}>LOGISTICS TELEMETRY</Typography>
                                            </Box>
                                            <TableContainer sx={{ flex: 1 }}>
                                                <Table size="small" stickyHeader>
                                                    <TableHead>
                                                        <TableRow>
                                                            <TableCell sx={{ fontSize: '0.65rem', fontWeight: 900 }}>RESOURCE</TableCell>
                                                            <TableCell sx={{ fontSize: '0.65rem', fontWeight: 900 }}>AMOUNT</TableCell>
                                                            <TableCell sx={{ fontSize: '0.65rem', fontWeight: 900 }}>STATUS</TableCell>
                                                        </TableRow>
                                                    </TableHead>
                                                    <TableBody>
                                                        {claims.slice(0, 10).map(cl => (
                                                            <TableRow key={cl.id} hover>
                                                                <TableCell sx={{ fontSize: '0.75rem', fontWeight: 700 }}>{cl.items}</TableCell>
                                                                <TableCell sx={{ fontSize: '0.75rem' }}>{cl.quantity || '-'}</TableCell>
                                                                <TableCell><Chip label={cl.status} size="small" sx={{ height: 18, fontSize: '0.6rem', fontWeight: 900 }} /></TableCell>
                                                            </TableRow>
                                                        ))}
                                                    </TableBody>
                                                </Table>
                                            </TableContainer>
                                        </Card>
                                    </Box>
                                </>
                            )}
                        </motion.div>
                    </AnimatePresence>
                </Box>

                {/* ── Column 3: Logistics & Financials ── */}
                <Box sx={{ width: 320, display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <Typography variant="caption" fontWeight={900}>RESOURCE ALLOCATION</Typography>
                    <Stack spacing={2} sx={{ flex: 1 }}>
                        <Card variant="outlined" sx={{ p: 2 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                                <Receipt sx={{ fontSize: 16, color: 'primary.main' }} />
                                <Typography variant="caption" fontWeight={900}>EXPENSE STREAM</Typography>
                            </Box>
                            <Stack spacing={1.5}>
                                {expenses.slice(0, 4).map(e => (
                                    <Box key={e.id} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <Box>
                                            <Typography variant="caption" fontWeight={800} display="block" sx={{ lineHeight: 1 }}>{e.description}</Typography>
                                            <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.6rem' }}>{e.vendor}</Typography>
                                        </Box>
                                        <Typography variant="body2" fontWeight={900}>${(e.amount || 0).toLocaleString()}</Typography>
                                    </Box>
                                ))}
                            </Stack>
                            <Button fullWidth size="small" sx={{ mt: 2, fontWeight: 800 }} variant="outlined" onClick={() => setShowExpenseModal(true)}>Log Receipt</Button>
                        </Card>

                        <Card variant="outlined" sx={{ p: 2, flex: 1, display: 'flex', flexDirection: 'column' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                                <EventNote sx={{ fontSize: 16, color: 'warning.main' }} />
                                <Typography variant="caption" fontWeight={900}>SITE LOG CHRONOLOGY</Typography>
                            </Box>
                            <List dense sx={{ overflow: 'auto', flex: 1, p: 0 }}>
                                {logs.slice(0, 5).map(log => (
                                    <ListItem key={log.id} sx={{ px: 0, py: 1, borderBottom: '1px solid var(--color-border)' }}>
                                        <ListItemText
                                            primary={<Typography variant="caption" fontWeight={800}>{log.date}</Typography>}
                                            secondary={<Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>{log.highlights}</Typography>}
                                        />
                                    </ListItem>
                                ))}
                            </List>
                        </Card>

                        <Box sx={{ p: 2, bgcolor: 'var(--color-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                <Speed sx={{ fontSize: 16, color: 'success.main' }} />
                                <Typography variant="caption" fontWeight={900}>BURNDOWN FORECAST</Typography>
                            </Box>
                            <Typography variant="body2" fontWeight={700}>Optimal Performance</Typography>
                            <Typography variant="caption" color="text.secondary">Current burn rate suggests completion 4 days ahead of schedule.</Typography>
                        </Box>
                    </Stack>
                </Box>
            </Box>

            {/* ── All Modals ── */}
            <BudgetRequestFormModal open={showBudgetModal} onClose={() => setShowBudgetModal(false)} projects={projects} />
            <EmployeeAllocationModal open={showAllocationModal} onClose={() => setShowAllocationModal(false)} project={selectedProject} />
            <ApprovalModal open={showApprovalModal} onClose={() => setShowApprovalModal(false)} item={selectedApprovalItem} />
            <ExpenseFormModal open={showExpenseModal} onClose={() => setShowExpenseModal(false)} projects={projects} />
            <InventoryClaimModal open={showInventoryModal} onClose={() => setShowInventoryModal(false)} projects={projects} />
            <DailySiteLogModal open={showSiteLogModal} onClose={() => setShowSiteLogModal(false)} projects={projects} />
        </Box>
    );
}
