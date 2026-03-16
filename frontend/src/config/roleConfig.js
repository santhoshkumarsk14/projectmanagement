/**
 * Capability-Based Access Control Configuration
 * Maps capabilities to navigation menus and route protections.
 */

import {
    Dashboard, Business, AccountBalance, Inventory2,
    People, Receipt, Engineering, Handyman, Assessment,
    SettingsOutlined, Payments, Security, AdminPanelSettings,
    Assignment, AccessTime, LocationOn, CheckCircle, Description,
    RocketLaunch, Groups, Warning, Insights, Public, MonitorHeart,
    Task, RequestQuote, CorporateFare, Timeline
} from '@mui/icons-material';

// Capability-specific navigation menus
const CAPABILITY_MENUS = {
    // Platform
    PLATFORM: [
        { text: 'Dashboard', icon: Dashboard, path: '/platform/dashboard', category: 'General' },
        { text: 'Organizations', icon: Business, path: '/platform/tenants', category: 'Management' },
        { text: 'Billing & Plans', icon: AccountBalance, path: '/platform/billing', category: 'Financials' },
    ],
    // Strategic (Owner)
    STRATEGIC: [
        { text: 'Owner Dashboard', icon: Dashboard, path: '/app/owner/dashboard', category: 'General' },
        { text: 'All Projects', icon: Business, path: '/app/owner/projects', category: 'Core' },
        { text: 'Budget Approvals', icon: RequestQuote, path: '/app/owner/budget-approvals', category: 'Financial' },
        { text: 'Companies', icon: CorporateFare, path: '/app/owner/companies', category: 'Management' },
        { text: 'Reports', icon: Assessment, path: '/app/owner/reports', category: 'Financial' },
        
    ],
    // Admin
    ADMIN: [
        { text: 'Admin Console', icon: Dashboard, path: '/app/admin/dashboard', category: 'General' },
        { text: 'Projects', icon: Business, path: '/app/admin/projects', category: 'Core' },
        { text: 'Users', icon: People, path: '/app/admin/users', category: 'Management' },
        { text: 'Clients', icon: People, path: '/app/admin/clients', category: 'Core' },
        { text: 'Inventory', icon: Inventory2, path: '/app/admin/inventory', category: 'Operations' },
        { text: 'Invoices', icon: Receipt, path: '/app/admin/invoices', category: 'Financial' },
        { text: 'Attendance', icon: AccessTime, path: '/app/admin/attendance', category: 'Workforce' },
        { text: 'Daily Logs', icon: Description, path: '/app/admin/daily-logs', category: 'Operations' },
        { text: 'Reports', icon: Assessment, path: '/app/admin/reports', category: 'Financial' },
        { text: 'Companies', icon: CorporateFare, path: '/app/admin/companies', category: 'Management' },
        { text: 'Settings', icon: SettingsOutlined, path: '/app/admin/settings', category: 'Admin' },
        { text: 'My Payslips', icon: Payments, path: '/app/admin/payslips', category: 'Self Service' },
    ],
    // Delivery (Manager)
    DELIVERY: [
        { text: 'Manager Dashboard', icon: Dashboard, path: '/app/manager/dashboard', category: 'General' },
        { text: 'Projects', icon: Business, path: '/app/manager/projects', category: 'Core' },
        { text: 'Worker Deployment', icon: People, path: '/app/manager/workers', category: 'Workforce' },
        { text: 'Attendance', icon: AccessTime, path: '/app/manager/attendance', category: 'Workforce' },
        { text: 'Clients', icon: People, path: '/app/manager/clients', category: 'Core' },
        { text: 'Subcontractors', icon: Handyman, path: '/app/manager/subcontractors', category: 'Operations' },
        { text: 'Task Assignment', icon: Task, path: '/app/manager/tasks', category: 'Operations' },
        { text: 'Daily Logs', icon: Description, path: '/app/manager/daily-logs', category: 'Operations' },
        { text: 'Budget Requests', icon: RequestQuote, path: '/app/manager/budget-requests', category: 'Financial' },
        { text: 'My Payslips', icon: Payments, path: '/app/manager/payslips', category: 'Self Service' },
    ],
    // Field Ops (Supervisor)
    FIELD_OPS: [
        { text: 'Site Dashboard', icon: Dashboard, path: '/app/supervisor/dashboard', category: 'General' },
        { text: 'Site Attendance', icon: AccessTime, path: '/app/supervisor/attendance', category: 'Workforce' },
        { text: 'Daily Tasks', icon: Task, path: '/app/supervisor/tasks', category: 'Operations' },
        { text: 'Daily Logs', icon: Description, path: '/app/supervisor/daily-logs', category: 'Operations' },
        { text: 'Inventory', icon: Inventory2, path: '/app/supervisor/inventory', category: 'Operations' },
        { text: 'My Payslips', icon: Payments, path: '/app/supervisor/payslips', category: 'Self Service' },
    ],
    // Finance (Accountant)
    FINANCE: [
        { text: 'Accounts Dashboard', icon: Dashboard, path: '/app/accountant/dashboard', category: 'General' },
        { text: 'Invoices & Billing', icon: Receipt, path: '/app/accountant/invoices', category: 'Financial' },
        { text: 'Payroll', icon: Payments, path: '/app/accountant/payroll', category: 'Financial' },
        { text: 'Budget Tasks', icon: RequestQuote, path: '/app/accountant/budget-tasks', category: 'Financial' },
        { text: 'Reports', icon: Assessment, path: '/app/accountant/reports', category: 'Financial' },
        { text: 'My Payslips', icon: Payments, path: '/app/accountant/payslips', category: 'Self Service' },
    ],
    // HR
    HR: [
        { text: 'HR Dashboard', icon: Dashboard, path: '/app/hr/dashboard', category: 'General' },
        { text: 'Workers / Employees', icon: People, path: '/app/hr/workers', category: 'Workforce' },
        { text: 'Attendance Audits', icon: AccessTime, path: '/app/hr/attendance', category: 'Workforce' },
        { text: 'Salary Management', icon: Payments, path: '/app/hr/salary', category: 'Financial' },
        { text: 'My Payslips', icon: Payments, path: '/app/hr/payslips', category: 'Self Service' },
    ],
    // Worker
    WORKER: [
        { text: 'My Dashboard', icon: Dashboard, path: '/worker/dashboard', category: 'General' },
        { text: 'My Attendance', icon: LocationOn, path: '/worker/attendance', category: 'Self Service' },
        { text: 'My Tasks', icon: Task, path: '/worker/tasks', category: 'Self Service' },
        { text: 'My Payslips', icon: Payments, path: '/worker/payslips', category: 'Self Service' },
    ],
    // Client
    CLIENT: [
        { text: 'Client Portal', icon: Dashboard, path: '/client/dashboard', category: 'General' },
        { text: 'My Projects', icon: Business, path: '/client/projects', category: 'Core' },
        { text: 'Invoices', icon: Receipt, path: '/client/invoices', category: 'Financial' },
        { text: 'Milestones', icon: Timeline, path: '/client/milestones', category: 'Core' },
    ]
};

