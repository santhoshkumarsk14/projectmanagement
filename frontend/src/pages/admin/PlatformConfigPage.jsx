import { useState } from 'react';
import {
    Box, Typography, Grid, Card, CardContent, Divider,
    Button, Chip, Stack, TextField, MenuItem, Switch,
    FormControlLabel, Paper, List, ListItem, ListItemText,
    ListItemIcon, IconButton, Tooltip, Avatar, LinearProgress
} from '@mui/material';
import {
    SettingsOutlined, Public, Language, MonetizationOn,
    Email, Security, Api, History, Code, Save,
    Lock, Construction, NotificationsActive, Build,
    Terminal, Hub, Speed, SecurityUpdateGood, Shield,
    DeveloperBoard, Storage, CloudQueue, Backup
} from '@mui/icons-material';
import { motion } from 'framer-motion';

const SideNavItem = ({ icon: Icon, label, active, onClick }) => (
    <ListItem disablePadding sx={{ mb: 0.5 }}>
        <Button
            fullWidth
            onClick={onClick}
            startIcon={<Icon sx={{ fontSize: '18px !important' }} />}
            sx={{
                justifyContent: 'flex-start',
                py: 1, px: 2,
                borderRadius: 'var(--radius-sm)',
                bgcolor: active ? 'var(--color-primary-faded)' : 'transparent',
                color: active ? 'var(--color-primary)' : 'var(--color-text-muted)',
                fontWeight: active ? 800 : 600,
                textTransform: 'none',
                '&:hover': { bgcolor: active ? 'var(--color-primary-faded)' : 'rgba(0,0,0,0.02)' }
            }}
        >
            {label}
        </Button>
    </ListItem>
);

const ConfigBlock = ({ title, children }) => (
    <Box sx={{ mb: 4 }}>
        <Typography variant="caption" fontWeight={900} color="text.secondary" sx={{ display: 'block', mb: 2, letterSpacing: '0.1em' }}>{title.toUpperCase()}</Typography>
        <Grid container spacing={2}>
            {children}
        </Grid>
    </Box>
);

