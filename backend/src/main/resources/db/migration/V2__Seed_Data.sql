-- =============================================================================
-- SEED DATA: SYSTEM PERMISSIONS
-- =============================================================================

INSERT INTO permissions (id, name, resource, action, description, category) VALUES
(UUID(), 'USER_CREATE', 'user', 'create', 'Create new users', 'USER_MANAGEMENT'),
(UUID(), 'USER_READ', 'user', 'read', 'View user profiles', 'USER_MANAGEMENT'),
(UUID(), 'USER_UPDATE', 'user', 'update', 'Update user information', 'USER_MANAGEMENT'),
(UUID(), 'USER_DELETE', 'user', 'delete', 'Deactivate/delete users', 'USER_MANAGEMENT'),
(UUID(), 'USER_ASSIGN_ROLE', 'user', 'assign_role', 'Assign roles to users', 'USER_MANAGEMENT'),
(UUID(), 'USER_VIEW_OWN', 'user', 'read:self', 'View own profile', 'USER_MANAGEMENT'),
(UUID(), 'USER_UPDATE_OWN', 'user', 'update:self', 'Update own profile', 'USER_MANAGEMENT'),

(UUID(), 'ROLE_CREATE', 'role', 'create', 'Create custom roles', 'ROLE_MANAGEMENT'),
(UUID(), 'ROLE_READ', 'role', 'read', 'View available roles', 'ROLE_MANAGEMENT'),
(UUID(), 'ROLE_UPDATE', 'role', 'update', 'Modify role definitions', 'ROLE_MANAGEMENT'),
(UUID(), 'ROLE_DELETE', 'role', 'delete', 'Delete custom roles', 'ROLE_MANAGEMENT'),
(UUID(), 'ROLE_ASSIGN_PERMISSION', 'role', 'assign_permission', 'Assign permissions to roles', 'ROLE_MANAGEMENT'),
(UUID(), 'ROLE_VIEW_ALL', 'role', 'read:all', 'View all roles including system roles', 'ROLE_MANAGEMENT'),

(UUID(), 'EMPLOYEE_CREATE', 'employee', 'create', 'Create employee records', 'EMPLOYEE_MANAGEMENT'),
(UUID(), 'EMPLOYEE_READ', 'employee', 'read', 'View employee profiles', 'EMPLOYEE_MANAGEMENT'),
(UUID(), 'EMPLOYEE_UPDATE', 'employee', 'update', 'Modify employee records', 'EMPLOYEE_MANAGEMENT'),
(UUID(), 'EMPLOYEE_DELETE', 'employee', 'delete', 'Terminate employees', 'EMPLOYEE_MANAGEMENT'),
(UUID(), 'EMPLOYEE_VIEW_DEPARTMENT', 'employee', 'read:department', 'View department employees', 'EMPLOYEE_MANAGEMENT'),
(UUID(), 'EMPLOYEE_VIEW_SELF', 'employee', 'read:self', 'View own employee record', 'EMPLOYEE_MANAGEMENT'),
(UUID(), 'EMPLOYEE_ASSIGN_MANAGER', 'employee', 'assign_manager', 'Assign reporting manager', 'EMPLOYEE_MANAGEMENT'),

(UUID(), 'LEAVE_CREATE', 'leave', 'create', 'Submit leave requests', 'LEAVE_MANAGEMENT'),
(UUID(), 'LEAVE_READ', 'leave', 'read', 'View leave requests', 'LEAVE_MANAGEMENT'),
(UUID(), 'LEAVE_UPDATE', 'leave', 'update', 'Modify leave requests', 'LEAVE_MANAGEMENT'),
(UUID(), 'LEAVE_DELETE', 'leave', 'delete', 'Cancel leave requests', 'LEAVE_MANAGEMENT'),
(UUID(), 'LEAVE_APPROVE', 'leave', 'approve', 'Approve leave requests', 'LEAVE_MANAGEMENT'),
(UUID(), 'LEAVE_REJECT', 'leave', 'reject', 'Reject leave requests', 'LEAVE_MANAGEMENT'),
(UUID(), 'LEAVE_VIEW_TEAM', 'leave', 'read:team', 'View team leave calendar', 'LEAVE_MANAGEMENT'),
(UUID(), 'LEAVE_VIEW_ALL', 'leave', 'read:all', 'View all leave requests', 'LEAVE_MANAGEMENT'),
(UUID(), 'LEAVE_CONFIGURE', 'leave', 'configure', 'Configure leave types and policies', 'LEAVE_MANAGEMENT'),

(UUID(), 'ATTENDANCE_CREATE', 'attendance', 'create', 'Record attendance (check-in/out)', 'ATTENDANCE'),
(UUID(), 'ATTENDANCE_READ', 'attendance', 'read', 'View attendance records', 'ATTENDANCE'),
(UUID(), 'ATTENDANCE_VIEW_TEAM', 'attendance', 'read:team', 'View team attendance', 'ATTENDANCE'),
(UUID(), 'ATTENDANCE_VIEW_ALL', 'attendance', 'read:all', 'View all attendance', 'ATTENDANCE'),
(UUID(), 'ATTENDANCE_APPROVE_OVERTIME', 'attendance', 'approve_overtime', 'Approve overtime claims', 'ATTENDANCE'),

