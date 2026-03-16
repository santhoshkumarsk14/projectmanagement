import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Box, Typography, Card, Grid, Avatar, Chip, Tabs, Tab,
    Button, Divider, Table, TableBody, TableCell, TableHead, TableRow,
    IconButton, alpha, Paper, LinearProgress, List, ListItem, ListItemText,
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

export default function WorkerProfilePage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [worker, setWorker] = useState(null);
    const [documents, setDocuments] = useState([]);
    const [deployments, setDeployments] = useState([]);
    const [tabValue, setTabValue] = useState(0);
    const [loading, setLoading] = useState(true);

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
            {/* Header Profile Card */}
            <Card sx={{ p: 4, borderRadius: 'var(--radius-xl)', mb: 4, position: 'relative', overflow: 'hidden', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', boxShadow: 'none' }}>
                <Box sx={{ position: 'absolute', top: 0, right: 0, width: 200, height: '100%', bgcolor: 'var(--color-surface-hover)', borderRadius: '100% 0 0 100%', transform: 'translateX(50%)' }} />
                <Grid container spacing={3} alignItems="center" sx={{ position: 'relative' }}>
                    <Grid item>
                        <Avatar sx={{ width: 100, height: 100, bgcolor: 'primary.main', fontSize: '2rem', fontWeight: 800 }}>
                            {worker.fullName.charAt(0)}
                        </Avatar>
                    </Grid>
                    <Grid item xs>
                        <Typography variant="h4" fontFamily="var(--font-display)" fontWeight={800} color="var(--color-text-primary)">{worker.fullName}</Typography>
                        <Box display="flex" gap={2} mt={1} flexWrap="wrap">
                            <Box display="flex" alignItems="center" gap={0.5}>
                                <Badge sx={{ fontSize: 16, color: 'text.secondary' }} />
                                <Typography variant="body2" color="text.secondary">{worker.icPassportNo}</Typography>
                            </Box>
                            <Box display="flex" alignItems="center" gap={0.5}>
                                <AssignmentInd sx={{ fontSize: 16, color: 'text.secondary' }} />
                                <Typography variant="body2" color="text.secondary">{worker.categoryName || 'General Worker'}</Typography>
                            </Box>
                            <Chip label={worker.status} size="small" color={worker.status === 'ACTIVE' ? 'success' : 'default'} sx={{ fontWeight: 700 }} />
                        </Box>
                    </Grid>
                    <Grid item>
                        <Button
                            variant="outlined"
                            startIcon={<Edit />}
                            onClick={() => navigate(`/dashboard/workers/edit/${worker.id}`)}
                            sx={{ borderRadius: '10px' }}
                        >
                            Edit Profile
                        </Button>
                    </Grid>
                </Grid>
            </Card>

            <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
                <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} sx={{ '& .MuiTab-root': { textTransform: 'none', fontWeight: 600 } }}>
                    <Tab label="Detailed Info" />
                    <Tab label={`Documents (${documents.length})`} />
                    <Tab label="Deployment History" />
                    <Tab label="Payroll History" />
                </Tabs>
            </Box>

            {tabValue === 0 && (
                <Grid container spacing={4}>
                    <Grid item xs={12} md={4}>
                        <Card sx={{ p: 3, borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', boxShadow: 'none' }}>
                            <Typography variant="h6" fontWeight={700} mb={2}>Contact Details</Typography>
                            <List>
                                <ListItem disableGutters>
                                    <Avatar sx={{ bgcolor: 'grey.100', mr: 2 }}><Phone color="primary" /></Avatar>
                                    <ListItemText primary="Phone" secondary={worker.phone} />
                                </ListItem>
                                <ListItem disableGutters>
                                    <Avatar sx={{ bgcolor: 'grey.100', mr: 2 }}><Email color="primary" /></Avatar>
                                    <ListItemText primary="Email" secondary={worker.email} />
                                </ListItem>
                                <ListItem disableGutters>
                                    <Avatar sx={{ bgcolor: 'grey.100', mr: 2 }}><LocationOn color="primary" /></Avatar>
                                    <ListItemText primary="Address" secondary={worker.address} />
                                </ListItem>
                            </List>
                        </Card>
                    </Grid>
                    <Grid item xs={12} md={8}>
                        <Card sx={{ p: 3, borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', boxShadow: 'none' }}>
                            <Typography variant="h6" fontWeight={700} mb={3}>Employment Info</Typography>
                            <Grid container spacing={3}>
                                {[
                                    { label: 'Employment Type', value: worker.employmentType },
                                    { label: 'Join Date', value: worker.joinDate },
                                    { label: 'Skill Level', value: worker.skillLevel },
                                    { label: 'Nationality', value: worker.nationality },
                                    { label: 'Gender', value: worker.gender },
                                    { label: 'Pay Rate', value: `$${worker.basicPayRate}/hr` },
                                ].map(item => (
                                    <Grid item xs={12} sm={6} key={item.label}>
                                        <Typography variant="caption" color="text.secondary" display="block">{item.label}</Typography>
                                        <Typography variant="body1" fontWeight={600}>{item.value || '-'}</Typography>
                                    </Grid>
                                ))}
                            </Grid>
                            <Divider sx={{ my: 3 }} />
                            <Typography variant="h6" fontWeight={700} mb={2}>Emergency Contact</Typography>
                            <Grid container spacing={3}>
                                <Grid item xs={12} sm={6}>
                                    <Typography variant="caption" color="text.secondary" display="block">Contact Person</Typography>
                                    <Typography variant="body1" fontWeight={600}>{worker.emergencyContactName || '-'}</Typography>
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <Typography variant="caption" color="text.secondary" display="block">Contact Number</Typography>
                                    <Typography variant="body1" fontWeight={600}>{worker.emergencyContactPhone || '-'}</Typography>
                                </Grid>
                            </Grid>
                        </Card>
                    </Grid>
                </Grid>
            )}

            {tabValue === 1 && (
                <DocumentTab workerId={id} documents={documents} reload={loadData} />
            )}

            {tabValue === 2 && (
                <DeploymentTab workerId={id} deployments={deployments} reload={loadData} />
            )}

            {tabValue === 3 && (
                <Card sx={{ p: 8, textAlign: 'center', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', boxShadow: 'none' }}>
                    <CalendarMonth sx={{ fontSize: 60, color: 'var(--color-text-muted)', mb: 2 }} />
                    <Typography color="var(--color-text-secondary)">Payroll module integration pending.</Typography>
                </Card>
            )}
        </Box>
    );
}

function DocumentTab({ workerId, documents, reload }) {
    const [open, setOpen] = useState(false);
    const [formData, setFormData] = useState({ docType: 'IC', docNo: '', expiryDate: '', status: 'VALID' });

    const handleUpload = async () => {
        try {
            await workerDocumentService.uploadDocument({ ...formData, workerId });
            setOpen(false);
            reload();
        } catch (err) { alert('Upload failed'); }
    };

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" mb={3}>
                <Typography variant="h6" fontWeight={700}>Compliance Documents</Typography>
                <Button variant="contained" startIcon={<CloudUpload />} onClick={() => setOpen(true)}>Upload Document</Button>
            </Box>
            <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', backgroundColor: 'var(--color-surface)', boxShadow: 'none' }}>
                <Table>
                    <TableHead sx={{ bgcolor: 'var(--color-surface-hover)' }}>
                        <TableRow>
                            <TableCell>Doc Type</TableCell>
                            <TableCell>Document No.</TableCell>
                            <TableCell>Expiry Date</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell align="right">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {documents.map(doc => {
                            const isExpired = new Date(doc.expiryDate) < new Date();
                            return (
                                <TableRow key={doc.id}>
                                    <TableCell fontWeight={600}>{doc.docType}</TableCell>
                                    <TableCell>{doc.docNo}</TableCell>
                                    <TableCell>{doc.expiryDate || 'N/A'}</TableCell>
                                    <TableCell>
                                        <Chip
                                            label={isExpired ? 'EXPIRED' : doc.status}
                                            size="small"
                                            color={isExpired ? 'error' : 'success'}
                                            icon={isExpired ? <Warning /> : <CheckCircle />}
                                            sx={{ fontWeight: 700 }}
                                        />
                                    </TableCell>
                                    <TableCell align="right">
                                        <IconButton size="small" color="error" onClick={() => workerDocumentService.deleteDocument(doc.id).then(reload)}><Delete /></IconButton>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </TableContainer>

            <Dialog open={open} onClose={() => setOpen(false)}>
                <DialogTitle>Upload Compliance Document</DialogTitle>
                <DialogContent sx={{ minWidth: 400, pt: 2 }}>
                    <Grid container spacing={2} sx={{ mt: 1 }}>
                        <Grid item xs={12}>
                            <TextField select fullWidth label="Document Type" value={formData.docType} onChange={(e) => setFormData({ ...formData, docType: e.target.value })}>
                                <MenuItem value="IC">IC / National ID</MenuItem>
                                <MenuItem value="PASSPORT">Passport</MenuItem>
                                <MenuItem value="WORK_PERMIT">Work Permit</MenuItem>
                                <MenuItem value="VISA">Visa</MenuItem>
                                <MenuItem value="CERTIFICATION">Skill Certification</MenuItem>
                                <MenuItem value="MEDICAL">Medical Check</MenuItem>
                            </TextField>
                        </Grid>
                        <Grid item xs={12}>
                            <TextField fullWidth label="Document Number" value={formData.docNo} onChange={(e) => setFormData({ ...formData, docNo: e.target.value })} />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField fullWidth type="date" label="Expiry Date" InputLabelProps={{ shrink: true }} value={formData.expiryDate} onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })} />
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions sx={{ p: 3 }}>
                    <Button onClick={() => setOpen(false)}>Cancel</Button>
                    <Button variant="contained" onClick={handleUpload}>Confirm Upload</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

function DeploymentTab({ workerId, deployments, reload }) {
    const [open, setOpen] = useState(false);
    const [projects, setProjects] = useState([]);
    const [formData, setFormData] = useState({ projectId: '', roleOnProject: '', startDate: '', status: 'ACTIVE' });

    useEffect(() => {
        // Mocking project fetch or use service
        import('../../services/projectService').then(s => s.default.getAllProjects()).then(data => setProjects(data.content || []));
    }, []);

    const handleDeploy = async () => {
        try {
            await workerDeploymentService.deployWorker({ ...formData, workerId });
            setOpen(false);
            reload();
        } catch (err) { alert('Deployment failed'); }
    };

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" mb={3}>
                <Typography variant="h6" fontWeight={700}>Project Assignments</Typography>
                <Button variant="contained" startIcon={<Business />} color="secondary" onClick={() => setOpen(true)}>New Deployment</Button>
            </Box>
            <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', backgroundColor: 'var(--color-surface)', boxShadow: 'none' }}>
                <Table>
                    <TableHead sx={{ bgcolor: 'var(--color-surface-hover)' }}>
                        <TableRow>
                            <TableCell>Project Name</TableCell>
                            <TableCell>Role</TableCell>
                            <TableCell>Date Range</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell align="right">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {deployments.map(dep => (
                            <TableRow key={dep.id}>
                                <TableCell fontWeight={600}>{dep.projectName}</TableCell>
                                <TableCell>{dep.roleOnProject}</TableCell>
                                <TableCell>{dep.startDate} — {dep.endDate || 'Present'}</TableCell>
                                <TableCell><Chip label={dep.status} size="small" color={dep.status === 'ACTIVE' ? 'primary' : 'default'} /></TableCell>
                                <TableCell align="right">
                                    <IconButton size="small"><Edit /></IconButton>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Dialog open={open} onClose={() => setOpen(false)}>
                <DialogTitle>Deploy Worker to Site</DialogTitle>
                <DialogContent sx={{ minWidth: 400, pt: 2 }}>
                    <Grid container spacing={2} sx={{ mt: 1 }}>
                        <Grid item xs={12}>
                            <TextField select fullWidth label="Select Project" value={formData.projectId} onChange={(e) => setFormData({ ...formData, projectId: e.target.value })}>
                                {projects.map(p => <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>)}
                            </TextField>
                        </Grid>
                        <Grid item xs={12}>
                            <TextField fullWidth label="Role at Site" value={formData.roleOnProject} onChange={(e) => setFormData({ ...formData, roleOnProject: e.target.value })} />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField fullWidth type="date" label="Start Date" InputLabelProps={{ shrink: true }} value={formData.startDate} onChange={(e) => setFormData({ ...formData, startDate: e.target.value })} />
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions sx={{ p: 3 }}>
                    <Button onClick={() => setOpen(false)}>Cancel</Button>
                    <Button variant="contained" color="secondary" onClick={handleDeploy}>Execute Deployment</Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
