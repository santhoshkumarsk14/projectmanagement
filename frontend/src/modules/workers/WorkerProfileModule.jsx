import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Box, Typography, Card, Grid, Avatar, Chip, Tabs, Tab,
    Button, Divider, Table, TableBody, TableCell, TableHead, TableRow,
    IconButton, Paper, LinearProgress, List, ListItem, ListItemText,
    Dialog, DialogTitle, DialogContent, DialogActions, TextField, MenuItem
} from '@mui/material';
import {
    Edit, Phone, Email, LocationOn, CalendarMonth,
    AssignmentInd, Badge, Upload, Delete, CheckCircle,
    Warning, CloudUpload, Business
} from '@mui/icons-material';
import workerService from '../../services/workerService';
import workerDocumentService from '../../services/workerDocumentService';
import workerDeploymentService from '../../services/workerDeploymentService';
import { usePermissions } from '../../hooks/usePermissions';

export default function WorkerProfileModule({ config = {} }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const { hasPermission } = usePermissions();

    const [worker, setWorker] = useState(null);
    const [documents, setDocuments] = useState([]);
    const [deployments, setDeployments] = useState([]);
    const [tabValue, setTabValue] = useState(0);
    const [loading, setLoading] = useState(true);

    const canEdit = config.canEdit !== false && hasPermission('WORKER_WRITE');
    const viewPathPrefix = config.viewPathPrefix || '/dashboard/workers';

    useEffect(() => {
        loadData();
    }, [id]);

    const loadData = async () => {
        try {
            setLoading(true);
            const [wData, dDocs, dDeps] = await Promise.all([
                workerService.getWorkerById(id),
                workerDocumentService.getWorkerDocuments(id),
                workerDeploymentService.getWorkerDeployments(id)
            ]);
            setWorker(wData);
            setDocuments(dDocs);
            setDeployments(dDeps);
        } catch (err) {
            console.error('Failed to load profile:', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <Box p={4}><LinearProgress /></Box>;
    if (!worker) return <Typography>Worker not found</Typography>;

    return (
        <Box>
            <Card sx={{ p: 4, borderRadius: 'var(--radius-xl)', mb: 4, border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', boxShadow: 'none' }}>
                <Grid container spacing={3} alignItems="center">
                    <Grid item>
                        <Avatar sx={{ width: 80, height: 80, bgcolor: 'primary.main', fontWeight: 800 }}>
                            {worker.fullName.charAt(0)}
                        </Avatar>
                    </Grid>
                    <Grid item xs>
                        <Typography variant="h4" fontWeight={800}>{worker.fullName}</Typography>
                        <Box display="flex" gap={2} mt={1}>
                            <Typography variant="body2" color="text.secondary">{worker.icPassportNo}</Typography>
                            <Chip label={worker.status} size="small" color={worker.status === 'ACTIVE' ? 'success' : 'default'} />
                        </Box>
                    </Grid>
                    <Grid item>
                        {canEdit && (
                            <Button variant="outlined" startIcon={<Edit />} onClick={() => navigate(`${viewPathPrefix}/edit/${worker.id}`)}>
                                Edit Profile
                            </Button>
                        )}
                    </Grid>
                </Grid>
            </Card>

            <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
                <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)}>
                    <Tab label="Info" />
                    <Tab label={`Docs (${documents.length})`} />
                    <Tab label="History" />
                </Tabs>
            </Box>

            {tabValue === 0 && (
                <Grid container spacing={4}>
                    <Grid item xs={12} md={4}>
                        <Card variant="outlined" sx={{ p: 2 }}>
                            <Typography variant="h6" mb={2}>Contact</Typography>
                            <Typography variant="body2">{worker.phone}</Typography>
                            <Typography variant="body2">{worker.email}</Typography>
                        </Card>
                    </Grid>
                </Grid>
            )}
            {/* ... other tabs ... */}
        </Box>
    );
}
