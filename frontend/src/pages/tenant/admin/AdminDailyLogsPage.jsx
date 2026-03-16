import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress
} from '@mui/material';
import {
  Visibility as ViewIcon,
  Description as LogIcon,
  FilterList as FilterIcon
} from '@mui/icons-material';
import { useAuth } from '../../../context/AuthContext';
import api from '../../../services/api';

const AdminDailyLogsPage = () => {
  const { user } = useAuth();
  const [dailyLogs, setDailyLogs] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedLog, setSelectedLog] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [filters, setFilters] = useState({
    projectId: '',
    startDate: '',
    endDate: ''
  });

  useEffect(() => {
    fetchProjects();
  }, []);

  useEffect(() => {
    fetchDailyLogs();
  }, [filters.projectId]);

  const fetchProjects = async () => {
    try {
      const response = await api.get('/api/projects/admin/projects');
      setProjects(response.data);
    } catch (err) {
      console.error('Error fetching projects:', err);
    }
  };

  const fetchDailyLogs = async () => {
    try {
      setLoading(true);
      setError(null);
      
      let url = '/api/daily-logs';
      if (filters.projectId) {
        url = `/api/daily-logs/project/${filters.projectId}`;
      }
      
      const response = await api.get(url);
      let logs = response.data;
      
      // Apply date filters
      if (filters.startDate) {
        logs = logs.filter(log => new Date(log.logDate) >= new Date(filters.startDate));
      }
      if (filters.endDate) {
        logs = logs.filter(log => new Date(log.logDate) <= new Date(filters.endDate));
      }
      
      setDailyLogs(logs);
    } catch (err) {
      console.error('Error fetching daily logs:', err);
      setError('Failed to load daily logs');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (logId) => {
    try {
      const response = await api.get(`/api/daily-logs/${logId}`);
      setSelectedLog(response.data);
      setOpenDialog(true);
    } catch (err) {
      console.error('Error fetching log details:', err);
      alert('Failed to load log details');
    }
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedLog(null);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleApplyFilters = () => {
    fetchDailyLogs();
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading && dailyLogs.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
        <LogIcon sx={{ fontSize: 40, color: 'primary.main' }} />
        <Box>
          <Typography variant="h4" gutterBottom>
            Daily Site Logs
          </Typography>
          <Typography variant="body2" color="text.secondary">
            View all project daily logs and site activities
          </Typography>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth>
                <InputLabel>Filter by Project</InputLabel>
                <Select
                  name="projectId"
                  value={filters.projectId}
                  label="Filter by Project"
                  onChange={handleFilterChange}
                >
                  <MenuItem value="">All Projects</MenuItem>
                  {projects.map((project) => (
                    <MenuItem key={project.id} value={project.id}>
                      {project.projectName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField
                fullWidth
                label="Start Date"
                name="startDate"
                type="date"
                value={filters.startDate}
                onChange={handleFilterChange}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <TextField
                fullWidth
                label="End Date"
                name="endDate"
                type="date"
                value={filters.endDate}
                onChange={handleFilterChange}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={2}>
              <Button
                fullWidth
                variant="contained"
                startIcon={<FilterIcon />}
                onClick={handleApplyFilters}
              >
                Apply
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: 'grey.50' }}>
                  <TableCell><strong>Date</strong></TableCell>
                  <TableCell><strong>Project</strong></TableCell>
                  <TableCell><strong>Site</strong></TableCell>
                  <TableCell><strong>Weather</strong></TableCell>
                  <TableCell><strong>Workers Present</strong></TableCell>
                  <TableCell><strong>Issues Reported</strong></TableCell>
                  <TableCell><strong>Created By</strong></TableCell>
                  <TableCell align="center"><strong>Actions</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                      <CircularProgress size={30} />
                    </TableCell>
                  </TableRow>
                ) : dailyLogs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                      <Typography color="text.secondary">
                        No daily logs found. Adjust filters or check back later.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  dailyLogs.map((log) => (
                    <TableRow key={log.id} hover>
                      <TableCell>{formatDate(log.logDate)}</TableCell>
                      <TableCell>{log.projectName || 'N/A'}</TableCell>
                      <TableCell>{log.siteName || log.location || 'N/A'}</TableCell>
                      <TableCell>
                        {log.weatherConditions ? (
                          <Chip label={log.weatherConditions} size="small" />
                        ) : (
                          'N/A'
                        )}
                      </TableCell>
                      <TableCell align="center">
                        {log.workersPresent || 0}
                      </TableCell>
                      <TableCell>
                        {log.issuesReported ? (
                          <Chip label="Yes" color="warning" size="small" />
                        ) : (
                          <Chip label="No" color="success" size="small" />
                        )}
                      </TableCell>
                      <TableCell>{log.createdByName || 'N/A'}</TableCell>
                      <TableCell align="center">
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => handleViewDetails(log.id)}
                          title="View Details"
                        >
                          <ViewIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* View Details Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          Daily Log Details - {formatDate(selectedLog?.logDate)}
        </DialogTitle>
        <DialogContent dividers>
          {selectedLog && (
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Project
                </Typography>
                <Typography variant="body1" gutterBottom>
                  {selectedLog.projectName || 'N/A'}
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Site / Location
                </Typography>
                <Typography variant="body1" gutterBottom>
                  {selectedLog.siteName || selectedLog.location || 'N/A'}
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Weather Conditions
                </Typography>
                <Typography variant="body1" gutterBottom>
                  {selectedLog.weatherConditions || 'N/A'}
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Workers Present
                </Typography>
                <Typography variant="body1" gutterBottom>
                  {selectedLog.workersPresent || 0}
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2" color="text.secondary">
                  Work Description
                </Typography>
                <Typography variant="body1" gutterBottom>
                  {selectedLog.workDescription || 'No description provided'}
                </Typography>
              </Grid>
              {selectedLog.materialsUsed && (
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Materials Used
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {selectedLog.materialsUsed}
                  </Typography>
                </Grid>
              )}
              {selectedLog.equipmentUsed && (
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Equipment Used
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {selectedLog.equipmentUsed}
                  </Typography>
                </Grid>
              )}
              {selectedLog.issuesReported && (
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Issues Reported
                  </Typography>
                  <Typography variant="body1" gutterBottom color="warning.main">
                    {selectedLog.issuesDescription || 'Issues reported but no details provided'}
                  </Typography>
                </Grid>
              )}
              {selectedLog.safetyIncidents !== undefined && (
                <Grid item xs={12} md={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Safety Incidents
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {selectedLog.safetyIncidents ? 'Yes' : 'None'}
                  </Typography>
                </Grid>
              )}
              {selectedLog.notes && (
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Additional Notes
                  </Typography>
                  <Typography variant="body1" gutterBottom>
                    {selectedLog.notes}
                  </Typography>
                </Grid>
              )}
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Created By
                </Typography>
                <Typography variant="body1" gutterBottom>
                  {selectedLog.createdByName || 'N/A'}
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Created At
                </Typography>
                <Typography variant="body1" gutterBottom>
                  {formatDate(selectedLog.createdAt)}
                </Typography>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminDailyLogsPage;
