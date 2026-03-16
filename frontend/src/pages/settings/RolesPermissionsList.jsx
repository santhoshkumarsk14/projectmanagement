import React, { useState, useEffect } from 'react';
import {
    Box, Typography, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    Paper, IconButton, Chip, CircularProgress, Dialog, DialogTitle, DialogContent, DialogActions,
    DialogContentText
} from '@mui/material';
import { Add, Edit, Delete, Security } from '@mui/icons-material';
import axios from 'axios';
import RoleEditorDrawer from './RoleEditorDrawer';

export default function RolesPermissionsList({ setSnackbar }) {
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editorOpen, setEditorOpen] = useState(false);
    const [selectedRole, setSelectedRole] = useState(null);
    const [permissions, setPermissions] = useState([]);
    const [deleteDialog, setDeleteDialog] = useState({ open: false, role: null });

    const fetchRolesAndPermissions = async () => {
        setLoading(true);
        try {
            const [rolesRes, permRes] = await Promise.all([
                axios.get('/api/roles'),
                axios.get('/api/roles/permissions')
            ]);
            setRoles(rolesRes.data);
            setPermissions(permRes.data);
        } catch (error) {
            console.error('Error fetching roles/permissions:', error);
            setSnackbar({ open: true, message: 'Failed to load roles and permissions', severity: 'error' });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRolesAndPermissions();
    }, []);

    const handleCreateNew = () => {
        setSelectedRole(null);
        setEditorOpen(true);
    };

    const handleEdit = (role) => {
        setSelectedRole(role);
        setEditorOpen(true);
    };

    const handleDeleteClick = (role) => {
        setDeleteDialog({ open: true, role });
    };

    const confirmDelete = async () => {
        try {
            await axios.delete(`/api/roles/${deleteDialog.role.id}`);
            setSnackbar({ open: true, message: 'Role deleted successfully', severity: 'success' });
            fetchRolesAndPermissions();
        } catch (error) {
            console.error('Error deleting role:', error);
            setSnackbar({ open: true, message: 'Failed to delete role', severity: 'error' });
        } finally {
            setDeleteDialog({ open: false, role: null });
        }
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" p={4}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" mb={3}>
                <Box>
                    <Typography variant="h6" display="flex" alignItems="center">
                        <Security sx={{ mr: 1 }} color="primary" />
                        Roles & Permissions
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Manage custom roles and assign precise permissions to control data visibility and access.
                    </Typography>
                </Box>
                <Button variant="contained" startIcon={<Add />} onClick={handleCreateNew}>
                    Create Role
                </Button>
            </Box>

            <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #e0e0e0' }}>
                <Table>
                    <TableHead sx={{ bgcolor: 'background.default' }}>
                        <TableRow>
                            <TableCell>Role Name</TableCell>
                            <TableCell>Description</TableCell>
                            <TableCell>Type</TableCell>
                            <TableCell>Permissions</TableCell>
                            <TableCell align="right">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {roles.map((role) => (
                            <TableRow key={role.id}>
                                <TableCell sx={{ fontWeight: 500 }}>{role.name.replace('ROLE_', '')}</TableCell>
                                <TableCell>{role.description}</TableCell>
                                <TableCell>
                                    <Chip
                                        label={role.isSystemRole ? "System" : "Custom"}
                                        color={role.isSystemRole ? "primary" : "default"}
                                        size="small"
                                    />
                                </TableCell>
                                <TableCell>
                                    {role.permissions?.length || 0} Permissions
                                </TableCell>
                                <TableCell align="right">
                                    <IconButton onClick={() => handleEdit(role)} color="primary" size="small" disabled={role.isSystemRole}>
                                        <Edit fontSize="small" />
                                    </IconButton>
                                    <IconButton onClick={() => handleDeleteClick(role)} color="error" size="small" disabled={role.isSystemRole}>
                                        <Delete fontSize="small" />
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                        ))}
                        {roles.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={5} align="center" sx={{ py: 3 }}>
                                    <Typography variant="body2" color="text.secondary">No roles found.</Typography>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            <RoleEditorDrawer
                open={editorOpen}
                onClose={() => setEditorOpen(false)}
                role={selectedRole}
                allPermissions={permissions}
                onSaved={fetchRolesAndPermissions}
                setSnackbar={setSnackbar}
            />

            <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, role: null })}>
                <DialogTitle>Delete Role</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Are you sure you want to delete the role "{deleteDialog.role?.name}"? Users assigned to this role will lose its associated permissions. This action cannot be undone.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setDeleteDialog({ open: false, role: null })}>Cancel</Button>
                    <Button onClick={confirmDelete} color="error" variant="contained">Delete</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
