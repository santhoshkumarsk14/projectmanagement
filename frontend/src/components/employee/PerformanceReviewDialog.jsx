import { useState, useEffect } from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, MenuItem, Grid, Alert, Typography, Box, Rating
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import performanceReviewService from '../../services/performanceReviewService';

const reviewTypes = ['QUARTERLY', 'SEMI_ANNUAL', 'ANNUAL', 'PROBATION', 'PROJECT_END', 'AD_HOC'];
const statuses = ['DRAFT', 'SUBMITTED', 'ACKNOWLEDGED', 'COMPLETED'];

export default function PerformanceReviewDialog({ open, onClose, employeeId, review, onSuccess }) {
    const [formData, setFormData] = useState({
        employeeId: employeeId || '',
        reviewPeriodStart: new Date(new Date().setMonth(new Date().getMonth() - 3)),
        reviewPeriodEnd: new Date(),
        reviewDate: new Date(),
        reviewType: 'QUARTERLY',
        technicalSkillsRating: 3,
        communicationRating: 3,
        teamworkRating: 3,
        leadershipRating: 3,
        punctualityRating: 3,
        overallRating: 3,
        strengths: '',
        areasForImprovement: '',
        achievements: '',
        goals: '',
        reviewerComments: '',
        employeeComments: '',
        status: 'DRAFT',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (open && review) {
            setFormData({
                employeeId: review.employeeId,
                reviewPeriodStart: review.reviewPeriodStart ? new Date(review.reviewPeriodStart) : new Date(),
                reviewPeriodEnd: review.reviewPeriodEnd ? new Date(review.reviewPeriodEnd) : new Date(),
                reviewDate: review.reviewDate ? new Date(review.reviewDate) : new Date(),
                reviewType: review.reviewType || 'QUARTERLY',
                technicalSkillsRating: review.technicalSkillsRating || 3,
                communicationRating: review.communicationRating || 3,
                teamworkRating: review.teamworkRating || 3,
                leadershipRating: review.leadershipRating || 3,
                punctualityRating: review.punctualityRating || 3,
                overallRating: review.overallRating || 3,
                strengths: review.strengths || '',
                areasForImprovement: review.areasForImprovement || '',
                achievements: review.achievements || '',
                goals: review.goals || '',
                reviewerComments: review.reviewerComments || '',
                employeeComments: review.employeeComments || '',
                status: review.status || 'DRAFT',
            });
        }
    }, [open, review]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleRatingChange = (name, value) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const data = {
                ...formData,
                reviewPeriodStart: formData.reviewPeriodStart?.toISOString().split('T')[0],
                reviewPeriodEnd: formData.reviewPeriodEnd?.toISOString().split('T')[0],
                reviewDate: formData.reviewDate?.toISOString().split('T')[0],
            };

            if (review) {
                await performanceReviewService.updateReview(review.id, data);
            } else {
                await performanceReviewService.createReview(data);
            }

            onSuccess();
            onClose();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save review');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>{review ? 'Edit Performance Review' : 'Create Performance Review'}</DialogTitle>
            <form onSubmit={handleSubmit}>
                <DialogContent>
                    {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                    <LocalizationProvider dateAdapter={AdapterDateFns}>
                        <Grid container spacing={2}>
                            <Grid item xs={12} sm={4}>
                                <DatePicker
                                    label="Period Start"
                                    value={formData.reviewPeriodStart}
                                    onChange={(date) => setFormData(prev => ({ ...prev, reviewPeriodStart: date }))}
                                    renderInput={(params) => <TextField {...params} fullWidth required />}
                                />
                            </Grid>

                            <Grid item xs={12} sm={4}>
                                <DatePicker
                                    label="Period End"
                                    value={formData.reviewPeriodEnd}
                                    onChange={(date) => setFormData(prev => ({ ...prev, reviewPeriodEnd: date }))}
                                    renderInput={(params) => <TextField {...params} fullWidth required />}
                                />
                            </Grid>

                            <Grid item xs={12} sm={4}>
                                <DatePicker
                                    label="Review Date"
                                    value={formData.reviewDate}
                                    onChange={(date) => setFormData(prev => ({ ...prev, reviewDate: date }))}
                                    renderInput={(params) => <TextField {...params} fullWidth required />}
                                />
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <TextField
                                    select
                                    fullWidth
                                    label="Review Type"
                                    name="reviewType"
                                    value={formData.reviewType}
                                    onChange={handleChange}
                                    required
                                >
                                    {reviewTypes.map((type) => (
                                        <MenuItem key={type} value={type}>
                                            {type.replace('_', ' ')}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Grid>

                            <Grid item xs={12} sm={6}>
                                <TextField
                                    select
                                    fullWidth
                                    label="Status"
                                    name="status"
                                    value={formData.status}
                                    onChange={handleChange}
                                    required
                                >
                                    {statuses.map((status) => (
                                        <MenuItem key={status} value={status}>
                                            {status}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            </Grid>

                            <Grid item xs={12}>
                                <Typography variant="h6" gutterBottom>Ratings (1-5)</Typography>
                            </Grid>

                            {[
                                { name: 'technicalSkillsRating', label: 'Technical Skills' },
                                { name: 'communicationRating', label: 'Communication' },
                                { name: 'teamworkRating', label: 'Teamwork' },
                                { name: 'leadershipRating', label: 'Leadership' },
                                { name: 'punctualityRating', label: 'Punctuality' },
                                { name: 'overallRating', label: 'Overall' },
                            ].map((rating) => (
                                <Grid item xs={12} sm={6} key={rating.name}>
                                    <Box display="flex" alignItems="center" gap={2}>
                                        <Typography sx={{ minWidth: 120 }}>{rating.label}:</Typography>
                                        <Rating
                                            value={formData[rating.name]}
                                            onChange={(e, value) => handleRatingChange(rating.name, value)}
                                            max={5}
                                        />
                                        <Typography variant="body2" color="text.secondary">
                                            {formData[rating.name]}/5
                                        </Typography>
                                    </Box>
                                </Grid>
                            ))}

                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    multiline
                                    rows={3}
                                    label="Strengths"
                                    name="strengths"
                                    value={formData.strengths}
                                    onChange={handleChange}
                                />
                            </Grid>

                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    multiline
                                    rows={3}
                                    label="Areas for Improvement"
                                    name="areasForImprovement"
                                    value={formData.areasForImprovement}
                                    onChange={handleChange}
                                />
                            </Grid>

                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    multiline
                                    rows={3}
                                    label="Achievements"
                                    name="achievements"
                                    value={formData.achievements}
                                    onChange={handleChange}
                                />
                            </Grid>

                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    multiline
                                    rows={3}
                                    label="Goals"
                                    name="goals"
                                    value={formData.goals}
                                    onChange={handleChange}
                                />
                            </Grid>

                            <Grid item xs={12}>
                                <TextField
                                    fullWidth
                                    multiline
                                    rows={3}
                                    label="Reviewer Comments"
                                    name="reviewerComments"
                                    value={formData.reviewerComments}
                                    onChange={handleChange}
                                />
                            </Grid>
                        </Grid>
                    </LocalizationProvider>
                </DialogContent>
                <DialogActions>
                    <Button onClick={onClose}>Cancel</Button>
                    <Button type="submit" variant="contained" disabled={loading}>
                        {loading ? 'Saving...' : 'Save'}
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
}
