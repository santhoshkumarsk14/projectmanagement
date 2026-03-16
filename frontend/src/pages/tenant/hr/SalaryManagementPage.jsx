import { useState, useEffect } from 'react';
import {
    Box, Typography, Card, Button, TextField, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow, Chip, Stack,
    CircularProgress, Dialog, DialogTitle, DialogContent, DialogActions,
    Snackbar, Alert
} from '@mui/material';
import { Payments, Edit, Save } from '@mui/icons-material';
import api from '../../../services/api';

export default function SalaryManagementPage() {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editDialog, setEditDialog] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [salaryForm, setSalaryForm] = useState({ baseSalary: '', allowances: '', overtimeRate: '' });
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const res = await api.get('/employees');
            const data = res.data?.content || res.data || [];
            setEmployees(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('Failed to load employees', err);
        } finally {
            setLoading(false);
        }
    };

    const openSalaryEdit = (emp) => {
        setSelectedEmployee(emp);
        setSalaryForm({
            baseSalary: emp.baseSalary || emp.salary || '',
            allowances: emp.allowances || '',
            overtimeRate: emp.overtimeRate || ''
        });
        setEditDialog(true);
    };

    const handleSave = async () => {
        try {
            await api.put(`/employees/${selectedEmployee.id}`, {
                ...selectedEmployee,
                baseSalary: parseFloat(salaryForm.baseSalary) || 0,
                allowances: parseFloat(salaryForm.allowances) || 0,
                overtimeRate: parseFloat(salaryForm.overtimeRate) || 0
            });
            setSnackbar({ open: true, message: 'Salary updated successfully', severity: 'success' });
            setEditDialog(false);
            loadData();
        } catch (err) {
            setSnackbar({ open: true, message: err.response?.data?.message || 'Failed to update salary', severity: 'error' });
        }
    };

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>;

    return (
        <Box sx={{ height: 'calc(100vh - 64px)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <Box sx={{ p: 2, px: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ p: 1, bgcolor: 'success.main', borderRadius: 'var(--radius-sm)' }}>
                        <Payments sx={{ color: '#fff', fontSize: 20 }} />
                    </Box>
                    <Box>
                        <Typography variant="overline" sx={{ fontWeight: 900, lineHeight: 1, display: 'block' }}>HR</Typography>
                        <Typography variant="h6" fontWeight={900} sx={{ lineHeight: 1 }}>Salary Management</Typography>
                    </Box>
                </Box>
                <Chip label={`${employees.length} employees`} color="default" sx={{ fontWeight: 800 }} />
            </Box>

            <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
                <TableContainer component={Card} variant="outlined">
                    <Table size="small" stickyHeader>
                        <TableHead>
                            <TableRow>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>EMPLOYEE</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>POSITION</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>DEPARTMENT</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>BASE SALARY</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>ALLOWANCES</TableCell>
                                <TableCell sx={{ fontWeight: 900, fontSize: '0.65rem' }}>STATUS</TableCell>
                                <TableCell align="right" sx={{ fontWeight: 900, fontSize: '0.65rem' }}>ACTIONS</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {employees.length === 0 ? (
                                <TableRow><TableCell colSpan={7} sx={{ textAlign: 'center', py: 4 }}>No employees found</TableCell></TableRow>
                            ) : employees.map(emp => (
                                <TableRow key={emp.id} hover>
                                    <TableCell>
                                        <Typography variant="body2" fontWeight={800}>{emp.firstName} {emp.lastName}</Typography>
                                        <Typography variant="caption" color="text.secondary">{emp.email}</Typography>
                                    </TableCell>
                                    <TableCell><Typography variant="caption" fontWeight={700}>{emp.position || '—'}</Typography></TableCell>
                                    <TableCell><Typography variant="caption">{emp.department || '—'}</Typography></TableCell>
                                    <TableCell>
                                        <Typography variant="body2" fontWeight={800} color="success.main">
                                            ${(emp.baseSalary || emp.salary || 0).toLocaleString()}
                                        </Typography>
                                    </TableCell>
                                    <TableCell><Typography variant="body2">${(emp.allowances || 0).toLocaleString()}</Typography></TableCell>
                                    <TableCell>
                                        <Chip label={emp.status || 'ACTIVE'} size="small"
                                            color={emp.status === 'ACTIVE' ? 'success' : emp.status === 'ON_LEAVE' ? 'warning' : 'default'}
                                            sx={{ fontWeight: 800, fontSize: '0.6rem', height: 18 }} />
                                    </TableCell>
                                    <TableCell align="right">
                                        <Button size="small" startIcon={<Edit />} onClick={() => openSalaryEdit(emp)}
                                            sx={{ fontWeight: 800, fontSize: '0.6rem', height: 26 }}>Edit Salary</Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Box>

            <Dialog open={editDialog} onClose={() => setEditDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ fontWeight: 900 }}>Edit Salary Structure</DialogTitle>
                <DialogContent>
                    {selectedEmployee && (
                        <Box sx={{ mb: 2, p: 2, bgcolor: 'var(--color-bg)', borderRadius: 1 }}>
                            <Typography variant="body2" fontWeight={800}>{selectedEmployee.firstName} {selectedEmployee.lastName}</Typography>
                            <Typography variant="caption" color="text.secondary">{selectedEmployee.position} — {selectedEmployee.department}</Typography>
                        </Box>
                    )}
                    <Stack spacing={2} sx={{ mt: 1 }}>
                        <TextField label="Base Salary ($)" type="number" fullWidth size="small"
                            value={salaryForm.baseSalary} onChange={(e) => setSalaryForm({ ...salaryForm, baseSalary: e.target.value })} />
                        <TextField label="Monthly Allowances ($)" type="number" fullWidth size="small"
                            value={salaryForm.allowances} onChange={(e) => setSalaryForm({ ...salaryForm, allowances: e.target.value })} />
                        <TextField label="Overtime Rate ($/hr)" type="number" fullWidth size="small"
                            value={salaryForm.overtimeRate} onChange={(e) => setSalaryForm({ ...salaryForm, overtimeRate: e.target.value })} />
                    </Stack>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setEditDialog(false)}>Cancel</Button>
                    <Button variant="contained" startIcon={<Save />} onClick={handleSave} sx={{ fontWeight: 800 }}>Save Changes</Button>
                </DialogActions>
            </Dialog>

            <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
                <Alert severity={snackbar.severity} variant="filled">{snackbar.message}</Alert>
            </Snackbar>
        </Box>
    );
}
