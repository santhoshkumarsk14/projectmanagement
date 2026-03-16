import { useState, useEffect } from 'react';
import {
    Typography, Box, Card, CardContent, Grid, TextField, Button,
    Tabs, Tab, List, ListItem, ListItemText, ListItemIcon,
    Chip, Avatar, Divider, CircularProgress, Dialog,
    DialogTitle, DialogContent, DialogActions, Select,
    MenuItem, FormControl, InputLabel, Switch,
    FormControlLabel, Snackbar, Alert, Stack, Paper
} from '@mui/material';
import {
    Business, AttachMoney, Language, Notifications,
    Security, People, Description, CheckCircle,
    Edit, Email, Sms, SettingsOutlined, Tune,
    Shield, VpnKey, Public, NotificationsActive,
    ElectricBolt, AdminPanelSettings, Badge
} from '@mui/icons-material';
import reportService from '../../services/reportService';
import settingsService from '../../services/settingsService';
import RolesPermissionsList from './RolesPermissionsList';

const SidebarTab = ({ icon: Icon, label, selected, onClick }) => (
    <Button
        fullWidth
        onClick={onClick}
        sx={{
            justifyContent: 'flex-start',
            px: 2, py: 1.5,
            borderRadius: 'var(--radius-md)',
            color: selected ? 'primary.main' : 'text.secondary',
            bgcolor: selected ? 'var(--color-primary-faded)' : 'transparent',
            '&:hover': { bgcolor: selected ? 'var(--color-primary-faded)' : 'alpha.black1' },
            textTransform: 'none',
            gap: 1.5
        }}
    >
        <Icon sx={{ fontSize: 18 }} />
        <Typography variant="body2" fontWeight={selected ? 800 : 700}>{label}</Typography>
    </Button>
);