(UUID(), 'INVENTORY_CREATE', 'inventory', 'create', 'Add inventory items', 'INVENTORY'),
(UUID(), 'INVENTORY_READ', 'inventory', 'read', 'View inventory list', 'INVENTORY'),
(UUID(), 'INVENTORY_UPDATE', 'inventory', 'update', 'Modify inventory items', 'INVENTORY'),
(UUID(), 'INVENTORY_DELETE', 'inventory', 'delete', 'Remove inventory items', 'INVENTORY'),
(UUID(), 'INVENTORY_CLAIM', 'inventory', 'claim', 'Claim/request inventory', 'INVENTORY'),
(UUID(), 'INVENTORY_CLAIM_APPROVE', 'inventory', 'approve_claim', 'Approve inventory claims', 'INVENTORY'),
(UUID(), 'INVENTORY_VIEW_PROJECT', 'inventory', 'read:project', 'View project-specific inventory', 'INVENTORY'),
(UUID(), 'INVENTORY_VIEW_ALL', 'inventory', 'read:all', 'View all inventory', 'INVENTORY'),

(UUID(), 'PROJECT_CREATE', 'project', 'create', 'Create new projects', 'PROJECTS'),
(UUID(), 'PROJECT_READ', 'project', 'read', 'View project details', 'PROJECTS'),
(UUID(), 'PROJECT_UPDATE', 'project', 'update', 'Modify project settings', 'PROJECTS'),
(UUID(), 'PROJECT_DELETE', 'project', 'delete', 'Archive/delete projects', 'PROJECTS'),
(UUID(), 'PROJECT_ASSIGN_WORKER', 'project', 'assign_worker', 'Assign workers to projects', 'PROJECTS'),
(UUID(), 'PROJECT_VIEW_OWN', 'project', 'read:self', 'View assigned projects', 'PROJECTS'),
(UUID(), 'PROJECT_VIEW_ALL', 'project', 'read:all', 'View all projects', 'PROJECTS'),

(UUID(), 'INVOICE_CREATE', 'invoice', 'create', 'Create invoices', 'BILLING'),
(UUID(), 'INVOICE_READ', 'invoice', 'read', 'View invoices', 'BILLING'),
(UUID(), 'INVOICE_UPDATE', 'invoice', 'update', 'Modify invoices', 'BILLING'),
(UUID(), 'INVOICE_DELETE', 'invoice', 'delete', 'Cancel invoices', 'BILLING'),
(UUID(), 'INVOICE_SEND', 'invoice', 'send', 'Send invoices to clients', 'BILLING'),
(UUID(), 'PAYMENT_CREATE', 'payment', 'create', 'Record payments', 'BILLING'),
(UUID(), 'PAYMENT_READ', 'payment', 'read', 'View payment records', 'BILLING'),
(UUID(), 'PAYMENT_APPROVE', 'payment', 'approve', 'Approve large payments', 'BILLING'),
(UUID(), 'BILLING_VIEW_ALL', 'billing', 'read:all', 'View all billing data', 'BILLING'),
(UUID(), 'PAYROLL_VIEW', 'payroll', 'read', 'View payroll summary', 'BILLING'),
(UUID(), 'PAYROLL_PROCESS', 'payroll', 'process', 'Execute payroll payments', 'BILLING'),
(UUID(), 'SALARY_EDIT', 'salary', 'edit', 'Edit worker base salary and structure', 'BILLING'),

(UUID(), 'REPORT_READ', 'report', 'read', 'View standard reports', 'REPORTS'),
(UUID(), 'REPORT_EXPORT', 'report', 'export', 'Export report data', 'REPORTS'),
(UUID(), 'REPORT_CREATE', 'report', 'create', 'Create custom reports', 'REPORTS'),
(UUID(), 'REPORT_VIEW_FINANCIAL', 'report', 'read:financial', 'View financial reports', 'REPORTS'),
(UUID(), 'REPORT_VIEW_HR', 'report', 'read:hr', 'View HR reports', 'REPORTS'),
(UUID(), 'REPORT_VIEW_PROJECT', 'report', 'read:project', 'View project reports', 'REPORTS'),

(UUID(), 'SETTINGS_READ', 'settings', 'read', 'View organization settings', 'SETTINGS'),
(UUID(), 'SETTINGS_UPDATE', 'settings', 'update', 'Modify settings', 'SETTINGS'),
(UUID(), 'SETTINGS_VIEW_ADVANCED', 'settings', 'read:advanced', 'View advanced configuration', 'SETTINGS'),
(UUID(), 'SETTINGS_MANAGE_INTEGRATIONS', 'settings', 'manage_integrations', 'Manage third-party integrations', 'SETTINGS'),

(UUID(), 'NOTIFICATION_READ', 'notification', 'read', 'View notifications', 'NOTIFICATIONS'),
(UUID(), 'NOTIFICATION_MANAGE_PREFERENCES', 'notification', 'manage_preferences', 'Manage notification preferences', 'NOTIFICATIONS'),
(UUID(), 'NOTIFICATION_SEND_BULK', 'notification', 'send_bulk', 'Send bulk notifications', 'NOTIFICATIONS');


