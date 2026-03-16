import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  Tabs,
  Tab
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Inventory2 as InventoryIcon,
  QrCode as QrCodeIcon,
  ShoppingCart as ClaimIcon,
  Visibility as ViewIcon
} from '@mui/icons-material';
import { useAuth } from '../../../context/AuthContext';
import api from '../../../services/api';

const SupervisorInventoryPage = () => {
  const { user } = useAuth();
  const [tabValue, setTabValue] = useState(0);
  const [inventory, setInventory] = useState([]);
  const [claims, setClaims] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [openClaimDialog, setOpenClaimDialog] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({
    itemName: '',
    category: '',
    quantity: '',
    unit: '',
    projectId: '',
    location: '',
    minStockLevel: ''
  });
  const [claimFormData, setClaimFormData] = useState({
    inventoryId: '',
    projectId: '',
    quantity: '',
    purpose: ''
  });

  useEffect(() => {
    fetchData();
  }, [tabValue]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [inventoryRes, projectsRes] = await Promise.all([
        api.get('/api/inventory'),
        api.get('/api/projects/manager/projects')
      ]);
      
      setInventory(inventoryRes.data);
      setProjects(projectsRes.data);
      
      if (tabValue === 1) {
        const claimsRes = await api.get('/api/inventory/claims');
        setClaims(claimsRes.data);
      }
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (item = null) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        itemName: item.itemName,
        category: item.category,
        quantity: item.quantity,
        unit: item.unit,
        projectId: item.projectId || '',
        location: item.location || '',
        minStockLevel: item.minStockLevel || ''
      });
    } else {
      setEditingItem(null);
      setFormData({
        itemName: '',
        category: '',
        quantity: '',
        unit: '',
        projectId: '',
        location: '',
        minStockLevel: ''
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingItem(null);
  };

  const handleOpenClaimDialog = (item) => {
    setClaimFormData({
      inventoryId: item.id,
      projectId: '',
      quantity: '',
      purpose: ''
    });
    setOpenClaimDialog(true);
  };

  const handleCloseClaimDialog = () => {
    setOpenClaimDialog(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleClaimInputChange = (e) => {
    const { name, value } = e.target;
    setClaimFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await api.put(`/api/inventory/${editingItem.id}`, formData);
      } else {
        await api.post('/api/inventory', formData);
      }
      handleCloseDialog();
      fetchData();
    } catch (err) {
      console.error('Error saving inventory:', err);
      alert('Failed to save inventory item');
    }
  };

  const handleSubmitClaim = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/inventory/claims', claimFormData);
      handleCloseClaimDialog();
      fetchData();
    } catch (err) {
      console.error('Error creating claim:', err);
      alert('Failed to create inventory claim');
    }
  };

  const handleApproveClaim = async (claimId) => {
    try {
      await api.put(`/api/inventory/claims/${claimId}/status`, { status: 'APPROVED' });
      fetchData();
    } catch (err) {
      console.error('Error approving claim:', err);
      alert('Failed to approve claim');
    }
  };

  const handleRejectClaim = async (claimId) => {
    try {
      await api.put(`/api/inventory/claims/${claimId}/status`, { status: 'REJECTED' });
      fetchData();
    } catch (err) {
      console.error('Error rejecting claim:', err);
      alert('Failed to reject claim');
    }
  };

  const getStockStatusColor = (current, min) => {
    if (!min || current > min * 1.5) return 'success';
    if (current > min) return 'warning';
    return 'error';
  };

  const getClaimStatusColor = (status) => {
    switch (status?.toUpperCase()) {
      case 'APPROVED':
        return 'success';
      case 'PENDING':
        return 'warning';
      case 'REJECTED':
        return 'error';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <InventoryIcon sx={{ fontSize: 40, color: 'primary.main' }} />
          <Box>
            <Typography variant="h4" gutterBottom>
              Inventory Management
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Manage construction materials and equipment
            </Typography>
          </Box>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
        >
          Add Item
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Card>
        <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
          <Tab label="Inventory Items" />
          <Tab label="Claims & Requests" />
        </Tabs>
        
        <CardContent>
          {tabValue === 0 && (
            <TableContainer component={Paper} variant="outlined">
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: 'grey.50' }}>
                    <TableCell><strong>Item Name</strong></TableCell>
                    <TableCell><strong>Category</strong></TableCell>
                    <TableCell><strong>Project</strong></TableCell>
                    <TableCell align="right"><strong>Quantity</strong></TableCell>
                    <TableCell><strong>Unit</strong></TableCell>
                    <TableCell><strong>Location</strong></TableCell>
                    <TableCell><strong>Status</strong></TableCell>
                    <TableCell align="center"><strong>Actions</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {inventory.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                        <Typography color="text.secondary">
                          No inventory items found. Add your first item.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    inventory.map((item) => (
                      <TableRow key={item.id} hover>
                        <TableCell>{item.itemName}</TableCell>
                        <TableCell>{item.category || 'N/A'}</TableCell>
                        <TableCell>{item.projectName || 'General'}</TableCell>
                        <TableCell align="right">
                          <strong>{item.quantity}</strong>
                        </TableCell>
                        <TableCell>{item.unit}</TableCell>
                        <TableCell>{item.location || 'N/A'}</TableCell>
                        <TableCell>
                          <Chip
                            label={
                              item.quantity <= (item.minStockLevel || 0)
                                ? 'Low Stock'
                                : 'In Stock'
                            }
                            color={getStockStatusColor(item.quantity, item.minStockLevel)}
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="center">
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => handleOpenDialog(item)}
                            title="Edit"
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            size="small"
                            color="secondary"
                            onClick={() => handleOpenClaimDialog(item)}
                            title="Create Claim"
                          >
                            <ClaimIcon fontSize="small" />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}

          {tabValue === 1 && (
            <TableContainer component={Paper} variant="outlined">
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: 'grey.50' }}>
                    <TableCell><strong>Item</strong></TableCell>
                    <TableCell><strong>Project</strong></TableCell>
                    <TableCell align="right"><strong>Quantity</strong></TableCell>
                    <TableCell><strong>Purpose</strong></TableCell>
                    <TableCell><strong>Requested By</strong></TableCell>
                    <TableCell><strong>Status</strong></TableCell>
                    <TableCell align="center"><strong>Actions</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {claims.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                        <Typography color="text.secondary">
                          No inventory claims found
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    claims.map((claim) => (
                      <TableRow key={claim.id} hover>
                        <TableCell>{claim.itemName}</TableCell>
                        <TableCell>{claim.projectName}</TableCell>
                        <TableCell align="right">{claim.quantity}</TableCell>
                        <TableCell>{claim.purpose || 'N/A'}</TableCell>
                        <TableCell>{claim.requestedByName}</TableCell>
                        <TableCell>
                          <Chip
                            label={claim.status || 'PENDING'}
                            color={getClaimStatusColor(claim.status)}
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="center">
                          {claim.status === 'PENDING' && (
                            <>
                              <Button
                                size="small"
                                color="success"
                                onClick={() => handleApproveClaim(claim.id)}
                              >
                                Approve
                              </Button>
                              <Button
                                size="small"
                                color="error"
                                onClick={() => handleRejectClaim(claim.id)}
                                sx={{ ml: 1 }}
                              >
                                Reject
                              </Button>
                            </>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Item Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <form onSubmit={handleSubmit}>
          <DialogTitle>
            {editingItem ? 'Edit Inventory Item' : 'Add Inventory Item'}
          </DialogTitle>
          <DialogContent dividers>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Item Name"
                  name="itemName"
                  value={formData.itemName}
                  onChange={handleInputChange}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Category"
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  placeholder="e.g., Materials, Tools, Equipment"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Project</InputLabel>
                  <Select
                    name="projectId"
                    value={formData.projectId}
                    label="Project"
                    onChange={handleInputChange}
                  >
                    <MenuItem value="">General Inventory</MenuItem>
                    {projects.map((project) => (
                      <MenuItem key={project.id} value={project.id}>
                        {project.projectName}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Quantity"
                  name="quantity"
                  type="number"
                  value={formData.quantity}
                  onChange={handleInputChange}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Unit"
                  name="unit"
                  value={formData.unit}
                  onChange={handleInputChange}
                  placeholder="e.g., pcs, kg, m, box"
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Location"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  placeholder="Storage location"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Min Stock Level"
                  name="minStockLevel"
                  type="number"
                  value={formData.minStockLevel}
                  onChange={handleInputChange}
                  helperText="Alert when stock falls below this level"
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button type="submit" variant="contained">
              {editingItem ? 'Update' : 'Add'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Create Claim Dialog */}
      <Dialog open={openClaimDialog} onClose={handleCloseClaimDialog} maxWidth="sm" fullWidth>
        <form onSubmit={handleSubmitClaim}>
          <DialogTitle>Create Inventory Claim</DialogTitle>
          <DialogContent dividers>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <FormControl fullWidth required>
                  <InputLabel>Project</InputLabel>
                  <Select
                    name="projectId"
                    value={claimFormData.projectId}
                    label="Project"
                    onChange={handleClaimInputChange}
                  >
                    {projects.map((project) => (
                      <MenuItem key={project.id} value={project.id}>
                        {project.projectName}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Quantity"
                  name="quantity"
                  type="number"
                  value={claimFormData.quantity}
                  onChange={handleClaimInputChange}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Purpose"
                  name="purpose"
                  value={claimFormData.purpose}
                  onChange={handleClaimInputChange}
                  multiline
                  rows={3}
                  placeholder="Reason for claiming this inventory"
                  required
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseClaimDialog}>Cancel</Button>
            <Button type="submit" variant="contained">
              Submit Claim
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default SupervisorInventoryPage;