export const getMenuItemsForUser = (hasCapability) => {
    if (!hasCapability) return [];

    if (hasCapability('TENANT_CREATE')) return CAPABILITY_MENUS.PLATFORM;
    if (hasCapability('PROJECT_APPROVE')) return CAPABILITY_MENUS.STRATEGIC;
    if (hasCapability('USER_CREATE')) return CAPABILITY_MENUS.ADMIN;
    if (hasCapability('WORKER_ASSIGN')) return CAPABILITY_MENUS.DELIVERY;
    if (hasCapability('DAILY_LOG_UPLOAD')) return CAPABILITY_MENUS.FIELD_OPS;
    if (hasCapability('BUDGET_DISBURSE')) return CAPABILITY_MENUS.FINANCE;
    if (hasCapability('WORKER_PROFILE_CREATE')) return CAPABILITY_MENUS.HR;
    if (hasCapability('TASK_UPDATE_PROGRESS') && !hasCapability('PROJECT_VIEW_OPERATIONAL')) return CAPABILITY_MENUS.WORKER;
    if (hasCapability('PROJECT_VIEW_EXTERNAL')) return CAPABILITY_MENUS.CLIENT;

    return [];
};

export const isRouteAllowedForUser = (hasCapability, path) => {
    if (!hasCapability) return false;

    // Explicit path prefixes mapped roughly to their primary actor capability requirements
    // Platform routing
    if (path.startsWith('/platform/') && hasCapability('TENANT_CREATE')) return true;

    // Core tenant routing
    if (path.startsWith('/app/owner/') && hasCapability('PROJECT_APPROVE')) return true;
    if (path.startsWith('/app/admin/') && hasCapability('USER_CREATE')) return true;
    if (path.startsWith('/app/manager/') && hasCapability('WORKER_ASSIGN')) return true;
    if (path.startsWith('/app/supervisor/') && hasCapability('DAILY_LOG_UPLOAD')) return true;
    if (path.startsWith('/app/accountant/') && hasCapability('BUDGET_DISBURSE')) return true;
    if (path.startsWith('/app/hr/') && hasCapability('WORKER_PROFILE_CREATE')) return true;

    // External and worker
    if (path.startsWith('/worker/') && hasCapability('TASK_UPDATE_PROGRESS')) return true;
    if (path.startsWith('/client/') && hasCapability('PROJECT_VIEW_EXTERNAL')) return true;

    // Shared / fallback routes
    const sharedPaths = ['/dashboard', '/settings', '/profile', '/login', '/'];
    if (sharedPaths.some(p => path === p || path.startsWith(p + '/'))) return true;

    return false;
};

