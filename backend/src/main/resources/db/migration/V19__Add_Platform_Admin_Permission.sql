-- =============================================
-- V19: Add Platform Admin Access Permission
-- =============================================
-- Adds the PLATFORM_ADMIN_ACCESS capability/permission
-- required for accessing Super Admin platform endpoints
-- =============================================

-- Add Platform Admin Access permission
INSERT INTO permissions (id, name, resource, action, description, category) VALUES
(UUID(), 'PLATFORM_ADMIN_ACCESS', 'platform', 'admin_access', 'Access to platform administration features', 'PLATFORM_MANAGEMENT');

-- Assign this permission to SUPER_ADMIN role
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.name = 'SUPER_ADMIN'
  AND p.name = 'PLATFORM_ADMIN_ACCESS'
  AND NOT EXISTS (
    SELECT 1 FROM role_permissions rp2
    WHERE rp2.role_id = r.id AND rp2.permission_id = p.id
  );
