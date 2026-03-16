import { useState, useEffect } from 'react';
import {
    Typography,
    Box,
    Button,
    Card,
    CardContent,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Chip,
    IconButton,
    CircularProgress,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Snackbar,
    Alert
} from '@mui/material';
import { Add, Edit, Delete, Visibility } from '@mui/icons-material';
import organizationService from '../../services/organizationService';

export default function OrganizationsPage() {
    const [organizations, setOrganizations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [openDialog, setOpenDialog] = useState(false);
    const [selectedOrg, setSelectedOrg] = useState(null);
    const [isEditMode, setIsEditMode] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        address: '',
        country: 'SINGAPORE',
        uen: ''
    });
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    useEffect(() => {
        loadOrganizations();
    }, []);

    const loadOrganizations = async () => {
        setLoading(true);
        try {
            const data = await organizationService.getAllOrganizations();
            setOrganizations(data);
        } catch (err) {
            console.error('Error loading organizations:', err);
            setSnackbar({
                open: true,
                message: 'Error loading organizations',
                severity: 'error'
            });
        } finally {
            setLoading(false);
        }
    };

    const handleCloseSnackbar = () => {
        setSnackbar({ ...snackbar, open: false });
    };

    const handleAddNew = () => {
        setSelectedOrg(null);
        setIsEditMode(true);
        setFormData({
            name: '',
            email: '',
            phone: '',
            address: '',
            country: 'SINGAPORE',
            uen: ''
        });
        setOpenDialog(true);
    };

    const handleSaveOrganization = async () => {
        try {
            if (selectedOrg) {
                await organizationService.updateOrganization(selectedOrg.id, formData);
                setSnackbar({ open: true, message: 'Organization updated successfully', severity: 'success' });
            } else {
                await organizationService.createOrganization(formData);
                setSnackbar({ open: true, message: 'Organization created successfully', severity: 'success' });
            }
            setOpenDialog(false);
            loadOrganizations();
        } catch (err) {
            console.error('Error saving organization:', err);
            setSnackbar({ open: true, message: 'Error saving organization', severity: 'error' });
        }
    };

    const handleViewOrg = (org) => {
        setSelectedOrg(org);
        setIsEditMode(false);
        setFormData({
            name: org.name || '',
            email: org.email || '',
            phone: org.phone || '',
            address: org.address || '',
            country: org.country || 'SINGAPORE',
            uen: org.uen || ''
        });
        setOpenDialog(true);
    };

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Box>
                    <Typography variant="h4">Organization Management</Typography>
                    <Typography variant="body2" color="text.secondary" mt={1}>
                        Manage organizations and their settings
                    </Typography>
                </Box>
                <Button variant="contained" startIcon={<Add />} onClick={handleAddNew}>
                    Add Organization
                </Button>
            </Box>

            <Card>
                <CardContent>
                    {loading ? (
                        <Box display="flex" justifyContent="center" p={4}>
                            <CircularProgress />
                        </Box>
                    ) : (
                        <TableContainer component={Paper}>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Name</TableCell>
                                        <TableCell>Email</TableCell>
                                        <TableCell>Phone</TableCell>
                                        <TableCell>Country</TableCell>
                                        <TableCell>Status</TableCell>
                                        <TableCell align="center">Actions</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {organizations.map((org) => (
                                        <TableRow key={org.id} hover>
                                            <TableCell>
                                                <Typography variant="body2" fontWeight="medium">
                                                    {org.name}
                                                </Typography>
                                            </TableCell>
                                            <TableCell>{org.email}</TableCell>
                                            <TableCell>{org.phone}</TableCell>
                                            <TableCell>{org.country}</TableCell>
                                            <TableCell>
                                                <Chip label="Active" color="success" size="small" />
                                            </TableCell>
                                            <TableCell align="center">
                                                <IconButton size="small" onClick={() => handleViewOrg(org)}>
                                                    <Visibility fontSize="small" />
                                                </IconButton>
                                                <IconButton size="small">
                                                    <Edit fontSize="small" />
                                                </IconButton>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {organizations.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={6} align="center">
                                                No organizations found
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )}
                </CardContent>
            </Card>

            {/* Organization Details Dialog */}
            <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
                <DialogTitle>{selectedOrg ? (isEditMode ? 'Edit Organization' : 'Organization Details') : 'Add New Organization'}</DialogTitle>
                <DialogContent>
                    <Box display="flex" flexDirection="column" gap={2} mt={1}>
                        <TextField
                            label="Name"
                            value={formData.name || ''}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            fullWidth
                            disabled={!isEditMode}
                            required
                        />
                        <TextField
                            label="Email"
                            value={formData.email || ''}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            fullWidth
                            disabled={!isEditMode}
                        />
                        <TextField
                            label="Phone"
                            value={formData.phone || ''}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            fullWidth
                            disabled={!isEditMode}
                        />
                        <TextField
                            label="Address"
                            value={formData.address || ''}
                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                            fullWidth
                            disabled={!isEditMode}
                            multiline
                            rows={2}
                        />
                        <TextField
                            label="Country"
                            value={formData.country || 'SINGAPORE'}
                            onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                            fullWidth
                            disabled={!isEditMode}
                        />
                        <TextField
                            label="UEN"
                            value={formData.uen || ''}
                            onChange={(e) => setFormData({ ...formData, uen: e.target.value })}
                            fullWidth
                            disabled={!isEditMode}
                        />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDialog(false)}>Close</Button>
                    {isEditMode && (
                        <Button variant="contained" onClick={handleSaveOrganization}>
                            {selectedOrg ? 'Update' : 'Create'}
                        </Button>
                    )}
                    {!selectedOrg && !isEditMode && (
                        <Button variant="contained" onClick={handleSaveOrganization}>
                            Create
                        </Button>
                    )}
                </DialogActions>
            </Dialog>

            <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={handleCloseSnackbar}>
                <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
}