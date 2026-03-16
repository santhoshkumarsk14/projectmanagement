import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { ErrorOutline, Refresh } from '@mui/icons-material';

/**
 * Error Boundary Component
 * Catches JavaScript errors anywhere in the component tree
 * Displays fallback UI instead of crashing the whole app
 */
class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            hasError: false,
            error: null,
            errorInfo: null
        };
    }

    static getDerivedStateFromError(error) {
        // Update state so the next render will show the fallback UI
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        // Log error to console or error reporting service
        console.error('Error caught by boundary:', error, errorInfo);
        this.setState({
            error,
            errorInfo
        });
    }

    handleReset = () => {
        this.setState({
            hasError: false,
            error: null,
            errorInfo: null
        });
    };

    render() {
        if (this.state.hasError) {
            // Fallback UI
            return (
                <Box
                    display="flex"
                    flexDirection="column"
                    alignItems="center"
                    justifyContent="center"
                    minHeight="400px"
                    p={4}
                    textAlign="center"
                >
                    <ErrorOutline
                        sx={{
                            fontSize: 80,
                            color: 'error.main',
                            mb: 2
                        }}
                    />
                    <Typography variant="h5" gutterBottom fontWeight={600}>
                        Oops! Something went wrong
                    </Typography>
                    <Typography variant="body1" color="text.secondary" mb={3} maxWidth={600}>
                        {this.props.fallbackMessage ||
                            "We're sorry for the inconvenience. The application encountered an unexpected error."}
                    </Typography>

                    {process.env.NODE_ENV === 'development' && this.state.error && (
                        <Box
                            sx={{
                                mt: 2,
                                p: 2,
                                bgcolor: 'grey.100',
                                borderRadius: 1,
                                maxWidth: 800,
                                width: '100%',
                                textAlign: 'left',
                                overflow: 'auto'
                            }}
                        >
                            <Typography variant="caption" component="pre" sx={{ whiteSpace: 'pre-wrap' }}>
                                {this.state.error.toString()}
                                {'\n\n'}
                                {this.state.errorInfo?.componentStack}
                            </Typography>
                        </Box>
                    )}

                    <Box mt={3} display="flex" gap={2}>
                        <Button
                            variant="contained"
                            startIcon={<Refresh />}
                            onClick={this.handleReset}
                        >
                            Try Again
                        </Button>
                        <Button
                            variant="outlined"
                            onClick={() => window.location.href = '/dashboard'}
                        >
                            Go to Dashboard
                        </Button>
                    </Box>
                </Box>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
