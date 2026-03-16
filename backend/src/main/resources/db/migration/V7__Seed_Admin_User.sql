-- =============================================================================
-- SEED DATA: ADMIN USER
-- =============================================================================
-- This migration creates an admin user for the system

-- 1. Create the admin user (tenant_id = system org)
-- Using fixed UUID for easy reference in user_roles
INSERT INTO users (id, tenant_id, email, password, first_name, last_name, phone, enabled, email_verified, is_deleted, created_at, updated_at) VALUES
('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000000', 'admin@constructionerp.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'System', 'Administrator', '+1234567890', TRUE, TRUE, FALSE, NOW(), NOW());

-- 2. Get the SUPER_ADMIN role id and assign to admin user
-- The role was created in V3 with UUID() so we need to find it
INSERT INTO user_roles (user_id, role_id)
SELECT '00000000-0000-0000-0000-000000000001', id
FROM roles 
WHERE tenant_id = '00000000-0000-0000-0000-000000000000' 
AND name = 'SUPER_ADMIN'
AND is_system_role = TRUE;
