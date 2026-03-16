-- =============================================================================
-- V9: Rename OWNER role to ORGANIZATION_OWNER
-- Also removes PRODUCT_OWNER references and ensures role consistency
-- =============================================================================

-- Rename OWNER → ORGANIZATION_OWNER in roles table
UPDATE roles SET name = 'ORGANIZATION_OWNER', description = 'Organization owner with full visibility and budget approvals'
WHERE name = 'OWNER';

-- Also update any user_roles references that might use the old role name
-- (The FK references role_id which is UUID, so no string changes needed there)

-- Update role_permissions if referencing by name anywhere
-- (Already handled by FK on role_id, but let's be safe)

-- Remove PRODUCT_OWNER role if it exists
DELETE FROM role_permissions WHERE role_id IN (SELECT id FROM roles WHERE name = 'PRODUCT_OWNER');
DELETE FROM user_roles WHERE role_id IN (SELECT id FROM roles WHERE name = 'PRODUCT_OWNER');
DELETE FROM roles WHERE name = 'PRODUCT_OWNER';

-- Remove AUDITOR role if it exists
DELETE FROM role_permissions WHERE role_id IN (SELECT id FROM roles WHERE name = 'AUDITOR');
DELETE FROM user_roles WHERE role_id IN (SELECT id FROM roles WHERE name = 'AUDITOR');
DELETE FROM roles WHERE name = 'AUDITOR';

-- Remove EMPLOYEE role if it exists (merged into WORKER)
DELETE FROM role_permissions WHERE role_id IN (SELECT id FROM roles WHERE name = 'EMPLOYEE');
DELETE FROM user_roles WHERE role_id IN (SELECT id FROM roles WHERE name = 'EMPLOYEE');
DELETE FROM roles WHERE name = 'EMPLOYEE';

-- Grant ORGANIZATION_OWNER all permissions (same as SUPER_ADMIN)
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.name = 'ORGANIZATION_OWNER';
