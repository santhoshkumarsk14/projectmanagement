import { useState, useEffect } from 'react';
import {
    Box, Typography, Card, TextField, MenuItem,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip
} from '@mui/material';
import { Engineering } from '@mui/icons-material';
import projectService from '../../../services/projectService';
import workerDeploymentService from '../../../services/workerDeploymentService';
import attendanceService from '../../../services/attendanceService';
import { STATUS_CONFIG } from '../../../config/constants';
import { TableSkeleton } from '../../../components/ui/Skeleton';

/**
 * ManagerAttendancePage - Project-level attendance view for PROJECT_MANAGER
 * Features: Read-only view of assigned projects
 */
export default function ManagerAttendancePage() {
    const [projects, setProjects] = useState([]);
    const [selectedProject, setSelectedProject] = useState('');
    const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
    const [workers, setWorkers] = useState([]);
    const [attendanceMap, setAttendanceMap] = useState({});
    const [loading, setLoading] = useState(false);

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
                map[att.workerId] = { ...att, isExisting: true };
            });
            setAttendanceMap(map);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
                <Box>
                    <Typography variant="h4" fontFamily="var(--font-display)" fontWeight={700}>Project Attendance</Typography>
                    <Typography variant="body2" color="text.secondary">Review worker presence for your projects (read-only)</Typography>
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

            <Card sx={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--color-border)', boxShadow: 'none' }}>
                <TableContainer>
                    {loading ? (
                        <TableSkeleton rows={10} columns={6} />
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
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {workers.map((deployment) => {
                                    const attendance = attendanceMap[deployment.workerId] || {};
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
                                                <Typography variant="body2">{attendance.timeIn || '-'}</Typography>
                                            </TableCell>
                                            <TableCell>
                                                <Typography variant="body2">{attendance.timeOut || '-'}</Typography>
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
                                                    sx={{ bgcolor: st.bg, color: st.color, fontWeight: 700, fontSize: '0.7rem' }}
                                                />
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                                {workers.length === 0 && !loading && (
                                    <TableRow>
                                        <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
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