export const getDashboardType = (hasCapability) => {
    if (!hasCapability) return 'employee';
    if (hasCapability('TENANT_CREATE')) return 'superAdmin';
    if (hasCapability('PROJECT_APPROVE')) return 'owner';
    if (hasCapability('USER_CREATE')) return 'admin';
    if (hasCapability('WORKER_ASSIGN')) return 'manager';
    if (hasCapability('DAILY_LOG_UPLOAD')) return 'siteManager';
    if (hasCapability('BUDGET_DISBURSE')) return 'accounts';
    if (hasCapability('WORKER_PROFILE_CREATE')) return 'hr';
    if (hasCapability('PROJECT_VIEW_EXTERNAL')) return 'client';
    return 'employee';
};

/**
 * Maps actions to specific capabilities for UI rendering checks.
 */
export const ACTION_CAPABILITIES = {
    PROJECT_CREATE: 'PROJECT_CREATE',
    PROJECT_EDIT: 'PROJECT_UPDATE',
    PROJECT_DELETE: 'PROJECT_CLOSE',
    // Using an array for multiple OR capabilities
    PROJECT_VIEW: ['PROJECT_VIEW_STRATEGIC', 'PROJECT_VIEW_OPERATIONAL', 'PROJECT_VIEW_EXTERNAL'],

    INVOICE_CREATE: 'INVOICE_CREATE',
    INVOICE_PAYMENT: 'INVOICE_RECORD_PAYMENT',
    INVOICE_VIEW: ['INVOICE_VIEW_SUMMARY', 'INVOICE_CREATE'],

    BUDGET_REQUEST: 'BUDGET_REQUEST_CREATE',
    BUDGET_APPROVE: 'BUDGET_REQUEST_APPROVE',
    BUDGET_DISBURSE: 'BUDGET_DISBURSE',

    WORKER_CREATE: 'WORKER_PROFILE_CREATE',
    WORKER_EDIT: 'WORKER_PROFILE_EDIT',
    WORKER_DELETE: 'WORKER_DEACTIVATE',
    WORKER_VIEW: ['WORKER_VIEW_FULL', 'WORKER_ASSIGN'],

    SALARY_EDIT: 'WORKER_SET_SALARY',
    PAYROLL_PROCESS: 'PAYROLL_PROCESS',
    PAYROLL_VIEW: ['PAYROLL_VIEW', 'PAYROLL_VIEW_SUMMARY'],

    COMPANY_MANAGE: 'COMPANY_CONFIGURE',
    COMPANY_VIEW: 'COMPANY_CONFIGURE',

    USER_MANAGE: 'USER_CREATE',
    SETTINGS_MANAGE: 'SETTINGS_MANAGE',
};

export const canPerform = (hasCapability, action) => {
    if (!hasCapability || !action) return false;
    const requiredCap = ACTION_CAPABILITIES[action];

    if (!requiredCap) return false;

    if (Array.isArray(requiredCap)) {
        return requiredCap.some(cap => hasCapability(cap));
    }

    return hasCapability(requiredCap);
};

export default { getMenuItemsForUser, isRouteAllowedForUser, getDashboardType, ACTION_CAPABILITIES, canPerform };