export default function SettingsPage() {
    const [tabValue, setTabValue] = useState(0);
    const [users, setUsers] = useState([]);
    const [availableRoles, setAvailableRoles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [orgSettings, setOrgSettings] = useState({
        organizationName: 'BuildPro Constructions Ltd', businessRegistrationNo: 'TX-942-01',
        country: 'SINGAPORE', currency: 'SGD', address: '', contactEmail: '', contactPhone: ''
    });
    const [taxSettings, setTaxSettings] = useState({ taxType: 'GST', taxRate: 9, taxRegistrationNumber: '' });
    const [notificationSettings, setNotificationSettings] = useState({ emailEnabled: true, pushEnabled: true, smsEnabled: false });
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
    const [inviteDialog, setInviteDialog] = useState({ open: false, email: '', roleIds: [] });

    useEffect(() => {
        loadData();
    }, [tabValue]);

    const loadData = async () => {
        setLoading(true);
        try {
            const [org, tax, notify] = await Promise.all([
                settingsService.getOrganizationSettings(),
                settingsService.getTaxSettings(),
                settingsService.getNotificationSettings()
            ]);
            if (org) setOrgSettings(org);
            if (tax) setTaxSettings(tax);
            if (notify) setNotificationSettings(notify);

            if (tabValue === 2) {
                const u = await reportService.getAllUsers();
                setUsers(u || []);
            }
        } catch (error) {
            console.error("Settings load failed", error);
        } finally {
            setLoading(false);
        }
    };

    const saveSettings = async (type) => {
        setLoading(true);
        try {
            if (type === 'ORG') await settingsService.updateOrganizationSettings(orgSettings);
            if (type === 'TAX') await settingsService.updateTaxSettings(taxSettings);
            if (type === 'NOTIFY') await settingsService.updateNotificationSettings(notificationSettings);
            setSnackbar({ open: true, message: 'Settings synchronization complete', severity: 'success' });
        } catch (e) {
            setSnackbar({ open: true, message: 'Synchronization failed', severity: 'error' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box sx={{
            height: 'calc(100vh - 64px)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
        }}>
            {/* ── Control Ribbon ── */}
            <Box sx={{
                p: 2, px: 3,
                display: 'flex',
                bgcolor: 'var(--color-surface)',
                borderBottom: '1px solid var(--color-border)',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ p: 1, bgcolor: 'var(--color-bg)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }}>
                        <Tune sx={{ color: 'primary.main', fontSize: 20 }} />
                    </Box>
                    <Box>
                        <Typography variant="overline" sx={{ fontWeight: 900, lineHeight: 1, display: 'block' }}>SYSTEM CONFIGURATION</Typography>
                        <Typography variant="h6" fontWeight={900} sx={{ lineHeight: 1 }}>Organization Parameters</Typography>
                    </Box>
                </Box>
                <Stack direction="row" spacing={1.5}>
                    <Button variant="outlined" sx={{ fontWeight: 800 }}>Reset to Defaults</Button>
                    <Button variant="contained" sx={{ fontWeight: 800 }} onClick={() => saveSettings(
                        tabValue === 0 ? 'ORG' : tabValue === 1 ? 'TAX' : 'NOTIFY'
                    )}>Commit Changes</Button>
                </Stack>
            </Box>

            <Box sx={{ flex: 1, display: 'flex', overflow: 'hidden', bgcolor: 'var(--color-bg)' }}>
                {/* ── Sidebar Navigation ── */}
                <Box sx={{ width: 260, p: 2, borderRight: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <SidebarTab icon={Business} label="Organization Profile" selected={tabValue === 0} onClick={() => setTabValue(0)} />
                    <SidebarTab icon={AttachMoney} label="Tax & Commercials" selected={tabValue === 1} onClick={() => setTabValue(1)} />
                    <SidebarTab icon={People} label="Identity Management" selected={tabValue === 2} onClick={() => setTabValue(2)} />
                    <SidebarTab icon={Security} label="Security Protocols" selected={tabValue === 3} onClick={() => setTabValue(3)} />
                    <SidebarTab icon={Notifications} label="Alert Pipelines" selected={tabValue === 4} onClick={() => setTabValue(4)} />

                    <Box sx={{ mt: 'auto', p: 2, bgcolor: 'var(--color-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                        <Typography variant="caption" fontWeight={900} color="primary.main" display="block" mb={1}>SUBSCRIPTION</Typography>
                        <Typography variant="body2" fontWeight={800}>ENTERPRISE PLAN</Typography>
                        <Typography variant="caption" color="text.secondary">Next billing: Mar 15, 2026</Typography>
                    </Box>
                </Box>

                {/* ── Main Content Area ── */}
                <Box sx={{ flex: 1, p: 4, overflowY: 'auto', bgcolor: 'var(--color-surface)' }}>
                    <Grid container spacing={4} sx={{ maxWidth: 800 }}>
                        {tabValue === 0 && (
                            <Grid item xs={12}>
                                <Typography variant="h5" fontWeight={900} mb={3}>Organization Profile</Typography>
                                <Stack spacing={3}>
                                    <TextField fullWidth label="Legal Entity Name" value={orgSettings.organizationName} onChange={(e) => setOrgSettings({ ...orgSettings, organizationName: e.target.value })} />
                                    <Grid container spacing={2}>
                                        <Grid item xs={6}><TextField fullWidth label="Business ID" value={orgSettings.businessRegistrationNo} /></Grid>
                                        <Grid item xs={6}><TextField fullWidth label="Tax ID" value={orgSettings.taxId || 'N/A'} /></Grid>
                                    </Grid>
                                    <TextField fullWidth multiline rows={3} label="Headquarters Address" value={orgSettings.address} />
                                    <Grid container spacing={2}>
                                        <Grid item xs={6}><TextField fullWidth label="Region" value={orgSettings.country} /></Grid>
                                        <Grid item xs={6}><TextField fullWidth label="Base Currency" value={orgSettings.currency} /></Grid>
                                    </Grid>
                                </Stack>
                            </Grid>
                        )}

                        {tabValue === 1 && (
                            <Grid item xs={12}>
                                <Typography variant="h5" fontWeight={900} mb={3}>Commercial Parameters</Typography>
                                <Stack spacing={3}>
                                    <Grid container spacing={2}>
                                        <Grid item xs={6}>
                                            <FormControl fullWidth>
                                                <InputLabel>Jurisdiction Tax</InputLabel>
                                                <Select value={taxSettings.taxType} label="Jurisdiction Tax">
                                                    <MenuItem value="GST">GST Singapore</MenuItem>
                                                    <MenuItem value="SST">SST Malaysia</MenuItem>
                                                </Select>
                                            </FormControl>
                                        </Grid>
                                        <Grid item xs={6}><TextField fullWidth type="number" label="Tax Rate (%)" value={taxSettings.taxRate} /></Grid>
                                    </Grid>
                                    <Divider />
                                    <Box>
                                        <Typography variant="subtitle2" fontWeight={800} mb={2}>Inter-op Connectivity</Typography>
                                        <Paper variant="outlined" sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                <Avatar sx={{ bgcolor: 'success.main' }}><CheckCircle /></Avatar>
                                                <Box>
                                                    <Typography variant="body2" fontWeight={800}>InvoiceNow Bridge</Typography>
                                                    <Typography variant="caption" color="text.secondary">Peppol Network Active</Typography>
                                                </Box>
                                            </Box>
                                            <Button size="small" variant="outlined">Sync Status</Button>
                                        </Paper>
                                    </Box>
                                </Stack>
                            </Grid>
                        )}

                        {tabValue === 2 && (
                            <Grid item xs={12}>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                                    <Typography variant="h5" fontWeight={900}>Identity Directory</Typography>
                                    <Button variant="contained" startIcon={<People />} sx={{ fontWeight: 800 }}>Invite Node</Button>
                                </Box>
                                <Stack spacing={1}>
                                    {users.map((u, i) => (
                                        <Paper key={i} variant="outlined" sx={{ p: 1.5, display: 'flex', alignItems: 'center', gap: 2 }}>
                                            <Avatar sx={{ width: 32, height: 32, fontSize: '0.8rem', fontWeight: 900 }}>{u.username?.[0]}</Avatar>
                                            <Box sx={{ flex: 1 }}>
                                                <Typography variant="body2" fontWeight={800}>{u.username}</Typography>
                                                <Typography variant="caption" color="text.secondary">{u.role?.replace('ROLE_', '')}</Typography>
                                            </Box>
                                            <Chip label={u.enabled ? 'ACTIVE' : 'LOCKED'} size="small" color={u.enabled ? 'success' : 'default'} sx={{ height: 18, fontSize: '0.6rem', fontWeight: 900 }} />
                                            <IconButton size="small"><MoreVert /></IconButton>
                                        </Paper>
                                    ))}
                                </Stack>
                            </Grid>
                        )}

                        {tabValue === 3 && (
                            <Grid item xs={12}>
                                <Typography variant="h5" fontWeight={900} mb={3}>Security Protocols</Typography>
                                <RolesPermissionsList setSnackbar={setSnackbar} />
                            </Grid>
                        )}

                        {tabValue === 4 && (
                            <Grid item xs={12}>
                                <Typography variant="h5" fontWeight={900} mb={3}>Alert Pipelines</Typography>
                                <Stack spacing={3}>
                                    <Box>
                                        <Typography variant="subtitle2" fontWeight={800} mb={1}>Core Channels</Typography>
                                        <FormControlLabel control={<Switch checked={notificationSettings.emailEnabled} />} label={<Typography variant="body2" fontWeight={700}>SMTP Relay (Email)</Typography>} />
                                        <FormControlLabel control={<Switch checked={notificationSettings.pushEnabled} />} label={<Typography variant="body2" fontWeight={700}>Browser Webhook (Push)</Typography>} />
                                        <FormControlLabel control={<Switch checked={notificationSettings.smsEnabled} />} label={<Typography variant="body2" fontWeight={700}>Telco Gateway (SMS)</Typography>} />
                                    </Box>
                                    <Divider />
                                    <Box>
                                        <Typography variant="subtitle2" fontWeight={800} mb={1}>Trigger Logic</Typography>
                                        {[
                                            { label: 'Security Breaches', checked: true },
                                            { label: 'Deployment Success', checked: true },
                                            { label: 'Budget Thresholds', checked: false },
                                            { label: 'System Saturation', checked: true },
                                        ].map((item, i) => (
                                            <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', py: 1 }}>
                                                <Typography variant="body2" fontWeight={700}>{item.label}</Typography>
                                                <Switch checked={item.checked} size="small" />
                                            </Box>
                                        ))}
                                    </Box>
                                </Stack>
                            </Grid>
                        )}
                    </Grid>
                </Box>
            </Box>

            <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
                <Alert severity={snackbar.severity} variant="filled">{snackbar.message}</Alert>
            </Snackbar>
        </Box>
    );
}
