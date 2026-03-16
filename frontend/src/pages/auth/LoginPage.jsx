import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
    Box, TextField, Button, Typography, Alert, InputAdornment,
    IconButton, useTheme, alpha, CircularProgress, Card, Divider, Grid
} from '@mui/material';
import { Visibility, VisibilityOff, Construction } from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';

// We now delegate routing logic to `DashboardRedirect` component in `App.jsx`,
// which evaluates exact paths centrally based on `user.capabilities`.

export default function LoginPage() {
    const navigate = useNavigate();
    const theme = useTheme();
    const { login, user, loading: authLoading, error: authError } = useAuth();
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // If user is already authenticated, redirect to dashboard
    useEffect(() => {
        if (!authLoading && user) {
            navigate('/dashboard', { replace: true });
        }
    }, [user, authLoading, navigate]);

    // Show a blank screen (no flash) while auth is still initializing
    if (authLoading) {
        return (
            <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CircularProgress />
            </Box>
        );
    }

    // Already authenticated — don't render form while redirect is pending
    if (user) {
        return (
            <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CircularProgress />
            </Box>
        );
    }

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const result = await login(formData.email, formData.password);

            if (result.success) {
                // Ensure we have valid user data with roles
                const userData = result.user;

                if (!userData) {
                    setError('Login succeeded but user data is missing. Please contact support.');
                    setLoading(false);
                    return;
                }

                // Navigate to the central dashboard relay
                navigate('/dashboard', { replace: true });
            } else {
                setError(result.error || 'Invalid credentials');
            }
        } catch (err) {
            setError('An unexpected error occurred. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box sx={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 100%)`,
            p: 2
        }}>
            <Card sx={{
                maxWidth: 400,
                width: '100%',
                p: 4,
                borderRadius: 3,
                boxShadow: '0 20px 40px rgba(0,0,0,0.2)'
            }}>
                <Box sx={{ textAlign: 'center', mb: 4 }}>
                    <Box sx={{
                        display: 'inline-flex',
                        p: 1.5,
                        borderRadius: 2,
                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                        color: theme.palette.primary.main,
                        mb: 2
                    }}>
                        <Construction fontSize="large" />
                    </Box>
                    <Typography variant="h5" fontWeight={700}>Welcome Back</Typography>
                    <Typography variant="body2" color="text.secondary">Sign in to your Construction ERP account</Typography>
                </Box>

                {(error || authError) && (
                    <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
                        {error || authError}
                    </Alert>
                )}

                <form onSubmit={handleSubmit}>
                    <TextField
                        fullWidth
                        label="Email Address"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        margin="normal"
                        required
                        InputProps={{
                            sx: { borderRadius: 1.5 }
                        }}
                    />
                    <TextField
                        fullWidth
                        label="Password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        value={formData.password}
                        onChange={handleChange}
                        margin="normal"
                        required
                        InputProps={{
                            sx: { borderRadius: 1.5 },
                            endAdornment: (
                                <InputAdornment position="end">
                                    <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                                        {showPassword ? <VisibilityOff /> : <Visibility />}
                                    </IconButton>
                                </InputAdornment>
                            )
                        }}
                    />

                    <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        size="large"
                        disabled={loading}
                        sx={{
                            mt: 3,
                            py: 1.5,
                            fontSize: '1rem',
                            fontWeight: 600,
                            textTransform: 'none',
                            borderRadius: 2,
                            boxShadow: '0 4px 12px ' + alpha(theme.palette.primary.main, 0.3),
                            '&:hover': {
                                boxShadow: '0 6px 16px ' + alpha(theme.palette.primary.main, 0.4),
                            },
                        }}
                    >
                        {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign In'}
                    </Button>
                </form>

                <Box sx={{ mt: 4, textAlign: 'center' }}>
                    <Typography variant="body2" color="text.secondary">
                        Contact your administrator for account access
                    </Typography>
                </Box>

                {/* DEV QUICK LOGIN SECTION */}
                <Box sx={{ mt: 4 }}>
                    <Divider sx={{ mb: 2 }}>
                        <Typography variant="caption" color="text.secondary">DEV QUICK LOGIN</Typography>
                    </Divider>
                    <Grid container spacing={1}>
                        {[
                            { email: 'super@test.com', label: 'Super Admin' },
                            { email: 'owner@test.com', label: 'Org Owner' },
                            { email: 'admin@test.com', label: 'Org Admin' },
                            { email: 'manager@test.com', label: 'Proj Mgr' },
                            { email: 'supervisor@test.com', label: 'Supervisor' },
                            { email: 'accountant@test.com', label: 'Accountant' },
                            { email: 'hr@test.com', label: 'HR Manager' },
                            { email: 'worker@test.com', label: 'Worker' },
                            { email: 'client@test.com', label: 'Client' },
                        ].map((role) => (
                            <Grid item xs={4} key={role.email}>
                                <Button
                                    fullWidth
                                    variant="outlined"
                                    size="small"
                                    onClick={async () => {
                                        setFormData({ email: role.email, password: 'dev' });
                                        setError('');
                                        setLoading(true);
                                        const res = await login(role.email, 'dev');
                                        if (res.success) {
                                            navigate('/dashboard', { replace: true });
                                        } else {
                                            setError(res.error);
                                        }
                                        setLoading(false);
                                    }}
                                    disabled={loading}
                                    sx={{ fontSize: '0.65rem', p: 0.5, textTransform: 'none' }}
                                >
                                    {role.label}
                                </Button>
                            </Grid>
                        ))}
                    </Grid>
                </Box>
            </Card>
        </Box>
    );
}
