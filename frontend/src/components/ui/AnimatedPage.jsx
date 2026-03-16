import { Box } from '@mui/material';
import { animations } from '../../theme';

/**
 * Animated Page Wrapper
 * Adds smooth page transition animations
 */
export default function AnimatedPage({ children, animation = 'fadeIn', sx = {}, ...props }) {
    const animationStyle = animations[animation] || animations.fadeIn;

    return (
        <Box
            sx={{
                ...animationStyle,
                ...sx,
            }}
            {...props}
        >
            {children}
        </Box>
    );
}
