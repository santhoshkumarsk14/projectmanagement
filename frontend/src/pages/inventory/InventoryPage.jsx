import { useState, useMemo } from 'react';
import {
    Box, Typography, Grid, Card, CardContent, Chip, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow, Button, Avatar,
    LinearProgress, Tabs, Tab, TextField, IconButton, Tooltip, Select,
    MenuItem, FormControl, InputAdornment, Snackbar, Alert, Dialog,
    DialogTitle, DialogContent, DialogActions
} from '@mui/material';
import {
    Add, Search, Inventory2, LocalShipping, Build, Warning,
    CheckCircle, Edit, Refresh, Category, LocationOn
} from '@mui/icons-material';
import inventoryService from '../../services/inventoryService';
import projectService from '../../services/projectService';
import { useEffect } from 'react';
import { STATUS_CONFIG } from '../../config/constants';
import { TableSkeleton, CardSkeleton, DashboardSkeleton } from '../../components/ui/Skeleton';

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

/* ═══ DATA ═══ */
// Deliveries and Equipment are loaded from API when endpoints are available
// For now, these show real data or proper empty states



/* ═══ MAIN COMPONENT ═══ */
export default function InventoryPage() {
    const [inventory, setInventory] = useState([]);
    const [claims, setClaims] = useState([]);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState(0);
    const [searchQuery, setSearchQuery] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('ALL');
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    useEffect(() => {
        loadData();
    }, [tab]);

    const loadData = async () => {
        try {
            setLoading(true);
            const [invData, claimData, projData] = await Promise.all([
                inventoryService.getAllInventory(),
                inventoryService.getClaims(),
                projectService.getAllProjectsList()
            ]);
            setInventory(Array.isArray(invData) ? invData : []);
            setClaims(Array.isArray(claimData) ? claimData : []);
            setProjects(Array.isArray(projData) ? projData : []);
        } catch (error) {
            console.error('Failed to load inventory data:', error);
            setSnackbar({ open: true, message: 'Failed to load inventory data', severity: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const lowStockCount = inventory.filter(i => i.status === 'LOW_STOCK' || (i.quantity <= i.minStockLevel)).length;
    const criticalCount = inventory.filter(i => i.quantity <= i.minStockLevel).length;
    const pendingRequests = claims.filter(r => r.status === 'PENDING').length;
    const todayDeliveriesCount = 0; // Backend support for deliveries pending

    const categories = [...new Set(inventory.map(i => i.category))];

    const filteredInventory = useMemo(() => {
        return inventory.filter(i => {
            const matchSearch = !searchQuery || i.itemName.toLowerCase().includes(searchQuery.toLowerCase()) || (i.itemCode && i.itemCode.toLowerCase().includes(searchQuery.toLowerCase()));
            const matchCat = categoryFilter === 'ALL' || i.category === categoryFilter;
            return matchSearch && matchCat;
        });
    }, [inventory, searchQuery, categoryFilter]);

    return (
        <Box>
            {/* ═══ HEADER ═══ */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box>
                    <Typography variant="h4" fontWeight={700}>Inventory & Materials</Typography>
                    <Typography variant="body2" color="text.secondary">
                        {projects.length > 0 ? `${projects.length} sites active · Central tracking` : 'Loading site information...'}
                    </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 1 }}>
                    <Button
                        variant="outlined"
                        size="small"
                        aria-label="refresh inventory"
                        startIcon={<Refresh sx={{ fontSize: 16 }} />}
                        onClick={loadData}
                        sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '8px' }}
                    >
                        Refresh
                    </Button>
                    <Button variant="contained" size="small" aria-label="new material request" startIcon={<Add sx={{ fontSize: 16 }} />} sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '8px' }}>New Request</Button>
                </Box>
            </Box>

            {/* ═══ KPIs ═══ */}
            {loading && !inventory.length ? (
                <Grid container spacing={1.5} sx={{ mb: 2 }}>
                    {[1, 2, 3, 4].map((i) => (
                        <Grid item xs={6} sm={3} key={i}>
                            <Card sx={{ p: 2, height: 80, display: 'flex', alignItems: 'center' }}>
                                <CardSkeleton count={1} />
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            ) : (
                <Grid container spacing={1.5} sx={{ mb: 2 }}>
                    {[
                        { title: 'Total Items', value: inventory.length, subtitle: `${categories.length} categories`, gradient: 'linear-gradient(135deg, #3B82F6 0%, #6366F1 100%)' },
                        { title: 'Low Stock Alerts', value: lowStockCount, subtitle: `${criticalCount} critical`, gradient: lowStockCount > 0 ? 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)' : 'linear-gradient(135deg, #10B981 0%, #059669 100%)' },
                        { title: 'Pending Requests', value: pendingRequests, subtitle: 'Awaiting approval', gradient: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)' },
                        { title: "Today's Deliveries", value: todayDeliveriesCount, subtitle: `Deliveries module pending`, gradient: 'linear-gradient(135deg, #94A3B8 0%, #64748B 100%)' },
                    ].map((c, i) => (
                        <Grid item xs={6} sm={3} key={c.title}><StatCard {...c} delay={i * 50} /></Grid>
                    ))}
                </Grid>
            )}

            {/* ═══ TABS ═══ */}
            <Card>
                <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ borderBottom: 1, borderColor: 'divider', px: 2, '& .MuiTab-root': { textTransform: 'none', fontWeight: 600, fontSize: '0.82rem', minHeight: 42 } }}>
                    <Tab label="📦 On-Site Inventory" />
                    <Tab label={<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>📝 Material Requests {pendingRequests > 0 && <Chip label={pendingRequests} size="small" sx={{ height: 18, fontSize: '0.6rem', bgcolor: '#FEE2E2', color: '#DC2626', fontWeight: 700 }} />}</Box>} />
                    <Tab label="🚚 Deliveries" />
                    <Tab label="🔧 Equipment" />
                </Tabs>

                <Box sx={{ p: 2 }}>
                    {/* ═══ TAB 0: INVENTORY ═══ */}
                    {tab === 0 && (
                        <Box>
                            <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap', alignItems: 'center' }}>
                                <TextField size="small" placeholder="Search items..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} sx={{ width: 200 }}
                                    InputProps={{ startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> }} />
                                <FormControl size="small" sx={{ minWidth: 130 }}>
                                    <Select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
                                        <MenuItem value="ALL">All Categories</MenuItem>
                                        {categories.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                                    </Select>
                                </FormControl>
                                <Box sx={{ flex: 1 }} />
                                <Chip label={`${criticalCount} critical`} size="small" sx={{ fontWeight: 700, bgcolor: criticalCount > 0 ? '#FEE2E2' : '#ECFDF5', color: criticalCount > 0 ? '#DC2626' : '#059669' }} />
                            </Box>
                            <TableContainer>
                                {loading ? (
                                    <TableSkeleton rows={8} columns={7} />
                                ) : (
                                    <Table size="small">
                                        <TableHead><TableRow>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Item</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Category</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="center">Stock</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="center">Min. Threshold</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Unit</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Location</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Last Restocked</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Status</TableCell>
                                        </TableRow></TableHead>
                                        <TableBody>
                                            {filteredInventory.map(item => {
                                                const status = item.quantity <= item.minStockLevel ? 'CRITICAL' : (item.status === 'LOW_STOCK' ? 'LOW' : 'OK');
                                                const ss = STATUS_CONFIG.STOCK[status] || STATUS_CONFIG.STOCK.OK;
                                                return (
                                                    <TableRow key={item.id} hover sx={{ bgcolor: status === 'CRITICAL' ? 'rgba(239,68,68,0.04)' : 'inherit' }}>
                                                        <TableCell>
                                                            <Typography variant="body2" fontWeight={600} fontSize="0.78rem">{item.itemName}</Typography>
                                                            <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace', fontSize: '0.6rem' }}>{item.itemCode || item.id}</Typography>
                                                        </TableCell>
                                                        <TableCell><Chip label={item.category} size="small" sx={{ fontSize: '0.55rem', height: 18 }} /></TableCell>
                                                        <TableCell align="center">
                                                            <Typography variant="body2" fontWeight={700} color={status === 'CRITICAL' ? 'error.main' : status === 'LOW' ? 'warning.main' : 'text.primary'}>{item.quantity}</Typography>
                                                        </TableCell>
                                                        <TableCell align="center"><Typography variant="caption">{item.minStockLevel}</Typography></TableCell>
                                                        <TableCell><Typography variant="caption">{item.unit}</Typography></TableCell>
                                                        <TableCell><Typography variant="caption">📍 {item.location || '-'}</Typography></TableCell>
                                                        <TableCell><Typography variant="caption">{item.updatedAt ? new Date(item.updatedAt).toLocaleDateString() : '-'}</Typography></TableCell>
                                                        <TableCell><Chip label={ss.label} size="small" sx={{ fontWeight: 700, fontSize: '0.55rem', height: 18, bgcolor: ss.bg, color: ss.color }} /></TableCell>
                                                    </TableRow>
                                                );
                                            })}
                                            {filteredInventory.length === 0 && (
                                                <TableRow>
                                                    <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                                                        <Typography color="text.secondary">No stock items found.</Typography>
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                )}
                            </TableContainer>
                        </Box>
                    )}

                    {/* ═══ TAB 1: MATERIAL REQUESTS ═══ */}
                    {tab === 1 && (
                        <Box>
                            <TableContainer>
                                {loading ? (
                                    <TableSkeleton rows={8} columns={7} />
                                ) : (
                                    <Table size="small">
                                        <TableHead><TableRow>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>ID</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Item</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Requested By</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Urgency</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Needed By</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Justification</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Status</TableCell>
                                            <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Approved By</TableCell>
                                        </TableRow></TableHead>
                                        <TableBody>
                                            {claims.map(req => {
                                                const rs = STATUS_CONFIG.REQUEST[req.status] || STATUS_CONFIG.REQUEST.PENDING;
                                                return (
                                                    <TableRow key={req.id} hover>
                                                        <TableCell><Typography variant="caption" fontWeight={600} sx={{ fontFamily: 'monospace' }}>{req.id.slice(0, 8)}</Typography></TableCell>
                                                        <TableCell><Typography variant="body2" fontWeight={600} fontSize="0.78rem">{req.items}</Typography></TableCell>
                                                        <TableCell><Typography variant="caption">{req.requesterName || req.requesterId}</Typography></TableCell>
                                                        <TableCell><Chip label="MEDIUM" size="small" sx={{ fontWeight: 700, fontSize: '0.55rem', height: 18, bgcolor: 'warning.lighter', color: 'warning.main' }} /></TableCell>
                                                        <TableCell><Typography variant="caption" fontWeight={600}>{req.requestDate}</Typography></TableCell>
                                                        <TableCell><Typography variant="caption" sx={{ maxWidth: 200, display: 'block' }}>{req.notes || '-'}</Typography></TableCell>
                                                        <TableCell><Chip label={rs.label} size="small" sx={{ fontWeight: 700, fontSize: '0.55rem', height: 18, bgcolor: rs.bg, color: rs.color }} /></TableCell>
                                                        <TableCell><Typography variant="caption">{req.approvedBy || '-'}</Typography></TableCell>
                                                    </TableRow>
                                                );
                                            })}
                                            {claims.length === 0 && (
                                                <TableRow>
                                                    <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                                                        <Typography color="text.secondary">No material requests found.</Typography>
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                )}
                            </TableContainer>
                        </Box>
                    )}

                    {/* ═══ TAB 2: DELIVERIES ═══ */}
                    {tab === 2 && (
                        <Box>
                            <TableContainer>
                                <Table size="small">
                                    <TableHead><TableRow>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Item</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Qty</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Supplier</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>PO#</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Expected</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Status</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Received</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Condition</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="center">Signed Off</TableCell>
                                    </TableRow></TableHead>
                                    <TableBody>
                                        {DELIVERIES.map(d => {
                                            const ds = deliveryStatusStyle(d.status);
                                            return (
                                                <TableRow key={d.id} hover>
                                                    <TableCell><Typography variant="body2" fontWeight={600} fontSize="0.78rem">{d.item}</Typography></TableCell>
                                                    <TableCell><Typography variant="caption" fontWeight={600}>{d.qty}</Typography></TableCell>
                                                    <TableCell><Typography variant="caption">{d.supplier}</Typography></TableCell>
                                                    <TableCell><Typography variant="caption" fontWeight={500} sx={{ fontFamily: 'monospace', fontSize: '0.65rem' }}>{d.po}</Typography></TableCell>
                                                    <TableCell><Typography variant="caption">{d.expectedDate}</Typography></TableCell>
                                                    <TableCell><Chip label={ds.label} size="small" sx={{ fontWeight: 700, fontSize: '0.55rem', height: 18, bgcolor: ds.bg, color: ds.color }} /></TableCell>
                                                    <TableCell><Typography variant="caption">{d.receivedQty}</Typography></TableCell>
                                                    <TableCell><Typography variant="caption">{d.condition}</Typography></TableCell>
                                                    <TableCell align="center">
                                                        {d.signedOff ? <CheckCircle sx={{ fontSize: 16, color: '#059669' }} /> : <Typography variant="caption" color="text.disabled">—</Typography>}
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Box>
                    )}

                    {/* ═══ TAB 3: EQUIPMENT ═══ */}
                    {tab === 3 && (
                        <Box>
                            <TableContainer>
                                <Table size="small">
                                    <TableHead><TableRow>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Equipment</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Category</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Status</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Location</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Operator</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Hours Used</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Last Inspection</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Next Service</TableCell>
                                    </TableRow></TableHead>
                                    <TableBody>
                                        {EQUIPMENT.map(eq => {
                                            const es = equipStatusStyle(eq.status);
                                            const overdue = new Date(eq.nextService + ', 2026') <= new Date('2026-02-16');
                                            return (
                                                <TableRow key={eq.id} hover sx={{ bgcolor: overdue ? 'rgba(239,68,68,0.04)' : 'inherit' }}>
                                                    <TableCell>
                                                        <Typography variant="body2" fontWeight={600} fontSize="0.78rem">{eq.name}</Typography>
                                                        <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace', fontSize: '0.6rem' }}>{eq.id}</Typography>
                                                    </TableCell>
                                                    <TableCell><Chip label={eq.category} size="small" sx={{ fontSize: '0.55rem', height: 18 }} /></TableCell>
                                                    <TableCell><Chip label={es.label} size="small" sx={{ fontWeight: 700, fontSize: '0.55rem', height: 18, bgcolor: es.bg, color: es.color }} /></TableCell>
                                                    <TableCell><Typography variant="caption">📍 {eq.location}</Typography></TableCell>
                                                    <TableCell><Typography variant="caption">{eq.operator !== '-' ? `👷 ${eq.operator}` : '—'}</Typography></TableCell>
                                                    <TableCell><Typography variant="caption" fontWeight={600}>{eq.hoursUsed > 0 ? `${eq.hoursUsed}h` : '—'}</Typography></TableCell>
                                                    <TableCell><Typography variant="caption">{eq.lastInspection}</Typography></TableCell>
                                                    <TableCell>
                                                        <Typography variant="caption" fontWeight={overdue ? 700 : 400} color={overdue ? '#DC2626' : 'text.secondary'}>
                                                            {overdue ? '⚠️ ' : ''}{eq.nextService}
                                                        </Typography>
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>
                            </TableContainer>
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
