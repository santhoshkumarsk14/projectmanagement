import { useState, useEffect } from 'react';
import {
    Box, Typography, Card, CardContent, Button, Chip,
    TextField, InputAdornment,
    Grid, IconButton, LinearProgress,
    Stack, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    CircularProgress, Divider
} from '@mui/material';
import {
    Search, FilterList, Add, Inventory2,
    LocalShipping, SwapHoriz, Warning,
    Explore, PrecisionManufacturing,
    ReceiptLong, LocalMall, AutoFixHigh
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import inventoryService from '../../services/inventoryService';

export default function GlobalInventoryPage() {
    const [items, setItems] = useState([]);
    const [selectedItemId, setSelectedItemId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => { loadInventory(); }, []);

    const loadInventory = async () => {
        setLoading(true);
        try {
            const data = await inventoryService.getAllInventory();
            const formatted = (Array.isArray(data) ? data : data?.content || []).map(item => ({
                id: item.id,
                code: item.itemCode || 'N/A',
                name: item.name,
                category: item.category || 'Uncategorized',
                qty: item.quantity || 0,
                unitPrice: item.unitPrice || 0,
                valuation: ((item.quantity || 0) * (item.unitPrice || 0)).toLocaleString(),
                status: (item.quantity || 0) <= (item.reorderLevel || 10) ? 'CRITICAL' : 'STABLE',
                reorderLevel: item.reorderLevel || 10,
                unit: item.unit || 'pcs',
                projectName: item.projectName || '-',
            }));
            setItems(formatted);
            if (formatted.length > 0) setSelectedItemId(formatted[0].id);
        } catch (error) {
            console.error("Failed to load inventory:", error);
        } finally {
            setLoading(false);
        }
    };

    const selectedItem = items.find(i => i.id === selectedItemId);
    const totalValuation = items.reduce((sum, i) => sum + (i.qty * i.unitPrice), 0);
    const criticalCount = items.filter(i => i.status === 'CRITICAL').length;
    const filteredItems = items.filter(i =>
        !search || i.name.toLowerCase().includes(search.toLowerCase()) || i.code.toLowerCase().includes(search.toLowerCase())
    );

    // Group by category for warehouse-like view
    const categories = [...new Set(items.map(i => i.category))];
    const categoryStats = categories.map(cat => {
        const catItems = items.filter(i => i.category === cat);
        const total = catItems.reduce((sum, i) => sum + i.qty, 0);
        const maxCapacity = total * 1.5 || 100;
        return { name: cat, count: catItems.length, total, load: Math.round((total / maxCapacity) * 100), status: catItems.some(i => i.status === 'CRITICAL') ? 'HIGH_LOAD' : 'OPTIMAL' };
    });

    return (
        <Box sx={{
            height: 'calc(100vh - 64px)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
        }}>
            {/* ── Logistics Ribbon ── */}
            <Box sx={{
                p: 2, px: 3,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                bgcolor: 'var(--color-surface)',
                borderBottom: '1px solid var(--color-border)'
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ p: 1, bgcolor: '#6366F1', borderRadius: 'var(--radius-sm)' }}>
                        <PrecisionManufacturing sx={{ color: '#fff', fontSize: 20 }} />
                    </Box>
                    <Box>
                        <Typography variant="overline" sx={{ fontWeight: 900, lineHeight: 1, display: 'block', mb: 0.5 }}>ASSET COMMAND</Typography>
                        <Typography variant="h6" fontWeight={900} sx={{ lineHeight: 1 }}>Global Logistics & Inventory</Typography>
                    </Box>
                </Box>

                <Stack direction="row" spacing={6} sx={{ display: { xs: 'none', md: 'flex' } }}>
                    <Box>
                        <Typography variant="caption" fontWeight={900} color="text.secondary" display="block">TOTAL VALUATION</Typography>
                        <Typography variant="body2" fontWeight={900}>${totalValuation.toLocaleString()}</Typography>
                    </Box>
                    <Box>
                        <Typography variant="caption" fontWeight={900} color="text.secondary" display="block">TOTAL ITEMS</Typography>
                        <Typography variant="body2" fontWeight={900}>{items.length} SKUs</Typography>
                    </Box>
                    <Box>
                        <Typography variant="caption" fontWeight={900} color="text.secondary" display="block">SUPPLY HEALTH</Typography>
                        <Typography variant="body2" fontWeight={900} color={criticalCount > 0 ? 'error.main' : 'success.main'}>{criticalCount > 0 ? `${criticalCount} CRITICAL` : 'OPTIMAL'}</Typography>
                    </Box>
                </Stack>

                <Stack direction="row" spacing={1.5}>
                    <Button variant="outlined" startIcon={<SwapHoriz />} sx={{ fontWeight: 800 }}>Intra-site Transfer</Button>
                    <Button variant="contained" startIcon={<Add />} sx={{ fontWeight: 800 }}>Provision Asset</Button>
                </Stack>
            </Box>

            {loading ? (
                <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><CircularProgress /></Box>
            ) : (
                <Box sx={{ flex: 1, display: 'flex', gap: 2, p: 2, overflow: 'hidden', bgcolor: 'var(--color-bg)' }}>
                    {/* ── Column 1: Category Hubs ── */}
                    <Box sx={{ width: 300, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Typography variant="caption" fontWeight={900}>INVENTORY CATEGORIES</Typography>
                        {categoryStats.length > 0 ? categoryStats.map(cat => (
                            <Card key={cat.name} variant="outlined">
                                <CardContent sx={{ p: 2 }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                        <Typography variant="subtitle2" fontWeight={900}>{cat.name}</Typography>
                                        <Typography variant="caption" sx={{ fontFamily: 'var(--font-mono)' }}>{cat.count} items</Typography>
                                    </Box>
                                    <Box sx={{ mb: 1.5 }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                            <Typography variant="caption" fontWeight={700}>Stock Level</Typography>
                                            <Typography variant="caption" fontWeight={900}>{cat.total} units</Typography>
                                        </Box>
                                        <LinearProgress variant="determinate" value={Math.min(cat.load, 100)} sx={{ height: 4, borderRadius: 2 }} color={cat.status === 'HIGH_LOAD' ? 'error' : 'primary'} />
                                    </Box>
                                </CardContent>
                            </Card>
                        )) : (
                            <Paper variant="outlined" sx={{ p: 3, textAlign: 'center' }}>
                                <Typography variant="caption" color="text.secondary">No inventory categories found</Typography>
                            </Paper>
                        )}
                    </Box>

                    {/* ── Column 2: Master Catalog ── */}
                    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, overflow: 'hidden' }}>
                        <Card variant="outlined" sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                            <Box sx={{ p: 2, borderBottom: '1px solid var(--color-border)', display: 'flex', gap: 2 }}>
                                <TextField
                                    fullWidth size="small"
                                    placeholder="Filter master catalog..."
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                    InputProps={{ startAdornment: <Search /> }}
                                />
                                <IconButton><FilterList /></IconButton>
                            </Box>
                            <TableContainer sx={{ flex: 1 }}>
                                <Table stickyHeader size="small">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>IDENTIFIER</TableCell>
                                            <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>COMMODITY</TableCell>
                                            <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>STOCK</TableCell>
                                            <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>VALUATION</TableCell>
                                            <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>STATUS</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {filteredItems.length > 0 ? filteredItems.map(item => (
                                            <TableRow
                                                key={item.id}
                                                hover
                                                selected={selectedItemId === item.id}
                                                onClick={() => setSelectedItemId(item.id)}
                                                sx={{ cursor: 'pointer', '&.Mui-selected': { bgcolor: 'var(--color-primary-faded)' } }}
                                            >
                                                <TableCell sx={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem' }}>{item.code}</TableCell>
                                                <TableCell sx={{ fontWeight: 800 }}>{item.name}</TableCell>
                                                <TableCell sx={{ fontWeight: 900 }}>{item.qty} {item.unit}</TableCell>
                                                <TableCell sx={{ fontWeight: 700 }}>${item.valuation}</TableCell>
                                                <TableCell>
                                                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: item.status === 'CRITICAL' ? 'error.main' : 'success.main' }} />
                                                </TableCell>
                                            </TableRow>
                                        )) : (
                                            <TableRow>
                                                <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                                                    <Typography variant="caption" color="text.secondary">No inventory items found</Typography>
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Card>
                    </Box>

                    {/* ── Column 3: Asset Detail ── */}
                    <Box sx={{ width: 340, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {selectedItem ? (
                            <AnimatePresence mode="wait">
                                <motion.div key={selectedItemId} initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}>
                                    <Typography variant="caption" fontWeight={900} sx={{ mb: 2, display: 'block' }}>ASSET FORENSIC</Typography>
                                    <Stack spacing={2}>
                                        <Card variant="outlined">
                                            <CardContent sx={{ p: 2 }}>
                                                <Typography variant="h5" fontWeight={900} gutterBottom>{selectedItem.name}</Typography>
                                                <Typography variant="caption" fontWeight={800} color="text.secondary">CATEGORY: {selectedItem.category.toUpperCase()}</Typography>
                                                <Divider sx={{ my: 2 }} />
                                                <Grid container spacing={2}>
                                                    <Grid item xs={6}>
                                                        <Typography variant="caption" fontWeight={900} display="block">UNIT PRICE</Typography>
                                                        <Typography variant="subtitle2" fontWeight={900}>${selectedItem.unitPrice.toFixed(2)}</Typography>
                                                    </Grid>
                                                    <Grid item xs={6}>
                                                        <Typography variant="caption" fontWeight={900} display="block">REORDER LEVEL</Typography>
                                                        <Typography variant="subtitle2" fontWeight={900}>{selectedItem.reorderLevel} {selectedItem.unit}</Typography>
                                                    </Grid>
                                                    <Grid item xs={6}>
                                                        <Typography variant="caption" fontWeight={900} display="block">IN STOCK</Typography>
                                                        <Typography variant="subtitle2" fontWeight={900}>{selectedItem.qty} {selectedItem.unit}</Typography>
                                                    </Grid>
                                                    <Grid item xs={6}>
                                                        <Typography variant="caption" fontWeight={900} display="block">PROJECT</Typography>
                                                        <Typography variant="subtitle2" fontWeight={900}>{selectedItem.projectName}</Typography>
                                                    </Grid>
                                                </Grid>
                                            </CardContent>
                                        </Card>

                                        <Box>
                                            <Typography variant="caption" fontWeight={900} sx={{ mb: 1.5, display: 'block' }}>PROCUREMENT ENGINE</Typography>
                                            <Stack spacing={1}>
                                                <Button fullWidth variant="contained" startIcon={<LocalMall />} sx={{ fontWeight: 800 }}>Quick Restock</Button>
                                                <Button fullWidth variant="outlined" startIcon={<ReceiptLong />} sx={{ fontWeight: 800 }}>Ledger Export</Button>
                                                <Button fullWidth variant="outlined" startIcon={<AutoFixHigh />} sx={{ fontWeight: 800 }}>Auto-Procure Rule</Button>
                                            </Stack>
                                        </Box>
                                    </Stack>
                                </motion.div>
                            </AnimatePresence>
                        ) : (
                            <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.5 }}>
                                <Typography variant="caption" fontWeight={900}>SELECT ASSET FOR TELEMETRY</Typography>
                            </Box>
                        )}
                    </Box>
                </Box>
            )}
        </Box>
    );
}
