import { useState, useMemo, useEffect } from 'react';
import {
    Box, Typography, Grid, Card, CardContent, Chip, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow, Button,
    Tabs, Tab, TextField, IconButton, Select,
    MenuItem, FormControl, Snackbar, Alert, CircularProgress
} from '@mui/material';
import { Add, Search, Refresh } from '@mui/icons-material';
import inventoryService from '../../../services/inventoryService';
import projectService from '../../../services/projectService';
import { STATUS_CONFIG } from '../../../config/constants';
import { TableSkeleton } from '../../../components/ui/Skeleton';

const StatCard = ({ title, value, subtitle, gradient }) => (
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

export default function AdminInventoryPage() {
    const [inventory, setInventory] = useState([]);
    const [claims, setClaims] = useState([]);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState(0);
    const [searchQuery, setSearchQuery] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('ALL');
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    useEffect(() => { loadData(); }, [tab]);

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

    const categories = [...new Set(inventory.map(i => i.category))];

    const filteredInventory = useMemo(() => {
        return inventory.filter(i => {
            const matchSearch = !searchQuery || i.itemName?.toLowerCase().includes(searchQuery.toLowerCase()) || (i.itemCode && i.itemCode.toLowerCase().includes(searchQuery.toLowerCase()));
            const matchCat = categoryFilter === 'ALL' || i.category === categoryFilter;
            return matchSearch && matchCat;
        });
    }, [inventory, searchQuery, categoryFilter]);

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box>
                    <Typography variant="h4" fontWeight={700}>Organization Inventory</Typography>
                    <Typography variant="body2" color="text.secondary">Full lifecycle materials oversight</Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 1 }}>
                    <IconButton onClick={loadData}><Refresh /></IconButton>
                    <Button variant="contained" size="small" startIcon={<Add />}>New Request</Button>
                </Box>
            </Box>

            <Grid container spacing={1.5} sx={{ mb: 2 }}>
                {[
                    { title: 'Total Items', value: inventory.length, subtitle: `${categories.length} categories`, gradient: 'linear-gradient(135deg, #3B82F6 0%, #6366F1 100%)' },
                    { title: 'Low Stock Alerts', value: lowStockCount, subtitle: `${criticalCount} critical`, gradient: lowStockCount > 0 ? 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)' : 'linear-gradient(135deg, #10B981 0%, #059669 100%)' },
                    { title: 'Pending Requests', value: pendingRequests, subtitle: 'Awaiting approval', gradient: 'linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)' },
                ].map((c) => (
                    <Grid item xs={12} sm={4} key={c.title}><StatCard {...c} /></Grid>
                ))}
            </Grid>

            <Card>
                <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ borderBottom: 1, borderColor: 'divider' }}>
                    <Tab label="📦 On-Site Inventory" />
                    <Tab label="📝 Material Requests" />
                </Tabs>
                <Box sx={{ p: 2 }}>
                    {tab === 0 && (
                        <Box>
                            <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                                <TextField size="small" placeholder="Search..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
                                <FormControl size="small" sx={{ minWidth: 150 }}>
                                    <Select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
                                        <MenuItem value="ALL">All Categories</MenuItem>
                                        {categories.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                                    </Select>
                                </FormControl>
                            </Box>
                            <TableContainer>
                                {loading ? <TableSkeleton rows={5} columns={5} /> : (
                                    <Table size="small">
                                        <TableHead><TableRow>
                                            <TableCell>Item</TableCell>
                                            <TableCell>Category</TableCell>
                                            <TableCell align="center">Stock</TableCell>
                                            <TableCell>Status</TableCell>
                                        </TableRow></TableHead>
                                        <TableBody>
                                            {filteredInventory.map(item => {
                                                const status = item.quantity <= item.minStockLevel ? 'CRITICAL' : 'OK';
                                                const ss = STATUS_CONFIG.STOCK[status] || STATUS_CONFIG.STOCK.OK;
                                                return (
                                                    <TableRow key={item.id}>
                                                        <TableCell>{item.itemName}</TableCell>
                                                        <TableCell>{item.category}</TableCell>
                                                        <TableCell align="center">{item.quantity}</TableCell>
                                                        <TableCell><Chip label={ss.label} size="small" sx={{ bgcolor: ss.bg, color: ss.color }} /></TableCell>
                                                    </TableRow>
                                                );
                                            })}
                                        </TableBody>
                                    </Table>
                                )}
                            </TableContainer>
                        </Box>
                    )}
                    {tab === 1 && (
                        <Box>
                            <Typography variant="body2" color="text.secondary">Material requests loading...</Typography>
                        </Box>
                    )}
                </Box>
            </Card>

            <Snackbar open={snackbar.open} autoHideDuration={2000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
                <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
            </Snackbar>
        </Box>
    );
}
