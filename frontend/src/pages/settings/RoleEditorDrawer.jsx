import React, { useState, useEffect } from 'react';
import {
    Drawer, Box, Typography, TextField, Button, IconButton, Divider, Grid,
    Checkbox, FormControlLabel, FormGroup
} from '@mui/material';
import { Close, Save } from '@mui/icons-material';
import axios from 'axios';

export default function RoleEditorDrawer({ open, onClose, role, allPermissions, onSaved, setSnackbar }) {
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        permissionIds: []
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (role) {
            setFormData({
                name: role.name.replace('ROLE_', ''),
                description: role.description || '',
                permissionIds: role.permissions ? role.permissions.map(p => p.id) : []
            });
        } else {
            setFormData({
                name: '',
                description: '',
                permissionIds: []
            });
        }
    }, [role, open]);

    const handleSave = async () => {
        if (!formData.name.trim()) {
            setSnackbar({ open: true, message: 'Role name is required', severity: 'warning' });
            return;
        }

        setLoading(true);
        try {
            if (role) {
                await axios.put(`/api/roles/${role.id}`, formData);
                setSnackbar({ open: true, message: 'Role updated successfully', severity: 'success' });
            } else {
                await axios.post('/api/roles', formData);
                setSnackbar({ open: true, message: 'Role created successfully', severity: 'success' });
            }
            onSaved();
            onClose();
        } catch (error) {
            console.error('Save role error:', error);
            setSnackbar({ open: true, message: error.response?.data?.message || 'Failed to save role', severity: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleTogglePermission = (permissionId) => {
        setFormData(prev => {
            const current = [...prev.permissionIds];
            const index = current.indexOf(permissionId);
            if (index === -1) {
                current.push(permissionId);
            } else {
                current.splice(index, 1);
            }
            return { ...prev, permissionIds: current };
        });
    };

    // Group permissions by category
    const groupedPermissions = allPermissions.reduce((acc, perm) => {
        const category = perm.category || 'Other';
        if (!acc[category]) acc[category] = [];
        acc[category].push(perm);
        return acc;
    }, {});

    return (
        <Drawer anchor="right" open={open} onClose={onClose} PaperProps={{ sx: { width: { xs: '100%', sm: 500 } } }}>
            <Box p={3} display="flex" justifyContent="space-between" alignItems="center">
                <Typography variant="h6" fontWeight="bold">
                    {role ? 'Edit Role' : 'Create Custom Role'}
                </Typography>
                <IconButton onClick={onClose}>
                    <Close />
                </IconButton>
            </Box>
            <Divider />

            <Box p={3} sx={{ flexGrow: 1, overflowY: 'auto' }}>
                <TextField
                    fullWidth
                    label="Role Name"
                    variant="outlined"
                    margin="normal"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    disabled={role?.isSystemRole}
                    helperText="e.g. Junior Accountant, Field Engineer"
                />

                <TextField
                    fullWidth
                    label="Description (Optional)"
                    variant="outlined"
                    margin="normal"
                    multiline
                    rows={2}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    disabled={role?.isSystemRole}
                />

                <Typography variant="subtitle1" fontWeight={600} mt={3} mb={1}>
                    Permissions Assignment
                </Typography>
                <Typography variant="body2" color="text.secondary" mb={2}>
                    Select the specific permissions this role should have.
                </Typography>

                {Object.entries(groupedPermissions).map(([category, perms]) => (
                    <Box key={category} mb={3}>
                        <Typography variant="subtitle2" color="primary" sx={{ bgcolor: 'action.hover', p: 1, borderRadius: 1 }}>
                            {category}
                        </Typography>
                        <FormGroup sx={{ pl: 2, pt: 1 }}>
                            <Grid container spacing={1}>
                                {perms.map((perm) => (
                                    <Grid item xs={12} sm={6} key={perm.id}>
                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    checked={formData.permissionIds.includes(perm.id)}
                                                    onChange={() => handleTogglePermission(perm.id)}
                                                    size="small"
                                                    disabled={role?.isSystemRole}
                                                />
                                            }
                                            label={<Typography variant="body2">{perm.description || perm.name}</Typography>}
                                        />
                                    </Grid>
                                ))}
                            </Grid>
                        </FormGroup>
                    </Box>
                ))}
            </Box>

            <Divider />
            <Box p={2} display="flex" justifyContent="flex-end" gap={2} bgcolor="background.default">
                <Button onClick={onClose} color="inherit">
                    Cancel
                </Button>
                <Button
                    variant="contained"
                    onClick={handleSave}
                    disabled={loading || role?.isSystemRole}
                    startIcon={<Save />}
                >
                    {loading ? 'Saving...' : 'Save Role'}
                </Button>
            </Box>
        </Drawer>
    );
}
