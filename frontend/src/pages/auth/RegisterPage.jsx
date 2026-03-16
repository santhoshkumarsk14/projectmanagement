import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
    Box, TextField, Button, Typography, Alert, InputAdornment,
    IconButton, MenuItem, useTheme, alpha, CircularProgress
} from '@mui/material';
import { Visibility, VisibilityOff, Construction } from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';

const userRoles = [
    { value: 'ORG_ADMIN', label: 'Organization Admin' },
    { value: 'PROJECT_MANAGER', label: 'Project Manager' },
    { value: 'SITE_SUPERVISOR', label: 'Site Supervisor' },
    { value: 'ACCOUNTANT', label: 'Accountant' },
    { value: 'HR_MANAGER', label: 'HR Manager' },
    { value: 'WORKER', label: 'Worker' },
];

const countries = [
    { value: 'SINGAPORE', label: 'Singapore' },
    { value: 'MALAYSIA', label: 'Malaysia' },
];

export default function RegisterPage() {
    const navigate = useNavigate();
    const theme = useTheme();
    const { register, error: authError } = useAuth();
    const [formData, setFormData] = useState({
        email: '', password: '', confirmPassword: '', firstName: '',
        lastName: '', phone: '', role: 'ORG_ADMIN', organizationName: '', country: 'SINGAPORE',
    });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (formData.password.length < 8) {
            setError('Password must be at least 8 characters');
            return;
        }

        if (formData.role === 'ORG_ADMIN' && !formData.organizationName) {
            setError('Organization name is required for Organization Admin');
            return;
        }

        setLoading(true);

        const registerData = {
            email: formData.email, password: formData.password,
            firstName: formData.firstName, lastName: formData.lastName,
            phone: formData.phone, role: formData.role,
            organizationName: formData.organizationName, country: formData.country,
        };

        const result = await register(registerData);

        if (result.success) {
            navigate('/');
        } else {
            setError(result.error);
        }

        setLoading(false);
    };

    return (
        <Box sx={{ width: '100vw', height: '100vh', display: 'flex', overflow: 'hidden' }}>
            {/* Left Panel - Branding */}
            <Box sx={{
                width: { xs: 0, md: '55%' },
                height: '100%',
                display: { xs: 'none', md: 'flex' },
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                bgcolor: 'primary.main',
                color: 'white',
                position: 'relative',
                overflow: 'hidden',
            }}>
                {/* Decorative Background */}
                <Box sx={{
                    position: 'absolute',
                    top: '10%',
                    left: '10%',
                    width: '80%',
                    height: '80%',
                    borderRadius: '50%',
                    bgcolor: 'rgba(255,255,255,0.05)',
                    filter: 'blur(60px)',
                }} />
                <Box sx={{
                    position: 'absolute',
                    bottom: '-20%',
                    right: '-10%',
                    width: '60%',
                    height: '60%',
                    borderRadius: '50%',
                    bgcolor: 'rgba(255,255,255,0.08)',
                    filter: 'blur(80px)',
                }} />

                {/* Content */}
                <Box sx={{ position: 'relative', zIndex: 1, textAlign: 'center', px: 8 }}>
                    <Box sx={{
                        width: 80, height: 80, borderRadius: '20px',
                        bgcolor: 'rgba(255,255,255,0.15)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        mx: 'auto', mb: 4
                    }}>
                        <Construction sx={{ fontSize: 44 }} />
                    </Box>
                    <Typography variant="h3" fontWeight="bold" gutterBottom>
                        Join Construction ERP
                    </Typography>
                    <Typography variant="h6" sx={{ opacity: 0.9, fontWeight: 400, mb: 4 }}>
                        Create your account and start managing construction projects efficiently
                    </Typography>
                    <Typography variant="body1" sx={{ opacity: 0.8, maxWidth: 480, mx: 'auto', lineHeight: 1.8 }}>
                        Get access to powerful tools for project management, inventory tracking, budget control, and team collaboration.
                    </Typography>
                </Box>
            </Box>

            {/* Right Panel - Registration Form */}
            <Box sx={{
                width: { xs: '100%', md: '45%' },
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                bgcolor: 'white',
                overflow: 'auto',
            }}>
                {/* Mobile Logo */}
                <Box sx={{ display: { xs: 'flex', md: 'none' }, alignItems: 'center', gap: 1, p: 3 }}>
                    <Box sx={{
                        width: 44, height: 44, borderRadius: '12px',
                        bgcolor: 'primary.main', display: 'flex', alignItems: 'center',
                        justifyContent: 'center', color: 'white'
                    }}>
                        <Construction sx={{ fontSize: 24 }} />
                    </Box>
                    <Typography variant="h6" fontWeight="bold" color="primary">
                        Construction ERP
                    </Typography>
                </Box>

                {/* Form Container */}
                <Box sx={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    p: { xs: 4, md: 8 },
                }}>
                    <Box sx={{ maxWidth: 480, mx: 'auto', width: '100%' }}>
                        {/* Header */}
                        <Box sx={{ mb: 4 }}>
                            <Typography variant="h4" fontWeight="bold" gutterBottom color="text.primary">
                                Create Account
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Fill in the details below to get started
                            </Typography>
                        </Box>

                        {/* Error Alert */}
                        {(error || authError) && (
                            <Alert severity="error" sx={{ mb: 3, borderRadius: '8px', bgcolor: alpha(theme.palette.error.main, 0.08), color: 'error.main', '& .MuiAlert-icon': { color: 'error.main' } }}>
                                {error || authError}
                            </Alert>
                        )}

                        {/* Registration Form */}
                        <form onSubmit={handleSubmit}>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                                {/* Name Fields */}
                                <Box sx={{ display: 'flex', gap: 2 }}>
                                    <TextField
                                        fullWidth
                                        label="First Name"
                                        name="firstName"
                                        value={formData.firstName}
                                        onChange={handleChange}
                                        required
                                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                                    />
                                    <TextField
                                        fullWidth
                                        label="Last Name"
                                        name="lastName"
                                        value={formData.lastName}
                                        onChange={handleChange}
                                        required
                                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                                    />
                                </Box>

                                {/* Email Field */}
                                <TextField
                                    fullWidth
                                    label="Email Address"
                                    name="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                                />

                                {/* Phone Field */}
                                <TextField
                                    fullWidth
                                    label="Phone Number"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                                />

                                {/* Role and Country */}
                                <Box sx={{ display: 'flex', gap: 2 }}>
                                    <TextField
                                        fullWidth
                                        select
                                        label="Role"
                                        name="role"
                                        value={formData.role}
                                        onChange={handleChange}
                                        required
                                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                                    >
                                        {userRoles.map((option) => (
                                            <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>
                                        ))}
                                    </TextField>
                                    <TextField
                                        fullWidth
                                        select
                                        label="Country"
                                        name="country"
                                        value={formData.country}
                                        onChange={handleChange}
                                        required
                                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                                    >
                                        {countries.map((option) => (
                                            <MenuItem key={option.value} value={option.value}>{option.label}</MenuItem>
                                        ))}
                                    </TextField>
                                </Box>

                                {/* Organization Name - Only for ORG_ADMIN */}
                                {formData.role === 'ORG_ADMIN' && (
                                    <TextField
                                        fullWidth
                                        label="Organization Name"
                                        name="organizationName"
                                        value={formData.organizationName}
                                        onChange={handleChange}
                                        required
                                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                                    />
                                )}

                                {/* Password Fields */}
                                <TextField
                                    fullWidth
                                    label="Password"
                                    name="password"
                                    type={showPassword ? 'text' : 'password'}
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" sx={{ color: 'text.secondary' }}>
                                                    {showPassword ? <VisibilityOff /> : <Visibility />}
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    }}
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                                />

                                <TextField
                                    fullWidth
                                    label="Confirm Password"
                                    name="confirmPassword"
                                    type={showPassword ? 'text' : 'password'}
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    required
                                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
                                />

                                {/* Submit Button */}
                                <Button
                                    type="submit"
                                    fullWidth
                                    variant="contained"
                                    size="large"
                                    disabled={loading}
                                    sx={{
                                        py: 1.5, fontSize: '0.95rem', fontWeight: 600,
                                        textTransform: 'none', borderRadius: '8px',
                                        boxShadow: 'none', mt: 2,
                                        '&:hover': { boxShadow: 'none' },
                                    }}
                                >
                                    {loading ? <CircularProgress size={20} color="inherit" /> : 'Create Account'}
                                </Button>
                            </Box>
                        </form>

                        {/* Login Link */}
                        <Box sx={{ mt: 4, textAlign: 'center' }}>
                            <Typography variant="body2" color="text.secondary">
                                Already have an account?{' '}
                                <Link to="/login" style={{ color: theme.palette.primary.main, textDecoration: 'none', fontWeight: 600 }}>
                                    Sign in
                                </Link>
                            </Typography>
                        </Box>
                    </Box>
                </Box>

                {/* Footer */}
                <Box sx={{ p: 3, borderTop: '1px solid', borderColor: 'grey.100' }}>
                    <Typography variant="caption" color="text.secondary">
                        © {new Date().getFullYear()} Construction ERP. All rights reserved.
                    </Typography>
                </Box>
            </Box>
        </Box>
    );
}
