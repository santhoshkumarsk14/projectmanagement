// ── Construction ERP — Premium Color Palette ──────────────────────────
// Refined, enterprise-grade palette using CSS Variables from index.css.

const palette = {
    primary: {
        main: '#E11D48',
        light: '#BE123C',
        dark: '#9F1239', // Rose 800
        contrastText: '#ffffff',
    },
    secondary: {
        main: '#09090B',
        light: '#52525B',
        dark: '#000000',
        contrastText: '#ffffff',
    },

    // ── Status semantics ────────────────────────────────────────────────
    success: {
        main: '#059669',
        light: '#34D399',
        dark: '#047857',
        lighter: '#D1FAE5',
        contrastText: '#ffffff',
    },
    warning: {
        main: '#D97706',
        light: '#FBBF24',
        dark: '#B45309',
        lighter: '#FEF3C7',
        contrastText: '#ffffff',
    },
    error: {
        main: '#DC2626',
        light: '#F87171',
        dark: '#B91C1C',
        lighter: '#FEE2E2',
        contrastText: '#ffffff',
    },
    info: {
        main: '#3B82F6',
        light: '#60A5FA',
        dark: '#1D4ED8',
        lighter: '#EFF6FF',
        contrastText: '#ffffff',
    },

    // ── Greys ───────────────────────────────────────────────────────────
    grey: {
        50: '#FAFAFA',
        100: '#F4F4F5',
        200: '#E4E4E7',
        300: '#D4D4D8',
        400: '#A1A1AA',
        500: '#52525B',
        600: '#52525B',
        700: '#3F3F46',
        800: '#27272A',
        900: '#09090B',
    },

    // ── Surface & text ──────────────────────────────────────────────────
    background: {
        default: '#F4F4F5',
        paper: '#FFFFFF',
    },
    text: {
        primary: '#09090B',
        secondary: '#52525B',
        disabled: '#A1A1AA',
    },
    divider: '#E4E4E7',

    // ── Gradient tokens (Minimized for Industrial Aesthetic) ────────────
    gradients: {
        primary: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-hover) 100%)',
        dark: 'linear-gradient(180deg, #18181B 0%, #09090B 100%)',
        glass: 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.7) 100%)',
    },

    // ── Alpha layers (glassmorphism) ────────────────────────────────────
    alpha: {
        white4: 'rgba(255, 255, 255, 0.04)',
        white8: 'rgba(255, 255, 255, 0.08)',
        white12: 'rgba(255, 255, 255, 0.12)',
        white20: 'rgba(255, 255, 255, 0.20)',
        black4: 'rgba(9, 9, 11, 0.04)',
        black8: 'rgba(9, 9, 11, 0.08)',
        black12: 'rgba(9, 9, 11, 0.12)',
    },

    // ── Glow / focus rings ──────────────────────────────────────────────
    glow: {
        primary: '0 0 0 3px rgba(225, 29, 72, 0.15)', // Rose glow
    },
};

export default palette;
