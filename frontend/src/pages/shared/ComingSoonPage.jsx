import { Box, Typography, Chip } from '@mui/material';
import { Construction } from '@mui/icons-material';

/**
 * Temporary placeholder page for features under active development.
 * Will be replaced with real implementations in Phases 2-6.
 */
export default function ComingSoonPage({ title = 'Feature' }) {
    return (
        <Box
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            minHeight={400}
            gap={2}
        >
            <Construction sx={{ fontSize: 64, color: 'text.secondary', opacity: 0.5 }} />
            <Typography variant="h5" fontWeight={600} color="text.primary">
                {title}
            </Typography>
            <Chip label="Coming Soon" color="warning" variant="outlined" size="small" />
            <Typography variant="body2" color="text.secondary" maxWidth={400} textAlign="center">
                This feature is currently under development and will be available shortly.
            </Typography>
        </Box>
    );
}
