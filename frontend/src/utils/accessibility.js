/**
 * Accessibility Utilities
 * WCAG 2.1 AA compliance helpers
 */

// Keyboard navigation helper
export const handleKeyboardNav = (event, callback) => {
    if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        callback(event);
    }
};

// Focus management
export const trapFocus = (element) => {
    const focusableElements = element.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    const handleTabKey = (e) => {
        if (e.key !== 'Tab') return;

        if (e.shiftKey) {
            if (document.activeElement === firstElement) {
                lastElement.focus();
                e.preventDefault();
            }
        } else {
            if (document.activeElement === lastElement) {
                firstElement.focus();
                e.preventDefault();
            }
        }
    };

    element.addEventListener('keydown', handleTabKey);
    return () => element.removeEventListener('keydown', handleTabKey);
};

// ARIA announcements
export const announce = (message, priority = 'polite') => {
    const announcer = document.getElementById('aria-live-announcer');
    if (announcer) {
        announcer.setAttribute('aria-live', priority);
        announcer.textContent = message;
        setTimeout(() => {
            announcer.textContent = '';
        }, 1000);
    }
};

// Create ARIA live region
export const createAriaLiveRegion = () => {
    if (!document.getElementById('aria-live-announcer')) {
        const announcer = document.createElement('div');
        announcer.id = 'aria-live-announcer';
        announcer.setAttribute('role', 'status');
        announcer.setAttribute('aria-live', 'polite');
        announcer.setAttribute('aria-atomic', 'true');
        announcer.style.position = 'absolute';
        announcer.style.left = '-10000px';
        announcer.style.width = '1px';
        announcer.style.height = '1px';
        announcer.style.overflow = 'hidden';
        document.body.appendChild(announcer);
    }
};

// Keyboard shortcuts
export const keyboardShortcuts = {
    ESCAPE: 'Escape',
    ENTER: 'Enter',
    SPACE: ' ',
    TAB: 'Tab',
    ARROW_UP: 'ArrowUp',
    ARROW_DOWN: 'ArrowDown',
    ARROW_LEFT: 'ArrowLeft',
    ARROW_RIGHT: 'ArrowRight',
    HOME: 'Home',
    END: 'End',
};

// Check if element is visible
export const isElementVisible = (element) => {
    return !!(
        element.offsetWidth ||
        element.offsetHeight ||
        element.getClientRects().length
    );
};

// Get accessible label
export const getAccessibleLabel = (element) => {
    return (
        element.getAttribute('aria-label') ||
        element.getAttribute('aria-labelledby') ||
        element.textContent ||
        element.getAttribute('title') ||
        element.getAttribute('placeholder')
    );
};

export default {
    handleKeyboardNav,
    trapFocus,
    announce,
    createAriaLiveRegion,
    keyboardShortcuts,
    isElementVisible,
    getAccessibleLabel,
};
