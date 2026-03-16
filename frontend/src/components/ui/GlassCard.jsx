import { Card as MuiCard } from '@mui/material';
import { glassmorphism } from '../../theme';

/**
 * Glass Card Component
 * Card with glassmorphism effect for premium UI
 */
export default function GlassCard({ children, variant = 'light', sx = {}, ...props }) {
    const glassStyle = variant === 'dark' ? glassmorphism.dark : glassmorphism.light;

    return (
        <MuiCard
            sx={{
                ...glassStyle,
                ...sx,
            }}
            {...props}
        >
            {children}
        </MuiCard>
    );
}
