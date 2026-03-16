import { useState, useEffect } from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions,
    Button, TextField, Box, Typography, MenuItem,
    FormControl, InputLabel, Select, Avatar,
    List, ListItem, ListItemAvatar, ListItemText, ListItemSecondaryAction,
    IconButton, Chip, Divider, CircularProgress
} from '@mui/material';
import { PersonAdd, Close, Delete } from '@mui/icons-material';
import employeeService from '../../../services/employeeService';
import employeeProjectService from '../../../services/employeeProjectService';

export default function EmployeeAllocationModal({ open, onClose, project, onAssign }) {
    const [selectedEmployee, setSelectedEmployee] = useState('');
    const [roleOnProject, setRoleOnProject] = useState('');
    const [availableEmployees, setAvailableEmployees] = useState([]);
    const [team, setTeam] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (open) {
            loadEmployees();
            loadCurrentTeam();
        }
    }, [open, project]);

    const loadEmployees = async () => {
        setLoading(true);
        try {
            const data = await employeeService.getAllEmployees(0, 100);
            const employees = (data?.content || []).map(emp => ({
                id: emp.id,
                name: `${emp.firstName} ${emp.lastName}`,
                role: emp.position || 'Worker',
                status: 'Available'
            }));
            setAvailableEmployees(employees);
        } catch (error) {
            console.error('Failed to load employees:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadCurrentTeam = async () => {
        if (!project?.id) return;
        try {
            const assignments = await employeeProjectService.getAssignmentsByProject(project.id);
            const teamData = (Array.isArray(assignments) ? assignments : assignments?.content || []).map(a => ({
                id: a.employeeId || a.id,
                name: a.employeeName || `${a.firstName || ''} ${a.lastName || ''}`.trim() || 'Unknown',
                role: a.role || a.position || 'Team Member',
                avatar: (a.employeeName || a.firstName || '?')[0]
            }));
            setTeam(teamData);
        } catch (error) {
            console.error('Failed to load team:', error);
            setTeam([]);
        }
    };

    const handleAssign = async () => {
        const emp = availableEmployees.find(e => e.id === selectedEmployee);
        if (emp) {
            const newMember = {
                id: emp.id,
                name: emp.name,
                role: roleOnProject || emp.role,
                avatar: emp.name.charAt(0)
            };
            setTeam([...team, newMember]);
            setSelectedEmployee('');
            setRoleOnProject('');

            // Call API to assign
            try {
                await employeeProjectService.assignToProject({
                    employeeId: emp.id,
                    projectId: project?.id,
                    role: roleOnProject || emp.role,
                });
            } catch (error) {
                console.error('Failed to assign employee:', error);
            }

            if (onAssign) onAssign(newMember);
        }
    };

    const handleRemove = async (id) => {
        setTeam(team.filter(m => m.id !== id));
        try {
            await employeeProjectService.deleteAssignment(id);
        } catch (error) {
            console.error('Failed to remove assignment:', error);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                        <Typography variant="h6" fontWeight={700}>Resource Allocation</Typography>
                        <Typography variant="caption" color="text.secondary">Assign staff to {project?.name || 'Project'}</Typography>
                    </Box>
                    <Chip label={`${team.length} Members`} size="small" color="primary" variant="outlined" />
                </Box>
            </DialogTitle>

            <DialogContent dividers>
                {/* Allocation Form */}
                <Box sx={{ bgcolor: '#F8FAFC', p: 2, borderRadius: 2, mb: 3 }}>
                    <Typography variant="subtitle2" fontWeight={600} mb={1.5}>Add New Member</Typography>
                    {loading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}><CircularProgress size={24} /></Box>
                    ) : (
                        <Box sx={{ display: 'flex', gap: 1.5, flexDirection: { xs: 'column', sm: 'row' } }}>
                            <FormControl fullWidth size="small">
                                <InputLabel>Select Employee</InputLabel>
                                <Select
                                    value={selectedEmployee}
                                    label="Select Employee"
                                    onChange={(e) => setSelectedEmployee(e.target.value)}
                                >
                                    {availableEmployees.filter(e => !team.find(t => t.id === e.id)).map((e) => (
                                        <MenuItem key={e.id} value={e.id}>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                                                <span>{e.name}</span>
                                                <Typography variant="caption" color="text.secondary">{e.role}</Typography>
                                            </Box>
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                            <TextField
                                label="Role on Project"
                                size="small"
                                fullWidth
                                value={roleOnProject}
                                onChange={(e) => setRoleOnProject(e.target.value)}
                                placeholder="e.g. Site Lead"
                            />
                            <Button
                                variant="contained"
                                disabled={!selectedEmployee}
                                onClick={handleAssign}
                                sx={{ minWidth: 100 }}
                            >
                                Assign
                            </Button>
                        </Box>
                    )}
                </Box>

                {/* Current Team List */}
                <Typography variant="subtitle2" fontWeight={600} mb={1}>Current Team</Typography>
                <List dense sx={{ bgcolor: 'background.paper', borderRadius: 1 }}>
                    {team.length > 0 ? team.map((member) => (
                        <div key={member.id}>
                            <ListItem>
                                <ListItemAvatar>
                                    <Avatar sx={{ width: 32, height: 32, fontSize: '0.8rem', bgcolor: '#E0E7FF', color: '#4F46E5' }}>
                                        {member.avatar}
                                    </Avatar>
                                </ListItemAvatar>
                                <ListItemText
                                    primary={<Typography variant="body2" fontWeight={500}>{member.name}</Typography>}
                                    secondary={member.role}
                                />
                                <ListItemSecondaryAction>
                                    <IconButton edge="end" size="small" onClick={() => handleRemove(member.id)}>
                                        <Delete fontSize="small" color="action" />
                                    </IconButton>
                                </ListItemSecondaryAction>
                            </ListItem>
                            <Divider component="li" variant="inset" />
                        </div>
                    )) : (
                        <Box sx={{ py: 3, textAlign: 'center' }}>
                            <Typography variant="caption" color="text.secondary">No team members assigned yet</Typography>
                        </Box>
                    )}
                </List>
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose}>Done</Button>
            </DialogActions>
        </Dialog>
    );
}
