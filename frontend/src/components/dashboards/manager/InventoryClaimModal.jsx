import { useState, useEffect, useMemo } from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions,
    Button, TextField, Box, Typography, MenuItem,
    FormControl, InputLabel, Select, Chip, Alert,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    InputAdornment, IconButton, Badge, CircularProgress
} from '@mui/material';
import { Inventory2, Search, Add, Remove, ShoppingCart } from '@mui/icons-material';
import inventoryService from '../../../services/inventoryService';

export default function InventoryClaimModal({ open, onClose, projects, onSubmit }) {
    const [projectId, setProjectId] = useState('');
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [cart, setCart] = useState([]);
    const [urgency, setUrgency] = useState('NORMAL');
    const [notes, setNotes] = useState('');
    const [inventory, setInventory] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (open) loadInventory();
    }, [open]);

    const loadInventory = async () => {
        setLoading(true);
        try {
            const data = await inventoryService.getAllInventory();
            const items = (Array.isArray(data) ? data : data?.content || []).map(item => ({
                id: item.id || item.itemCode,
                name: item.name,
                category: item.category || 'Uncategorized',
                stock: item.quantity || 0,
                unit: item.unit || 'pcs',
                unitPrice: item.unitPrice || 0,
            }));
            setInventory(items);
        } catch (error) {
            console.error('Failed to load inventory:', error);
        } finally {
            setLoading(false);
        }
    };

    const categories = useMemo(() => [...new Set(inventory.map(i => i.category))], [inventory]);

    const filteredInventory = useMemo(() => {
        return inventory.filter(item => {
            const matchSearch = !search || item.name.toLowerCase().includes(search.toLowerCase());
            const matchCategory = !categoryFilter || item.category === categoryFilter;
            return matchSearch && matchCategory;
        });
    }, [inventory, search, categoryFilter]);

    const addToCart = (item) => {
        const existing = cart.find(c => c.itemId === item.id);
        if (existing) {
            setCart(cart.map(c => c.itemId === item.id ? { ...c, qty: Math.min(c.qty + 1, item.stock) } : c));
        } else {
            setCart([...cart, { itemId: item.id, name: item.name, qty: 1, unit: item.unit, unitPrice: item.unitPrice, maxStock: item.stock }]);
        }
    };

    const updateQty = (itemId, delta) => {
        setCart(cart.map(c => {
            if (c.itemId !== itemId) return c;
            const newQty = c.qty + delta;
            if (newQty <= 0) return null;
            return { ...c, qty: Math.min(newQty, c.maxStock) };
        }).filter(Boolean));
    };

    const totalValue = cart.reduce((sum, c) => sum + c.qty * c.unitPrice, 0);

    const handleSubmit = () => {
        if (onSubmit) {
            onSubmit({
                projectId,
                items: cart,
                urgency,
                notes,
                totalValue,
                status: 'PENDING',
                submittedAt: new Date().toISOString(),
            });
        }
        onClose();
        setCart([]);
        setProjectId('');
        setSearch('');
        setNotes('');
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle sx={{ pb: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Inventory2 color="primary" />
                        <Box>
                            <Typography variant="h6" fontWeight={700}>Claim Inventory</Typography>
                            <Typography variant="caption" color="text.secondary">Request materials from company warehouse for your project</Typography>
                        </Box>
                    </Box>
                    <Badge badgeContent={cart.length} color="primary">
                        <ShoppingCart color="action" />
                    </Badge>
                </Box>
            </DialogTitle>

            <DialogContent dividers>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {/* Project + Search */}
                    <Box sx={{ display: 'flex', gap: 2 }}>
                        <FormControl size="small" sx={{ minWidth: 200 }}>
                            <InputLabel>For Project</InputLabel>
                            <Select value={projectId} label="For Project" onChange={(e) => setProjectId(e.target.value)}>
                                {(projects || []).map((p) => (
                                    <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                        <TextField
                            size="small" fullWidth
                            placeholder="Search inventory..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            InputProps={{ startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment> }}
                        />
                        <FormControl size="small" sx={{ minWidth: 150 }}>
                            <InputLabel>Category</InputLabel>
                            <Select value={categoryFilter} label="Category" onChange={(e) => setCategoryFilter(e.target.value)}>
                                <MenuItem value="">All</MenuItem>
                                {categories.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
                            </Select>
                        </FormControl>
                    </Box>

                    {/* Inventory Table */}
                    {loading ? (
                        <Box sx={{ p: 4, display: 'flex', justifyContent: 'center' }}><CircularProgress /></Box>
                    ) : (
                        <TableContainer sx={{ maxHeight: 260, border: '1px solid #E2E8F0', borderRadius: 2 }}>
                            <Table size="small" stickyHeader>
                                <TableHead>
                                    <TableRow>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Item</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Category</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="center">In Stock</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="center">Unit Price</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }} align="center">Action</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {filteredInventory.length > 0 ? filteredInventory.map(item => {
                                        const inCart = cart.find(c => c.itemId === item.id);
                                        return (
                                            <TableRow key={item.id} hover sx={{ bgcolor: inCart ? '#F0FDF4' : 'transparent' }}>
                                                <TableCell>
                                                    <Typography variant="body2" fontWeight={500}>{item.name}</Typography>
                                                </TableCell>
                                                <TableCell><Chip label={item.category} size="small" variant="outlined" sx={{ fontSize: '0.6rem', height: 20 }} /></TableCell>
                                                <TableCell align="center">
                                                    <Typography variant="body2" fontWeight={600} color={item.stock < 20 ? 'error' : 'text.primary'}>
                                                        {item.stock} {item.unit}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell align="center">
                                                    <Typography variant="body2">${item.unitPrice}</Typography>
                                                </TableCell>
                                                <TableCell align="center">
                                                    {inCart ? (
                                                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}>
                                                            <IconButton size="small" onClick={() => updateQty(item.id, -1)}><Remove fontSize="small" /></IconButton>
                                                            <Typography variant="body2" fontWeight={700} sx={{ minWidth: 24, textAlign: 'center' }}>{inCart.qty}</Typography>
                                                            <IconButton size="small" onClick={() => updateQty(item.id, 1)} disabled={inCart.qty >= item.stock}><Add fontSize="small" /></IconButton>
                                                        </Box>
                                                    ) : (
                                                        <Button size="small" variant="outlined" onClick={() => addToCart(item)} sx={{ fontSize: '0.65rem', py: 0.2 }}>+ Add</Button>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        );
                                    }) : (
                                        <TableRow>
                                            <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                                                <Typography variant="caption" color="text.secondary">No inventory items found</Typography>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}

                    {/* Cart Summary */}
                    {cart.length > 0 && (
                        <Box sx={{ p: 2, bgcolor: '#F0FDF4', borderRadius: 2, border: '1px solid #BBF7D0' }}>
                            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
                                🛒 Claim Summary ({cart.length} items)
                            </Typography>
                            {cart.map(c => (
                                <Box key={c.itemId} sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                    <Typography variant="body2">{c.name}</Typography>
                                    <Typography variant="body2" fontWeight={600}>{c.qty} {c.unit} — ${(c.qty * c.unitPrice).toFixed(0)}</Typography>
                                </Box>
                            ))}
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1, pt: 1, borderTop: '1px solid #86EFAC' }}>
                                <Typography variant="subtitle2" fontWeight={700}>Total Value</Typography>
                                <Typography variant="subtitle2" fontWeight={700} color="success.main">${totalValue.toFixed(0)}</Typography>
                            </Box>
                        </Box>
                    )}

                    {/* Urgency + Notes */}
                    <Box sx={{ display: 'flex', gap: 2 }}>
                        <FormControl size="small" sx={{ minWidth: 180 }}>
                            <InputLabel>Urgency</InputLabel>
                            <Select value={urgency} label="Urgency" onChange={(e) => setUrgency(e.target.value)}>
                                <MenuItem value="NORMAL">Normal (2-3 days)</MenuItem>
                                <MenuItem value="HIGH">High (Next day)</MenuItem>
                                <MenuItem value="CRITICAL">Critical (Same day)</MenuItem>
                            </Select>
                        </FormControl>
                        <TextField
                            size="small" fullWidth
                            placeholder="Notes (e.g., delivery location on site)"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                        />
                    </Box>
                </Box>
            </DialogContent>

            <DialogActions sx={{ px: 3, py: 2 }}>
                <Button onClick={onClose} color="inherit">Cancel</Button>
                <Button
                    variant="contained"
                    disabled={!projectId || cart.length === 0}
                    onClick={handleSubmit}
                    startIcon={<Inventory2 />}
                >
                    Submit Claim ({cart.length} items)
                </Button>
            </DialogActions>
        </Dialog>
    );
}