-- =============================================================================
-- DEFAULT ROLES (System Roles applied to every tenant)
-- Note: Super Admin acts above tenant boundaries, so it''s hardcoded in DataLoader/Auth
-- =============================================================================

-- Roles are seeded in V3__Seed_System_Roles.sql which runs after this.
-- Role-permission assignments below will reference roles created in V3.
-- This section intentionally left as a no-op placeholder.
SELECT 1;


-- =============================================================================
-- ROLE TO PERMISSION MAPPINGS
-- Strict Separation of Duties Implementation
-- =============================================================================

-- ORG_ADMIN: Full tenant governance (Except system roles management)
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p
WHERE r.name = 'ORG_ADMIN' AND p.name NOT LIKE 'ROLE_%';

-- PROJECT_MANAGER: Strategic project control
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p
WHERE r.name = 'PROJECT_MANAGER' AND p.name IN (
    'PROJECT_CREATE', 'PROJECT_READ', 'PROJECT_UPDATE', 'PROJECT_ASSIGN_WORKER', 'PROJECT_VIEW_OWN', 'PROJECT_VIEW_ALL',
    'EMPLOYEE_READ', 'EMPLOYEE_VIEW_DEPARTMENT',
    'ATTENDANCE_READ', 'ATTENDANCE_VIEW_TEAM',
    'INVENTORY_READ', 'INVENTORY_VIEW_PROJECT', 'INVENTORY_CLAIM', 'INVENTORY_CLAIM_APPROVE',
    'REPORT_READ', 'REPORT_VIEW_PROJECT'
);

-- SITE_SUPERVISOR: Operational control
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p
WHERE r.name = 'SITE_SUPERVISOR' AND p.name IN (
    'PROJECT_READ', 'PROJECT_VIEW_OWN',
    'ATTENDANCE_CREATE', 'ATTENDANCE_READ', 'ATTENDANCE_VIEW_TEAM',
    'INVENTORY_CREATE', 'INVENTORY_READ', 'INVENTORY_UPDATE', 'INVENTORY_CLAIM', 'INVENTORY_VIEW_PROJECT'
);

-- ACCOUNTANT: Financial execution
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p
WHERE r.name = 'ACCOUNTANT' AND p.name IN (
    'INVOICE_CREATE', 'INVOICE_READ', 'INVOICE_UPDATE', 'INVOICE_SEND',
    'PAYMENT_CREATE', 'PAYMENT_READ', 'PAYMENT_APPROVE',
    'BILLING_VIEW_ALL', 
    'PAYROLL_PROCESS', 'PAYROLL_VIEW', -- Note: Can process, but cannot edit SALARY
    'REPORT_READ', 'REPORT_VIEW_FINANCIAL', 'REPORT_EXPORT'
);

-- HR_MANAGER: Workforce management
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p
WHERE r.name = 'HR_MANAGER' AND p.name IN (
    'EMPLOYEE_CREATE', 'EMPLOYEE_READ', 'EMPLOYEE_UPDATE', 'EMPLOYEE_DELETE', 'EMPLOYEE_VIEW_DEPARTMENT',
    'LEAVE_CREATE', 'LEAVE_READ', 'LEAVE_UPDATE', 'LEAVE_APPROVE', 'LEAVE_REJECT', 'LEAVE_VIEW_ALL', 'LEAVE_CONFIGURE',
    'ATTENDANCE_READ', 'ATTENDANCE_VIEW_ALL', 'ATTENDANCE_APPROVE_OVERTIME',
    'PAYROLL_VIEW', 'SALARY_EDIT', -- Note: Can edit salary structure, but cannot PROCESS payroll
    'REPORT_READ', 'REPORT_VIEW_HR', 'REPORT_EXPORT'
);

-- AUDITOR: Read-only access
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p
WHERE r.name = 'AUDITOR' AND p.name IN (
    'USER_READ', 'EMPLOYEE_READ', 'LEAVE_READ', 'ATTENDANCE_READ', 'INVENTORY_READ', 'PROJECT_READ',
    'INVOICE_READ', 'PAYMENT_READ', 'BILLING_VIEW_ALL', 'PAYROLL_VIEW', 'SETTINGS_READ',
    'REPORT_READ', 'REPORT_VIEW_FINANCIAL', 'REPORT_VIEW_HR', 'REPORT_VIEW_PROJECT', 'REPORT_EXPORT'
);

-- CLIENT_USER: External portal access
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p
WHERE r.name = 'CLIENT_USER' AND p.name IN (
    'PROJECT_READ', 'INVOICE_READ', 'PAYMENT_READ'
);

-- EMPLOYEE: Self-service
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p
WHERE r.name = 'EMPLOYEE' AND p.name IN (
    'USER_VIEW_OWN', 'USER_UPDATE_OWN', 'EMPLOYEE_VIEW_SELF',
    'LEAVE_CREATE', 'LEAVE_READ', 'ATTENDANCE_CREATE', 'ATTENDANCE_READ'
);