const SettingItem = ({ label, description, control }) => (
    <Grid item xs={12} md={6}>
        <Paper variant="outlined" sx={{ p: 2, bgcolor: 'transparent', borderColor: 'var(--color-border)' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                <Box>
                    <Typography variant="body2" fontWeight={800}>{label}</Typography>
                    <Typography variant="caption" color="text.secondary">{description}</Typography>
                </Box>
                {control}
            </Box>
        </Paper>
    </Grid>
);

export default function PlatformConfigPage() {
    const [activeTab, setActiveTab] = useState('Global');
    const [maintenance, setMaintenance] = useState(false);

    return (
        <Box sx={{
            height: 'calc(100vh - 64px)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
        }}>
            {/* ── Governance Header ── */}
            <Box sx={{
                p: 2, px: 3,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                bgcolor: 'var(--color-surface)',
                borderBottom: '1px solid var(--color-border)'
            }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ p: 1, bgcolor: '#000', borderRadius: 'var(--radius-sm)' }}>
                        <Terminal sx={{ color: '#fff', fontSize: 20 }} />
                    </Box>
                    <Box>
                        <Typography variant="overline" sx={{ fontWeight: 900, lineHeight: 1, display: 'block', mb: 0.5 }}>SYSTEM GOVERNANCE</Typography>
                        <Typography variant="h6" fontWeight={900} sx={{ lineHeight: 1 }}>Platform Configuration</Typography>
                    </Box>
                </Box>
                <Stack direction="row" spacing={1.5}>
                    <Button variant="outlined" startIcon={<History />} sx={{ fontWeight: 800, textTransform: 'none' }}>Config Audit</Button>
                    <Button variant="contained" startIcon={<Save />} sx={{ fontWeight: 800, textTransform: 'none' }}>Push Updates</Button>
                </Stack>
            </Box>

            <Box sx={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
                {/* ── Navigation Sidebar ── */}
                <Box sx={{
                    width: 260,
                    borderRight: '1px solid var(--color-border)',
                    p: 2,
                    bgcolor: 'var(--color-bg)'
                }}>
                    <List>
                        <SideNavItem icon={Public} label="Global & Region" active={activeTab === 'Global'} onClick={() => setActiveTab('Global')} />
                        <SideNavItem icon={Shield} label="Security Core" active={activeTab === 'Security'} onClick={() => setActiveTab('Security')} />
                        <SideNavItem icon={Email} label="Mail Infrastructure" active={activeTab === 'Mail'} onClick={() => setActiveTab('Mail')} />
                        <SideNavItem icon={Api} label="API & Webhooks" active={activeTab === 'API'} onClick={() => setActiveTab('API')} />
                        <SideNavItem icon={Storage} label="Data Management" active={activeTab === 'Data'} onClick={() => setActiveTab('Data')} />
                        <SideNavItem icon={DeveloperBoard} label="Feature Flags" active={activeTab === 'Flags'} onClick={() => setActiveTab('Flags')} />
                    </List>

                    <Divider sx={{ my: 4 }} />

                    <Box sx={{ px: 2 }}>
                        <Typography variant="caption" fontWeight={900} color="text.secondary" sx={{ display: 'block', mb: 2 }}>NODE INFO</Typography>
                        <Stack spacing={1}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant="caption" fontWeight={700}>Branch</Typography>
                                <Chip label="production" size="small" sx={{ height: 16, fontSize: '0.6rem', fontWeight: 900, bgcolor: 'success.main', color: 'white' }} />
                            </Box>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant="caption" fontWeight={700}>Version</Typography>
                                <Typography variant="caption" fontWeight={900}>1.4.0-STABLE</Typography>
                            </Box>
                        </Stack>
                    </Box>
                </Box>

                {/* ── Center: Editor Interface ── */}
                <Box sx={{ flex: 1, p: 4, overflowY: 'auto', bgcolor: 'var(--color-surface)' }}>
                    {activeTab === 'Global' && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                            <ConfigBlock title="Regional & Localization">
                                <Grid item xs={12} md={6}>
                                    <TextField select fullWidth label="Default Platform Currency" defaultValue="USD" variant="filled">
                                        <MenuItem value="USD">USD ($) - United States</MenuItem>
                                        <MenuItem value="SGD">SGD (S$) - Singapore</MenuItem>
                                    </TextField>
                                </Grid>
                                <Grid item xs={12} md={6}>
                                    <TextField select fullWidth label="Timezone Shifting Engine" defaultValue="UTC" variant="filled">
                                        <MenuItem value="UTC">UTC (Universal Coordination)</MenuItem>
                                        <MenuItem value="HST">HST (Hybrid Sync Time)</MenuItem>
                                    </TextField>
                                </Grid>
                            </ConfigBlock>

                            <ConfigBlock title="White Labeling">
                                <SettingItem
                                    label="Custom Branding"
                                    description="Enable tenant-specific CSS overrides"
                                    control={<Switch defaultChecked />}
                                />
                                <SettingItem
                                    label="Favicon Injector"
                                    description="Auto-detect tenant logos for tabs"
                                    control={<Switch />}
                                />
                            </ConfigBlock>
                        </motion.div>
                    )}

                    {activeTab === 'Security' && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                            <ConfigBlock title="Access & Authentication">
                                <SettingItem
                                    label="Strict MFA"
                                    description="Enforce 2FA for all administrative accounts"
                                    control={<Switch defaultChecked />}
                                />
                                <SettingItem
                                    label="Session Rotation"
                                    description="Cycle JWT tokens every 4 hours"
                                    control={<Switch defaultChecked />}
                                />
                                <Grid item xs={12}>
                                    <TextField fullWidth label="Allowed Admin CIDR Ranges" defaultValue="192.168.1.0/24, 10.0.0.0/8" variant="filled" />
                                </Grid>
                            </ConfigBlock>
                        </motion.div>
                    )}

                    {/* Placeholder for other tabs - for brevity, but could be fully populated */}
                    {['Mail', 'API', 'Data', 'Flags'].includes(activeTab) && (
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', h: '300px', opacity: 0.5 }}>
                            <Build sx={{ fontSize: 48, mb: 2 }} />
                            <Typography variant="body2" fontWeight={800}>Config block '{activeTab}' is operational</Typography>
                        </Box>
                    )}
                </Box>

                {/* ── Right: System Lock Pane ── */}
                <Box sx={{
                    width: 320,
                    borderLeft: '1px solid var(--color-border)',
                    bgcolor: 'var(--color-bg)',
                    display: 'flex',
                    flexDirection: 'column'
                }}>
                    <Box sx={{ p: 3, borderBottom: '1px solid var(--color-border)', bgcolor: maintenance ? 'error.main' : 'transparent', color: maintenance ? 'white' : 'inherit' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                            <Lock sx={{ fontSize: 18 }} />
                            <Typography variant="subtitle2" fontWeight={900}>MAINTENANCE LOCK</Typography>
                        </Box>
                        <Typography variant="caption" sx={{ display: 'block', mb: 2, opacity: 0.8 }}>
                            Enable to prevent all tenant traffic while performing core migrations.
                        </Typography>
                        <FormControlLabel
                            control={<Switch checked={maintenance} onChange={(e) => setMaintenance(e.target.checked)} color="default" sx={{ '& .MuiSwitch-track': { bgcolor: maintenance ? 'white' : 'gray' } }} />}
                            label={<Typography variant="caption" fontWeight={900}>ACTIVE LOCKOUT</Typography>}
                        />
                    </Box>

                    <Box sx={{ p: 3, flex: 1 }}>
                        <Typography variant="caption" fontWeight={900} color="text.secondary" sx={{ display: 'block', mb: 2 }}>HEALTH CLUSTERS</Typography>
                        <Stack spacing={2}>
                            <Box>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                    <Typography variant="caption" fontWeight={800}>Primary-S1</Typography>
                                    <Typography variant="caption" fontWeight={900} color="success.main">ONLINE</Typography>
                                </Box>
                                <LinearProgress variant="determinate" value={100} color="success" sx={{ height: 2 }} />
                            </Box>
                            <Box>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                    <Typography variant="caption" fontWeight={800}>Backup-V4</Typography>
                                    <Typography variant="caption" fontWeight={900} color="warning.main">SYNCING</Typography>
                                </Box>
                                <LinearProgress variant="determinate" value={45} color="warning" sx={{ height: 2 }} />
                            </Box>
                        </Stack>

                        <Divider sx={{ my: 4 }} />

                        <Button variant="outlined" fullWidth startIcon={<Backup />} sx={{ mb: 1.5, fontWeight: 800, textTransform: 'none' }}>Export System Snapshot</Button>
                        <Button variant="text" fullWidth color="error" startIcon={<Construction />} sx={{ fontWeight: 800, textTransform: 'none' }}>Factory Reset Nodes</Button>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}
