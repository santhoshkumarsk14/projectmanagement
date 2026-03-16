import { createTheme } from '@mui/material/styles';
import palette from './palette';
import typography from './typography';
import components from './components';

/**
 * Construction ERP - Premium Theme
 * 
 * Powered by Refined Industrial & Utilitarian design tokens 
 * defined in `src/index.css`.
 */
const theme = createTheme({
    palette,
    typography,
    components,
    shape: {
        borderRadius: 8, // Using var(--radius-lg) equivalently for base MUI shapes
    },
    // We strip the custom shadows array because our components.js 
    // now explicitly maps to our CSS Variable shadow tokens for flat design.
    transitions: {
        duration: {
            shortest: 150,
            shorter: 200,
            short: 250,
            standard: 300,
            complex: 375,
            enteringScreen: 225,
            leavingScreen: 195,
        },
        easing: {
            // Mapping default MUI easings to our snappy physical spring proxy
            easeInOut: 'var(--ease-in-out)',
            easeOut: 'var(--ease-out-expo)',
            easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
            sharp: 'var(--ease-spring)',
        },
    },
    zIndex: {
        mobileStepper: 1000,
        fab: 1050,
        speedDial: 1050,
        appBar: 1100,
        drawer: 1200,
        modal: 1300,
        snackbar: 1400,
        tooltip: 1500,
    },
});

export default theme;
