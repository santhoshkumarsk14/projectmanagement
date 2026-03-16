-- =============================================================================
-- SEED DATA: SYSTEM ROLES
-- =============================================================================

-- 1. Create System Organization
INSERT INTO organizations (id, name, country, is_active) VALUES
('00000000-0000-0000-0000-000000000000', 'System platform', 'SINGAPORE', TRUE);

-- 2. Create System Roles
INSERT INTO roles (id, tenant_id, name, description, is_system_role) VALUES
(UUID(), '00000000-0000-0000-0000-000000000000', 'SUPER_ADMIN', 'Platform owner with system-wide access', TRUE),
(UUID(), '00000000-0000-0000-0000-000000000000', 'OWNER', 'Organization owner with full org access', TRUE),
(UUID(), '00000000-0000-0000-0000-000000000000', 'ORG_ADMIN', 'Administrative functions', TRUE),
(UUID(), '00000000-0000-0000-0000-000000000000', 'PROJECT_MANAGER', 'Project oversight and management', TRUE),
(UUID(), '00000000-0000-0000-0000-000000000000', 'HR_MANAGER', 'Human Resources and Employee management', TRUE),
(UUID(), '00000000-0000-0000-0000-000000000000', 'ACCOUNTANT', 'Financial and billing operations', TRUE),
(UUID(), '00000000-0000-0000-0000-000000000000', 'SITE_SUPERVISOR', 'Field operations management', TRUE),
(UUID(), '00000000-0000-0000-0000-000000000000', 'WORKER', 'Basic self-service access', TRUE),
(UUID(), '00000000-0000-0000-0000-000000000000', 'CLIENT_USER', 'External limited access', TRUE);

-- 3. Assign Permissions to Roles (Example: SUPER_ADMIN gets everything)
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.name = 'SUPER_ADMIN';

-- 4. Assign specific permissions to other roles (Basic seeding)
-- OWNER gets everything too
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.name = 'OWNER';
