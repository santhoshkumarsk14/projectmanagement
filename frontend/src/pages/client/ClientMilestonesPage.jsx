import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  LinearProgress,
  Chip,
  Alert,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import {
  CheckCircle as CheckCircleIcon,
  RadioButtonUnchecked as PendingIcon,
  Schedule as ScheduleIcon,
  Timeline as TimelineIcon
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const ClientMilestonesPage = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState('');
  const [milestones, setMilestones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProjects();
  }, []);

  useEffect(() => {
    if (selectedProject) {
      fetchMilestones(selectedProject);
    }
  }, [selectedProject]);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await api.get('/client/projects');
      setProjects(response.data);
      if (response.data.length > 0) {
        setSelectedProject(response.data[0].id);
      }
    } catch (err) {
      console.error('Error fetching projects:', err);
      setError('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  const fetchMilestones = async (projectId) => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get(`/client/projects/${projectId}/milestones`);
      setMilestones(response.data);
    } catch (err) {
      console.error('Error fetching milestones:', err);
      setError('Failed to load milestones');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toUpperCase()) {
      case 'COMPLETED':
        return <CheckCircleIcon color="success" />;
      case 'IN_PROGRESS':
        return <ScheduleIcon color="primary" />;
      default:
        return <PendingIcon color="disabled" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toUpperCase()) {
      case 'COMPLETED':
        return 'success';
      case 'IN_PROGRESS':
        return 'primary';
      case 'PENDING':
        return 'warning';
      default:
        return 'default';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const calculateOverallProgress = () => {
    if (milestones.length === 0) return 0;
    const completedCount = milestones.filter(m => m.status === 'COMPLETED').length;
    return Math.round((completedCount / milestones.length) * 100);
  };

  if (loading && projects.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
        <TimelineIcon sx={{ fontSize: 40, color: 'primary.main' }} />
        <Box>
          <Typography variant="h4" gutterBottom>
            Project Milestones
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Track progress of your project milestones
          </Typography>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {projects.length === 0 ? (
        <Alert severity="info">No projects assigned to you</Alert>
      ) : (
        <>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <FormControl fullWidth>
                <InputLabel>Select Project</InputLabel>
                <Select
                  value={selectedProject}
                  label="Select Project"
                  onChange={(e) => setSelectedProject(e.target.value)}
                >
                  {projects.map((project) => (
                    <MenuItem key={project.id} value={project.id}>
                      {project.projectName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </CardContent>
          </Card>

          {selectedProject && (
            <>
              <Card sx={{ mb: 3 }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Overall Progress
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ flex: 1 }}>
                      <LinearProgress
                        variant="determinate"
                        value={calculateOverallProgress()}
                        sx={{ height: 10, borderRadius: 5 }}
                      />
                    </Box>
                    <Typography variant="h6" color="primary">
                      {calculateOverallProgress()}%
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    {milestones.filter(m => m.status === 'COMPLETED').length} of {milestones.length} milestones completed
                  </Typography>
                </CardContent>
              </Card>

              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Milestone Timeline
                  </Typography>
                  {loading ? (
                    <Box display="flex" justifyContent="center" py={4}>
                      <CircularProgress />
                    </Box>
                  ) : milestones.length === 0 ? (
                    <Alert severity="info">No milestones defined for this project</Alert>
                  ) : (
                    <List>
                      {milestones.map((milestone, index) => (
                        <React.Fragment key={milestone.id}>
                          <ListItem alignItems="flex-start" sx={{ py: 2 }}>
                            <Box sx={{ mr: 2, mt: 0.5 }}>
                              {getStatusIcon(milestone.status)}
                            </Box>
                            <ListItemText
                              primary={
                                <Box display="flex" alignItems="center" gap={1} mb={1}>
                                  <Typography variant="h6">
                                    {milestone.milestoneName}
                                  </Typography>
                                  <Chip
                                    label={milestone.status || 'PENDING'}
                                    color={getStatusColor(milestone.status)}
                                    size="small"
                                  />
                                </Box>
                              }
                              secondary={
                                <Grid container spacing={2} sx={{ mt: 0.5 }}>
                                  <Grid item xs={12}>
                                    <Typography variant="body2" color="text.secondary">
                                      {milestone.description || 'No description available'}
                                    </Typography>
                                  </Grid>
                                  <Grid item xs={12} sm={6}>
                                    <Typography variant="caption" color="text.secondary">
                                      Start Date
                                    </Typography>
                                    <Typography variant="body2">
                                      {formatDate(milestone.startDate)}
                                    </Typography>
                                  </Grid>
                                  <Grid item xs={12} sm={6}>
                                    <Typography variant="caption" color="text.secondary">
                                      Target Date
                                    </Typography>
                                    <Typography variant="body2">
                                      {formatDate(milestone.targetDate)}
                                    </Typography>
                                  </Grid>
                                  {milestone.completedDate && (
                                    <Grid item xs={12} sm={6}>
                                      <Typography variant="caption" color="text.secondary">
                                        Completed Date
                                      </Typography>
                                      <Typography variant="body2" color="success.main">
                                        {formatDate(milestone.completedDate)}
                                      </Typography>
                                    </Grid>
                                  )}
                                  {milestone.progressPercentage !== undefined && (
                                    <Grid item xs={12}>
                                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <LinearProgress
                                          variant="determinate"
                                          value={milestone.progressPercentage || 0}
                                          sx={{ flex: 1, height: 6, borderRadius: 3 }}
                                        />
                                        <Typography variant="caption" color="text.secondary">
                                          {milestone.progressPercentage || 0}%
                                        </Typography>
                                      </Box>
                                    </Grid>
                                  )}
                                </Grid>
                              }
                            />
                          </ListItem>
                          {index < milestones.length - 1 && <Divider />}
                        </React.Fragment>
                      ))}
                    </List>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </>
      )}
    </Box>
  );
};

export default ClientMilestonesPage;
