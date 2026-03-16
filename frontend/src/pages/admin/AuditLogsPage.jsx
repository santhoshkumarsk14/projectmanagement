import { useState, useEffect, useCallback } from 'react';
import {
    Box, Typography, Card, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, Chip, TextField,
    InputAdornment, Button, MenuItem, Select, FormControl,
    InputLabel, TablePagination, CircularProgress, Stack
} from '@mui/material';
import {
    Search, FilterList, Download, Security,
    Person, Settings, Login, Warning, Info, Error
} from '@mui/icons-material';
import auditLogService from '../../services/auditLogService';

const SEVERITY_CONFIG = {
    INFO: { bg: '#EFF6FF', color: '#3B82F6', icon: Info },
    WARNING: { bg: '#FFFBEB', color: '#D97706', icon: Warning },
    ERROR: { bg: '#FEF2F2', color: '#EF4444', icon: Error },
    CRITICAL: { bg: '#FEF2F2', color: '#DC2626', icon: Error },
};

const TYPE_ICONS = {
    AUTH: Login,
    SECURITY: Security,
    CONFIG: Settings,
    USER: Person,
};

export default function AuditLogsPage() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [severityFilter, setSeverityFilter] = useState('');
    const [page, setPage] = useState(0);
    const [perPage, setPerPage] = useState(20);
    const [totalLogs, setTotalLogs] = useState(0);

    const loadLogs = useCallback(async () => {
        try {
            setLoading(true);
            const data = await auditLogService.getTenantAuditLogs(page, perPage);
            if (Array.isArray(data)) {
                setLogs(data);
                setTotalLogs(data.length);
            } else if (data?.content) {
                setLogs(data.content);
                setTotalLogs(data.totalElements || 0);
            } else {
                setLogs([]);
                setTotalLogs(0);
            }
        } catch (error) {
            console.error('Failed to load audit logs:', error);
            setLogs([]);
        } finally {
            setLoading(false);
        }
    }, [page, perPage]);

    useEffect(() => { loadLogs(); }, [loadLogs]);

    const handleExport = async () => {
        try {
            const blob = await auditLogService.exportAuditLogs('csv');
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `audit-logs-${new Date().toISOString().slice(0, 10)}.csv`;
            a.click();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Export failed:', error);
        }
    };

    const filteredLogs = logs.filter(log => {
        const matchSearch = !search ||
            (log.actionType || '').toLowerCase().includes(search.toLowerCase()) ||
            (log.performedBy || '').toLowerCase().includes(search.toLowerCase()) ||
            (log.newValue || '').toLowerCase().includes(search.toLowerCase());
        const matchSeverity = !severityFilter || log.severity === severityFilter;
        return matchSearch && matchSeverity;
    });

    return (
        <Box>
            {/* Header */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box>
                    <Typography variant="h4" fontFamily="var(--font-display)" fontWeight={700} color="var(--color-text-primary)">Audit Logs</Typography>
                    <Typography variant="body2" color="var(--color-text-secondary)">System-wide activity and security events</Typography>
                </Box>
                <Stack direction="row" spacing={1}>
                    <Button variant="outlined" size="small" startIcon={<Download sx={{ fontSize: 16 }} />} onClick={handleExport} sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '8px' }}>Export</Button>
                </Stack>
            </Box>

            {/* Filters */}
            <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                <TextField
                    size="small"
                    placeholder="Search logs..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 18 }} /></InputAdornment> }}
                    sx={{ width: 320 }}
                />
                <FormControl size="small" sx={{ minWidth: 150 }}>
                    <InputLabel>Severity</InputLabel>
                    <Select value={severityFilter} label="Severity" onChange={e => setSeverityFilter(e.target.value)}>
                        <MenuItem value="">All</MenuItem>
                        <MenuItem value="INFO">Info</MenuItem>
                        <MenuItem value="WARNING">Warning</MenuItem>
                        <MenuItem value="ERROR">Error</MenuItem>
                        <MenuItem value="CRITICAL">Critical</MenuItem>
                    </Select>
                </FormControl>
            </Box>

            {/* Table */}
            <Card sx={{ border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', boxShadow: 'none' }}>
                {loading ? (
                    <Box sx={{ p: 6, display: 'flex', justifyContent: 'center' }}><CircularProgress /></Box>
                ) : (
                    <>
                        <TableContainer>
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Action</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Performed By</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Details</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Timestamp</TableCell>
                                        <TableCell sx={{ fontWeight: 700, fontSize: '0.7rem' }}>Severity</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {filteredLogs.length > 0 ? filteredLogs.map((log, i) => {
                                        const severity = SEVERITY_CONFIG[log.severity] || SEVERITY_CONFIG.INFO;
                                        const TypeIcon = TYPE_ICONS[log.type] || Info;
                                        return (
                                            <TableRow key={log.id || i} hover>
                                                <TableCell>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                        <TypeIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                                                        <Typography variant="body2" fontWeight={600}>{log.actionType || log.action || 'Unknown'}</Typography>
                                                    </Box>
                                                </TableCell>
                                                <TableCell><Typography variant="caption">{log.performedBy || log.actor || '—'}</Typography></TableCell>
                                                <TableCell>
                                                    <Typography variant="caption" sx={{ maxWidth: 300, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                        {log.newValue || log.details || '—'}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell><Typography variant="caption">{log.timestamp ? new Date(log.timestamp).toLocaleString() : '—'}</Typography></TableCell>
                                                <TableCell>
                                                    <Chip
                                                        label={log.severity || 'INFO'}
                                                        size="small"
                                                        sx={{ fontWeight: 700, fontSize: '0.55rem', height: 20, bgcolor: severity.bg, color: severity.color }}
                                                    />
                                                </TableCell>
                                            </TableRow>
                                        );
                                    }) : (
                                        <TableRow>
                                            <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                                                <Typography variant="body2" color="text.secondary">No audit logs found</Typography>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                        <TablePagination
                            component="div"
                            count={totalLogs}
                            page={page}
                            onPageChange={(_, p) => setPage(p)}
                            rowsPerPage={perPage}
                            onRowsPerPageChange={e => { setPerPage(parseInt(e.target.value)); setPage(0); }}
                            rowsPerPageOptions={[10, 20, 50]}
                        />
                    </>
                )}
            </Card>
        </Box>
    );
}
