// ── Construction ERP — Premium Typography ────────────────────────────
// Geometric display scale paired with legible data body font.

const typography = {
    fontFamily: "var(--font-body)",

    // ── Display (hero numbers on stat cards) ────────────────────────────
    display1: {
        fontFamily: "var(--font-display)",
        fontWeight: 800,
        fontSize: '2.75rem',
        lineHeight: 1.1,
        letterSpacing: '-0.02em',
    },
    display2: {
        fontFamily: "var(--font-display)",
        fontWeight: 700,
        fontSize: '2rem',
        lineHeight: 1.15,
        letterSpacing: '-0.015em',
    },

    // ── Headings ────────────────────────────────────────────────────────
    h1: {
        fontFamily: "var(--font-display)",
        fontWeight: 700,
        fontSize: '2.25rem',
        lineHeight: 1.2,
        letterSpacing: '-0.015em',
    },
    h2: {
        fontFamily: "var(--font-display)",
        fontWeight: 700,
        fontSize: '1.875rem',
        lineHeight: 1.25,
        letterSpacing: '-0.01em',
    },
    h3: {
        fontFamily: "var(--font-display)",
        fontWeight: 700,
        fontSize: '1.5rem',
        lineHeight: 1.3,
        letterSpacing: '-0.005em',
    },
    h4: {
        fontFamily: "var(--font-display)",
        fontWeight: 600,
        fontSize: '1.25rem',
        lineHeight: 1.35,
    },
    h5: {
        fontFamily: "var(--font-display)",
        fontWeight: 600,
        fontSize: '1.125rem',
        lineHeight: 1.4,
    },
    h6: {
        fontFamily: "var(--font-display)",
        fontWeight: 600,
        fontSize: '1rem',
        lineHeight: 1.45,
    },

    // ── Subtitles ───────────────────────────────────────────────────────
    subtitle1: {
        fontWeight: 600,
        fontSize: '1rem',
        lineHeight: 1.5,
    },
    subtitle2: {
        fontWeight: 500,
        fontSize: '0.875rem',
        lineHeight: 1.5,
    },

    // ── Body ────────────────────────────────────────────────────────────
    body1: {
        fontSize: '0.9375rem',
        lineHeight: 1.6,
        fontWeight: 400,
    },
    body2: {
        fontSize: '0.8125rem',
        lineHeight: 1.6,
        fontWeight: 400,
    },

    // ── Stat numbers (dashboard metrics) ────────────────────────────────
    stat: {
        fontFamily: "var(--font-display)",
        fontWeight: 700,
        fontSize: '1.75rem',
        lineHeight: 1.2,
        letterSpacing: '-0.01em',
    },

    // ── UI elements ─────────────────────────────────────────────────────
    button: {
        fontWeight: 600,
        fontSize: '0.8125rem',
        textTransform: 'none',
        letterSpacing: '0.01em',
    },
    caption: {
        fontSize: '0.75rem',
        lineHeight: 1.5,
        fontWeight: 400,
        letterSpacing: '0.01em',
        color: 'var(--color-text-secondary)',
    },
    overline: {
        fontFamily: "var(--font-mono)",
        fontSize: '0.6875rem',
        fontWeight: 600,
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
        color: 'var(--color-text-muted)',
    },
};

export default typography;
