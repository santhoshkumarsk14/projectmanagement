import { CircularProgress, Box, Typography, useTheme, alpha } from '@mui/material';

/**
 * Loading Spinner Component
 * Displays a centered loading spinner with optional message
 */
export default function LoadingSpinner({ message = 'Loading...', size = 40, fullScreen = false, overlay = false }) {
    const theme = useTheme();

    const content = (
        <Box
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            gap={2}
            p={4}
        >
            <CircularProgress
                size={size}
                sx={{
                    color: theme.palette.primary.main,
                    '& .MuiCircularProgress-circle': {
                        strokeLinecap: 'round',
                    }
                }}
            />
            {message && (
                <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                        animation: 'pulse 1.5s ease-in-out infinite',
                        '@keyframes pulse': {
                            '0%, 100%': { opacity: 0.6 },
                            '50%': { opacity: 1 },
                        }
                    }}
                >
                    {message}
                </Typography>
            )}
        </Box>
    );

    if (fullScreen || overlay) {
        return (
            <Box
                position={overlay ? 'absolute' : 'fixed'}
                top={0}
                left={0}
                right={0}
                bottom={0}
                display="flex"
                alignItems="center"
                justifyContent="center"
                bgcolor={overlay ? alpha('#fff', 0.8) : 'rgba(255, 255, 255, 0.95)'}
                zIndex={overlay ? 10 : 9999}
                sx={{ backdropFilter: overlay ? 'blur(4px)' : 'none' }}
            >
                {content}
            </Box>
        );
    }

    return content;
}
