import { useState, useEffect } from 'react';
import {
    Box, Typography, Card, Grid, TextField, MenuItem, Button,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
    Paper, IconButton, Chip, Alert
} from '@mui/material';
import {
    Save, Engineering
} from '@mui/icons-material';
import projectService from '../../services/projectService';
import workerDeploymentService from '../../services/workerDeploymentService';
import attendanceService from '../../services/attendanceService';
import { useAuth } from '../../context/AuthContext';
import { STATUS_CONFIG } from '../../config/constants';
import { TableSkeleton } from '../../components/ui/Skeleton';

export default function AttendanceModule({ config }) {
    const { user } = useAuth();
    const {
        title = 'Site Attendance',
        subtitle = 'Daily check-in/out logs for field workers',
        permissions = {}
    } = config || {};

    const { canEdit = false } = permissions;

    const [projects, setProjects] = useState([]);
    const [selectedProject, setSelectedProject] = useState('');
    const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
    const [workers, setWorkers] = useState([]);
    const [attendanceMap, setAttendanceMap] = useState({});
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState(null);

    useEffect(() => {
        loadProjects();
    }, []);

    useEffect(() => {
        if (selectedProject) {
            loadAttendance();
        }
    }, [selectedProject, attendanceDate]);

    const loadProjects = async () => {
        try {
            const data = await projectService.getAllProjects();
            setProjects(data.content || []);
            if (data.content?.length > 0 && !selectedProject) setSelectedProject(data.content[0].id);
        } catch (err) { console.error(err); }
    };

    const loadAttendance = async () => {
        try {
            setLoading(true);
            const [deployments, existingAttendance] = await Promise.all([
                workerDeploymentService.getProjectDeployments(selectedProject),
                attendanceService.getProjectAttendance(selectedProject, attendanceDate, attendanceDate)
            ]);

            setWorkers(deployments.filter(d => d.status === 'ACTIVE'));

            const map = {};
            existingAttendance.forEach(att => {
                map[att.workerId] = {
                    ...att,
                    isExisting: true
                };
            });
            setAttendanceMap(map);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleTimeChange = (workerId, field, value) => {
        setAttendanceMap(prev => ({
            ...prev,
            [workerId]: {
                ...prev[workerId],
                [field]: value,
                isDirty: true
            }
        }));
    };

    const handleSave = async (workerId) => {
        const data = attendanceMap[workerId];
        if (!data?.timeIn || !data?.timeOut) return;

        try {
            const res = await attendanceService.saveAttendance({
                workerId,
                projectId: selectedProject,
                attendanceDate,
                timeIn: data.timeIn,
                timeOut: data.timeOut,
                entryMethod: 'MANUAL'
            });
            setAttendanceMap(prev => ({ ...prev, [workerId]: { ...res, isExisting: true, isDirty: false } }));
            setStatus({ type: 'success', message: `Saved attendance for worker.` });
        } catch (err) {
            setStatus({ type: 'error', message: err.response?.data?.message || 'Failed to save attendance' });
        }
    };

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
                <Box>
                    <Typography variant="h4" fontFamily="var(--font-display)" fontWeight={700} color="var(--color-text-primary)">{title}</Typography>
                    <Typography variant="body2" color="var(--color-text-secondary)">{subtitle}</Typography>
                </Box>
                <Box display="flex" gap={2}>
                    <TextField
                        select
                        size="small"
                        label="Project / Site"
                        value={selectedProject}
                        onChange={(e) => setSelectedProject(e.target.value)}
                        sx={{ minWidth: 250 }}
                    >
                        {projects.map(p => <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>)}
                    </TextField>
                    <TextField
                        type="date"
                        size="small"
                        label="Attendance Date"
                        value={attendanceDate}
                        onChange={(e) => setAttendanceDate(e.target.value)}
                        InputLabelProps={{ shrink: true }}
                    />
                </Box>
            </Box>

            {status && <Alert severity={status.type} sx={{ mb: 3 }} onClose={() => setStatus(null)}>{status.message}</Alert>}

            <Card sx={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', boxShadow: 'none' }}>
                <TableContainer>
                    {loading ? (
                        <TableSkeleton rows={10} columns={7} />
                    ) : (
                        <Table>
                            <TableHead sx={{ bgcolor: 'var(--color-surface-hover)' }}>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 600 }}>Worker</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Time In</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Time Out</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Break (Hr)</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Summary (Reg/OT)</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }} align="right">Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {workers.map((deployment) => {
                                    const attendance = attendanceMap[deployment.workerId] || {};
                                    const isLocked = attendance.isLocked;
                                    const appStatus = attendance.approvalStatus || 'NOT_LOGGED';
                                    const st = STATUS_CONFIG.ATTENDANCE[appStatus] || STATUS_CONFIG.ATTENDANCE.NOT_LOGGED;

                                    return (
                                        <TableRow key={deployment.workerId} hover>
                                            <TableCell>
                                                <Box display="flex" alignItems="center" gap={1.5}>
                                                    <Engineering color="action" />
                                                    <Box>
                                                        <Typography variant="body2" fontWeight={700}>{deployment.workerName}</Typography>
                                                        <Typography variant="caption" color="text.secondary">{deployment.roleOnProject}</Typography>
                                                    </Box>
                                                </Box>
                                            </TableCell>
                                            <TableCell>
                                                <TextField
                                                    type="time"
                                                    size="small"
                                                    disabled={isLocked || !canEdit}
                                                    value={attendance.timeIn || ''}
                                                    onChange={(e) => handleTimeChange(deployment.workerId, 'timeIn', e.target.value)}
                                                    InputLabelProps={{ shrink: true }}
                                                    sx={{ width: 120 }}
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <TextField
                                                    type="time"
                                                    size="small"
                                                    disabled={isLocked || !canEdit}
                                                    value={attendance.timeOut || ''}
                                                    onChange={(e) => handleTimeChange(deployment.workerId, 'timeOut', e.target.value)}
                                                    InputLabelProps={{ shrink: true }}
                                                    sx={{ width: 120 }}
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <Typography variant="body2">1.0</Typography>
                                            </TableCell>
                                            <TableCell>
                                                {attendance.isExisting ? (
                                                    <Box>
                                                        <Typography variant="body2">{attendance.regularHours} Reg / {attendance.otHours} OT</Typography>
                                                        <Typography variant="caption" color="primary.main">{attendance.dayType}</Typography>
                                                    </Box>
                                                ) : '-'}
                                            </TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={st.label}
                                                    size="small"
                                                    sx={{
                                                        bgcolor: st.bg,
                                                        color: st.color,
                                                        fontWeight: 700, fontSize: '0.7rem'
                                                    }}
                                                />
                                            </TableCell>
                                            <TableCell align="right">
                                                {!isLocked && canEdit && (
                                                    <Button
                                                        size="small"
                                                        variant={attendance.isDirty ? "contained" : "outlined"}
                                                        startIcon={<Save />}
                                                        onClick={() => handleSave(deployment.workerId)}
                                                        disabled={!attendance.timeIn || !attendance.timeOut}
                                                    >
                                                        Save
                                                    </Button>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                                {workers.length === 0 && !loading && (
                                    <TableRow>
                                        <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                                            <Typography color="text.secondary">No active deployments found for this project.</Typography>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    )}
                </TableContainer>
            </Card>
        </Box>
    );
}
