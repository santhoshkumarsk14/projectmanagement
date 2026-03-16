/**
 * Construction ERP — Global Constants
 * 
 * Centralized configuration for statuses, categories, and business logic tokens.
 * Use these to ensure UI consistency across multiple pages and roles.
 */

export const STATUS_CONFIG = {
    // Project Statuses
    PROJECT: {
        PLANNED: { label: 'Planned', color: 'info.main', bg: 'info.lighter', hex: '#6366F1' },
        IN_PROGRESS: { label: 'In Progress', color: 'secondary.main', bg: 'secondary.lighter', hex: '#3B82F6' },
        ON_HOLD: { label: 'On Hold', color: 'warning.main', bg: 'warning.lighter', hex: '#F59E0B' },
        COMPLETED: { label: 'Completed', color: 'success.main', bg: 'success.lighter', hex: '#10B981' },
        CANCELLED: { label: 'Cancelled', color: 'error.main', bg: 'error.lighter', hex: '#EF4444' }
    },

    // Worker/Employee Statuses
    WORKER: {
        ACTIVE: { label: 'Active', color: 'success.main', bg: 'success.lighter' },
        ON_LEAVE: { label: 'On Leave', color: 'warning.main', bg: 'warning.lighter' },
        INACTIVE: { label: 'Inactive', color: 'text.disabled', bg: 'alpha.black4' },
        TERMINATED: { label: 'Terminated', color: 'error.main', bg: 'error.lighter' }
    },

    // Billing/Invoice Statuses
    BILLING: {
        DRAFT: { label: 'Draft', color: 'text.disabled', bg: 'alpha.black4' },
        SENT: { label: 'Sent', color: 'info.main', bg: 'info.lighter' },
        APPROVED: { label: 'Approved', color: 'success.main', bg: 'success.lighter' },
        PAID: { label: 'Paid', color: 'success.main', bg: 'success.lighter' },
        OVERDUE: { label: 'Overdue', color: 'error.main', bg: 'error.lighter' },
        PARTIAL: { label: 'Partial', color: 'warning.main', bg: 'warning.lighter' }
    },

    // Inventory Stock Statuses
    STOCK: {
        OK: { label: 'In Stock', color: 'success.main', bg: 'success.lighter' },
        LOW: { label: 'Low Stock', color: 'warning.main', bg: 'warning.lighter' },
        CRITICAL: { label: 'Critical', color: 'error.main', bg: 'error.lighter' }
    },

    // Material Request Statuses
    REQUEST: {
        PENDING: { label: 'Pending', color: 'warning.main', bg: 'warning.lighter' },
        APPROVED: { label: 'Approved', color: 'info.main', bg: 'info.lighter' },
        ORDERED: { label: 'Ordered', color: 'secondary.main', bg: 'secondary.lighter' },
        DELIVERED: { label: 'Delivered', color: 'success.main', bg: 'success.lighter' },
        REJECTED: { label: 'Rejected', color: 'error.main', bg: 'error.lighter' }
    },

    // Attendance Approval Statuses
    ATTENDANCE: {
        APPROVED: { label: 'Approved', color: 'success.main', bg: 'success.lighter' },
        PENDING: { label: 'Pending', color: 'warning.main', bg: 'warning.lighter' },
        NOT_LOGGED: { label: 'Not Logged', color: 'text.disabled', bg: 'alpha.black4' }
    }
};

/**
 * Common layout constants
 */
export const LAYOUT = {
    SIDEBAR_WIDTH: 264,
    COLLAPSED_WIDTH: 72,
    HEADER_HEIGHT: 72,
    DRAWER_Z_INDEX: 1200
};
