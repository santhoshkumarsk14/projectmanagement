// ── Construction ERP — Premium Component Overrides ───────────────────
// Enterprise-grade MUI defaults using variables: flat cards, sharp buttons,
// structural inputs, polished tables, and smooth transitions throughout.

const components = {
    // ══════════════════════════════════════════════════════════════════════
    // BUTTONS (Brutalist / Sharp)
    // ══════════════════════════════════════════════════════════════════════
    MuiButton: {
        styleOverrides: {
            root: {
                borderRadius: 'var(--radius-md)',
                fontWeight: 600,
                fontSize: '0.8125rem',
                textTransform: 'none',
                letterSpacing: '0.01em',
                transition: 'all var(--duration-fast) var(--ease-in-out)',
                boxShadow: 'none',
                '&:hover': { boxShadow: 'none' },
            },
            contained: {
                backgroundColor: 'var(--color-primary)',
                color: '#fff',
                '&:hover': {
                    backgroundColor: 'var(--color-primary-hover)',
                    transform: 'translateY(-1px)',
                    boxShadow: 'var(--shadow-md)',
                },
                '&:active': { transform: 'translateY(0)', boxShadow: 'none' },
                '&.Mui-disabled': {
                    backgroundColor: 'var(--color-border)',
                    color: 'var(--color-text-muted)',
                },
            },
            outlined: {
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-primary)',
                '&:hover': {
                    borderColor: 'var(--color-text-primary)',
                    backgroundColor: 'transparent',
                },
            },
            text: {
                color: 'var(--color-text-primary)',
                '&:hover': {
                    backgroundColor: 'var(--color-surface-hover)',
                    color: 'var(--color-text-primary)',
                },
            },
            sizeSmall: {
                padding: '6px 14px',
                fontSize: '0.75rem',
                borderRadius: 'var(--radius-sm)',
            },
            sizeLarge: {
                padding: '12px 28px',
                fontSize: '0.9375rem',
                borderRadius: 'var(--radius-md)',
            },
        },
    },

    // ══════════════════════════════════════════════════════════════════════
    // CARDS — Flat Structural
    // ══════════════════════════════════════════════════════════════════════
    MuiCard: {
        styleOverrides: {
            root: {
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                boxShadow: 'none',
                transition: 'all var(--duration-normal) var(--ease-out-expo)',
                '&:hover': {
                    borderColor: 'var(--color-border-hover)',
                },
            },
        },
    },
    MuiCardContent: {
        styleOverrides: {
            root: {
                padding: 'var(--spacing-6)',
                '&:last-child': { paddingBottom: 'var(--spacing-6)' },
            },
        },
    },

    // ══════════════════════════════════════════════════════════════════════
    // PAPER
    // ══════════════════════════════════════════════════════════════════════
    MuiPaper: {
        styleOverrides: {
            root: {
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-surface)',
                backgroundImage: 'none',
            },
            elevation1: {
                boxShadow: 'var(--shadow-sm)',
                border: '1px solid var(--color-border)',
            },
            outlined: {
                border: '1px solid var(--color-border)',
            },
        },
    },

    // ══════════════════════════════════════════════════════════════════════
    // TEXT FIELDS — Structural Bottom Border
    // ══════════════════════════════════════════════════════════════════════
    MuiTextField: {
        styleOverrides: {
            root: {
                '& .MuiOutlinedInput-root': {
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--color-surface-hover)',
                    transition: 'all var(--duration-fast) var(--ease-in-out)',
                    '& fieldset': {
                        borderColor: 'transparent',
                        borderBottomColor: 'var(--color-border)',
                        borderWidth: '0 0 1px 0',
                        borderRadius: 'var(--radius-sm) var(--radius-sm) 0 0',
                        transition: 'all var(--duration-fast) var(--ease-in-out)',
                    },
                    '&:hover fieldset': {
                        borderBottomColor: 'var(--color-text-secondary)',
                    },
                    '&.Mui-focused': {
                        backgroundColor: 'var(--color-surface)',
                    },
                    '&.Mui-focused fieldset': {
                        borderBottomColor: 'var(--color-primary)',
                        borderWidth: '0 0 2px 0',
                    },
                },
                '& .MuiInputLabel-root': {
                    fontSize: '0.875rem',
                    fontWeight: 500,
                    color: 'var(--color-text-secondary)',
                },
            },
        },
    },
    MuiOutlinedInput: {
        styleOverrides: {
            root: {
                borderRadius: 'var(--radius-sm)',
            },
        },
    },

    // ══════════════════════════════════════════════════════════════════════
    // CHIPS — Pill style
    // ══════════════════════════════════════════════════════════════════════
    MuiChip: {
        styleOverrides: {
            root: {
                borderRadius: 'var(--radius-full)',
                fontWeight: 600,
                fontSize: '0.7rem',
                letterSpacing: '0.02em',
                height: 26,
            },
            sizeSmall: {
                height: 22,
                fontSize: '0.65rem',
            },
        },
    },

    // ══════════════════════════════════════════════════════════════════════
    // TABLES — Clean Data Grids
    // ══════════════════════════════════════════════════════════════════════
    MuiTableContainer: {
        styleOverrides: {
            root: {
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                overflow: 'hidden',
                backgroundColor: 'var(--color-surface)',
            },
        },
    },
    MuiTableHead: {
        styleOverrides: {
            root: {
                '& .MuiTableCell-head': {
                    backgroundColor: 'var(--color-bg)',
                    color: 'var(--color-text-secondary)',
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 600,
                    fontSize: '0.7rem',
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase',
                    borderBottom: '1px solid var(--color-border)',
                    padding: '12px 16px',
                    whiteSpace: 'nowrap',
                },
            },
        },
    },
    MuiTableRow: {
        styleOverrides: {
            root: {
                transition: 'background-color var(--duration-fast) ease',
                '&:hover': {
                    backgroundColor: 'var(--color-surface-hover) !important',
                },
                '&:last-child td': { borderBottom: 0 },
            },
        },
    },
    MuiTableCell: {
        styleOverrides: {
            root: {
                borderBottom: '1px solid var(--color-border)',
                padding: '12px 16px',
                fontSize: '0.8125rem',
                color: 'var(--color-text-primary)'
            },
        },
    },
    MuiTablePagination: {
        styleOverrides: {
            root: {
                borderTop: '1px solid var(--color-border)',
            },
        },
    },

    // ══════════════════════════════════════════════════════════════════════
    // DIALOGS — Slide-up with backdrop blur
    // ══════════════════════════════════════════════════════════════════════
    MuiDialog: {
        styleOverrides: {
            paper: {
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-lg)',
                border: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-surface)'
            },
        },
    },
    MuiDialogTitle: {
        styleOverrides: {
            root: {
                fontSize: '1.25rem',
                fontWeight: 700,
                fontFamily: 'var(--font-display)',
                padding: 'var(--spacing-6) var(--spacing-6) var(--spacing-3)',
                letterSpacing: '-0.01em',
            },
        },
    },
    MuiDialogContent: {
        styleOverrides: {
            root: {
                padding: 'var(--spacing-2) var(--spacing-6) var(--spacing-4)',
            },
        },
    },
    MuiDialogActions: {
        styleOverrides: {
            root: {
                padding: 'var(--spacing-3) var(--spacing-6) var(--spacing-5)',
                gap: 'var(--spacing-2)',
                borderTop: '1px solid var(--color-border)',
            },
        },
    },
    MuiBackdrop: {
        styleOverrides: {
            root: {
                backgroundColor: 'rgba(9, 9, 11, 0.4)',
                backdropFilter: 'blur(8px)',
            },
        },
    },

    // ══════════════════════════════════════════════════════════════════════
    // DRAWER / SIDEBAR
    // ══════════════════════════════════════════════════════════════════════
    MuiDrawer: {
        styleOverrides: {
            paper: {
                borderRight: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-surface)',
                boxShadow: 'none',
            },
        },
    },

    // ══════════════════════════════════════════════════════════════════════
    // APP BAR
    // ══════════════════════════════════════════════════════════════════════
    MuiAppBar: {
        styleOverrides: {
            root: {
                boxShadow: 'var(--shadow-sm)',
                borderBottom: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-surface)',
                color: 'var(--color-text-primary)'
            },
        },
    },

    // ══════════════════════════════════════════════════════════════════════
    // TABS
    // ══════════════════════════════════════════════════════════════════════
    MuiTabs: {
        styleOverrides: {
            indicator: {
                height: 2,
                borderRadius: '2px 2px 0 0',
                backgroundColor: 'var(--color-text-primary)',
            },
        },
    },
    MuiTab: {
        styleOverrides: {
            root: {
                textTransform: 'none',
                fontWeight: 500,
                fontSize: '0.875rem',
                minHeight: 48,
                color: 'var(--color-text-secondary)',
                transition: 'color var(--duration-fast) ease',
                '&.Mui-selected': {
                    fontWeight: 600,
                    color: 'var(--color-text-primary)',
                },
                '&:hover': {
                    color: 'var(--color-text-primary)',
                    backgroundColor: 'var(--color-surface-hover)',
                },
            },
        },
    },

    // ══════════════════════════════════════════════════════════════════════
    // PROGRESS
    // ══════════════════════════════════════════════════════════════════════
    MuiLinearProgress: {
        styleOverrides: {
            root: {
                height: 4,
                borderRadius: 0,
                backgroundColor: 'var(--color-border)',
            },
            bar: {
                borderRadius: 0,
                backgroundColor: 'var(--color-text-primary)'
            },
        },
    },

    // ══════════════════════════════════════════════════════════════════════
    // LIST ITEMS
    // ══════════════════════════════════════════════════════════════════════
    MuiListItemButton: {
        styleOverrides: {
            root: {
                borderRadius: 'var(--radius-sm)',
                margin: '2px var(--spacing-2)',
                padding: 'var(--spacing-2) var(--spacing-3)',
                transition: 'all var(--duration-fast) ease',
                color: 'var(--color-text-secondary)',
                '&.Mui-selected': {
                    backgroundColor: 'var(--color-surface-hover)',
                    color: 'var(--color-text-primary)',
                    fontWeight: 500,
                    '&:hover': {
                        backgroundColor: 'var(--color-border)',
                    },
                },
                '&:hover': {
                    backgroundColor: 'var(--color-surface-hover)',
                    color: 'var(--color-text-primary)',
                },
            },
        },
    },

    // ══════════════════════════════════════════════════════════════════════
    // ALERTS
    // ══════════════════════════════════════════════════════════════════════
    MuiAlert: {
        styleOverrides: {
            root: {
                borderRadius: 'var(--radius-md)',
                fontSize: '0.875rem',
                fontWeight: 500,
                border: '1px solid',
            },
            standardError: {
                backgroundColor: 'var(--color-error-bg)',
                color: 'var(--color-error)',
                borderColor: '#FECACA' // red-200
            },
            standardSuccess: {
                backgroundColor: 'var(--color-success-bg)',
                color: 'var(--color-success)',
                borderColor: '#A7F3D0' // emerald-200
            },
            standardWarning: {
                backgroundColor: 'var(--color-warning-bg)',
                color: 'var(--color-warning)',
                borderColor: '#FDE68A' // amber-200
            },
            standardInfo: {
                backgroundColor: '#EFF6FF',
                color: '#2563EB',
                borderColor: '#BFDBFE'
            },
        },
    },

    // ══════════════════════════════════════════════════════════════════════
    // AVATAR
    // ══════════════════════════════════════════════════════════════════════
    MuiAvatar: {
        styleOverrides: {
            root: {
                fontWeight: 600,
                fontSize: '0.8125rem',
            },
        },
    },

    // ══════════════════════════════════════════════════════════════════════
    // ICON BUTTONS
    // ══════════════════════════════════════════════════════════════════════
    MuiIconButton: {
        styleOverrides: {
            root: {
                borderRadius: 'var(--radius-sm)',
                transition: 'all var(--duration-fast) ease',
            },
        },
    },

    // ══════════════════════════════════════════════════════════════════════
    // TOOLTIP
    // ══════════════════════════════════════════════════════════════════════
    MuiTooltip: {
        styleOverrides: {
            tooltip: {
                backgroundColor: 'var(--color-text-primary)',
                color: 'var(--color-bg)',
                fontSize: '0.75rem',
                fontFamily: 'var(--font-mono)',
                fontWeight: 500,
                borderRadius: 'var(--radius-sm)',
                padding: '4px 8px',
            },
            arrow: {
                color: 'var(--color-text-primary)',
            },
        },
    },

    // ══════════════════════════════════════════════════════════════════════
    // BADGE
    // ══════════════════════════════════════════════════════════════════════
    MuiBadge: {
        styleOverrides: {
            badge: {
                fontWeight: 600,
                fontSize: '0.65rem',
            },
        },
    },

    // ══════════════════════════════════════════════════════════════════════
    // SWITCH
    // ══════════════════════════════════════════════════════════════════════
    MuiSwitch: {
        styleOverrides: {
            root: {
                padding: 8,
            },
            track: {
                borderRadius: 12,
                opacity: 0.3,
            },
            thumb: {
                boxShadow: '0 1px 4px rgba(0,0,0,0.15)',
            },
        },
    },

    // ══════════════════════════════════════════════════════════════════════
    // PAGINATION
    // ══════════════════════════════════════════════════════════════════════
    MuiPaginationItem: {
        styleOverrides: {
            root: {
                borderRadius: 'var(--radius-sm)',
                fontWeight: 500,
                '&.Mui-selected': {
                    backgroundColor: 'var(--color-text-primary)',
                    color: 'var(--color-bg)',
                    '&:hover': {
                        backgroundColor: 'var(--color-text-secondary)',
                    },
                },
            },
        },
    },
};

export default components;
