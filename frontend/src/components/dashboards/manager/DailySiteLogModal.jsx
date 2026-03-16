import { useState } from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions,
    Button, TextField, Box, Typography, MenuItem,
    FormControl, InputLabel, Select, Chip, Grid,
    Switch, FormControlLabel, Alert, Slider, Divider
} from '@mui/material';
import { EventNote, Cloud, WbSunny, Thunderstorm, AcUnit, Grain } from '@mui/icons-material';

const WEATHER_OPTIONS = [
    { value: 'SUNNY', label: 'Sunny / Clear', icon: <WbSunny sx={{ color: '#F59E0B' }} /> },
    { value: 'CLOUDY', label: 'Cloudy', icon: <Cloud sx={{ color: '#94A3B8' }} /> },
    { value: 'RAINY', label: 'Rainy', icon: <Grain sx={{ color: '#3B82F6' }} /> },
    { value: 'STORMY', label: 'Stormy', icon: <Thunderstorm sx={{ color: '#6366F1' }} /> },
    { value: 'COLD', label: 'Cold / Windy', icon: <AcUnit sx={{ color: '#06B6D4' }} /> },
];

export default function DailySiteLogModal({ open, onClose, projects, onSubmit }) {
    const [formData, setFormData] = useState({
        projectId: '',
        date: new Date().toISOString().split('T')[0],
        weather: 'SUNNY',
        workersPresent: 0,
        workersAbsent: 0,
        progressUpdate: 0,
        workCompleted: '',
        issuesBlockers: '',
        safetyIncident: false,
        safetyDetails: '',
        materialsUsed: '',
        equipmentStatus: '',
        nextDayPlan: '',
    });

    const handleChange = (field) => (e) => {
        const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setFormData({ ...formData, [field]: value });
    };

    const handleSubmit = () => {
        if (onSubmit) {
            onSubmit({
                ...formData,
                submittedAt: new Date().toISOString(),
                submittedBy: 'Manager', // Will be real user
            });
        }
        onClose();
        // Reset to defaults
        setFormData({
            projectId: '', date: new Date().toISOString().split('T')[0],
            weather: 'SUNNY', workersPresent: 0, workersAbsent: 0,
            progressUpdate: 0, workCompleted: '', issuesBlockers: '',
            safetyIncident: false, safetyDetails: '', materialsUsed: '',
            equipmentStatus: '', nextDayPlan: '',
        });
    };

    const isValid = formData.projectId && formData.workCompleted;

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle sx={{ pb: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <EventNote color="primary" />
                        <Box>
                            <Typography variant="h6" fontWeight={700}>Daily Site Log</Typography>
                            <Typography variant="caption" color="text.secondary">Record today's site activity, progress, and issues</Typography>
                        </Box>
                    </Box>
                    <Chip label={formData.date} size="small" variant="outlined" />
                </Box>
            </DialogTitle>

            <DialogContent dividers>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                    {/* Row 1: Project + Date */}
                    <Box sx={{ display: 'flex', gap: 2 }}>
                        <FormControl fullWidth size="small">
                            <InputLabel>Project</InputLabel>
                            <Select value={formData.projectId} label="Project" onChange={handleChange('projectId')}>
                                {(projects || []).map(p => (
                                    <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                        <TextField
                            label="Date"
                            type="date"
                            size="small"
                            fullWidth
                            value={formData.date}
                            onChange={handleChange('date')}
                            InputLabelProps={{ shrink: true }}
                        />
                    </Box>

                    {/* Weather Selection */}
                    <Box>
                        <Typography variant="subtitle2" fontWeight={600} mb={1}>Weather Conditions</Typography>
                        <Box sx={{ display: 'flex', gap: 1 }}>
                            {WEATHER_OPTIONS.map(w => (
                                <Chip
                                    key={w.value}
                                    icon={w.icon}
                                    label={w.label}
                                    onClick={() => setFormData({ ...formData, weather: w.value })}
                                    variant={formData.weather === w.value ? 'filled' : 'outlined'}
                                    color={formData.weather === w.value ? 'primary' : 'default'}
                                    sx={{ fontWeight: formData.weather === w.value ? 700 : 400 }}
                                />
                            ))}
                        </Box>
                    </Box>

                    <Divider />

                    {/* Workforce */}
                    <Typography variant="subtitle2" fontWeight={600}>Workforce</Typography>
                    <Grid container spacing={2}>
                        <Grid size={{ xs: 4 }}>
                            <TextField
                                label="Workers Present"
                                type="number"
                                size="small"
                                fullWidth
                                value={formData.workersPresent}
                                onChange={handleChange('workersPresent')}
                            />
                        </Grid>
                        <Grid size={{ xs: 4 }}>
                            <TextField
                                label="Workers Absent"
                                type="number"
                                size="small"
                                fullWidth
                                value={formData.workersAbsent}
                                onChange={handleChange('workersAbsent')}
                            />
                        </Grid>
                        <Grid size={{ xs: 4 }}>
                            <Box sx={{ px: 1 }}>
                                <Typography variant="caption" color="text.secondary">Progress Update (%)</Typography>
                                <Slider
                                    value={formData.progressUpdate}
                                    onChange={(_, v) => setFormData({ ...formData, progressUpdate: v })}
                                    valueLabelDisplay="auto"
                                    step={5}
                                    marks
                                    min={0}
                                    max={100}
                                    size="small"
                                />
                            </Box>
                        </Grid>
                    </Grid>

                    <Divider />

                    {/* Work Completed */}
                    <TextField
                        label="Work Completed Today"
                        multiline
                        rows={3}
                        fullWidth
                        size="small"
                        value={formData.workCompleted}
                        onChange={handleChange('workCompleted')}
                        placeholder="Describe the work done today in detail:&#10;- Foundation pouring for Block C completed&#10;- Electrical wiring for floors 3-5 in progress&#10;- Waterproofing membrane installed on roof section A"
                        required
                    />

                    {/* Materials + Equipment */}
                    <Box sx={{ display: 'flex', gap: 2 }}>
                        <TextField
                            label="Materials Used Today"
                            multiline
                            rows={2}
                            fullWidth
                            size="small"
                            value={formData.materialsUsed}
                            onChange={handleChange('materialsUsed')}
                            placeholder="e.g., 50 bags cement, 200 steel rebars..."
                        />
                        <TextField
                            label="Equipment Status"
                            multiline
                            rows={2}
                            fullWidth
                            size="small"
                            value={formData.equipmentStatus}
                            onChange={handleChange('equipmentStatus')}
                            placeholder="e.g., Excavator operational, Crane idle..."
                        />
                    </Box>

                    {/* Issues */}
                    <TextField
                        label="Issues / Blockers"
                        multiline
                        rows={2}
                        fullWidth
                        size="small"
                        value={formData.issuesBlockers}
                        onChange={handleChange('issuesBlockers')}
                        placeholder="Any delays, safety concerns, material shortages, weather impacts..."
                    />

                    {/* Safety Incident */}
                    <Box sx={{ p: 2, bgcolor: formData.safetyIncident ? '#FEF2F2' : '#F8FAFC', borderRadius: 2, border: formData.safetyIncident ? '1px solid #FECACA' : '1px solid #E2E8F0' }}>
                        <FormControlLabel
                            control={<Switch checked={formData.safetyIncident} onChange={handleChange('safetyIncident')} color="error" />}
                            label={<Typography variant="body2" fontWeight={600}>Safety Incident Occurred?</Typography>}
                        />
                        {formData.safetyIncident && (
                            <TextField
                                label="Incident Details"
                                multiline
                                rows={2}
                                fullWidth
                                size="small"
                                value={formData.safetyDetails}
                                onChange={handleChange('safetyDetails')}
                                placeholder="Describe the incident in detail. Include time, location, personnel involved, and action taken."
                                sx={{ mt: 1.5 }}
                            />
                        )}
                    </Box>

                    {/* Next Day Plan */}
                    <TextField
                        label="Plan for Tomorrow"
                        multiline
                        rows={2}
                        fullWidth
                        size="small"
                        value={formData.nextDayPlan}
                        onChange={handleChange('nextDayPlan')}
                        placeholder="What work is planned for the next day?"
                    />

                    {formData.safetyIncident && (
                        <Alert severity="warning">
                            Safety incidents are automatically flagged to the <strong>Owner</strong> and <strong>HR Manager</strong>.
                        </Alert>
                    )}
                </Box>
            </DialogContent>

            <DialogActions sx={{ px: 3, py: 2 }}>
                <Button onClick={onClose} color="inherit">Cancel</Button>
                <Button
                    variant="contained"
                    disabled={!isValid}
                    onClick={handleSubmit}
                    startIcon={<EventNote />}
                >
                    Submit Daily Log
                </Button>
            </DialogActions>
        </Dialog>
    );
}
