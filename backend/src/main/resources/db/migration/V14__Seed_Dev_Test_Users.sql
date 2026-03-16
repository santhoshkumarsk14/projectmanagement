-- =============================================================================
-- SEED DATA: DEV TEST USERS
-- Password for all: 'dev'  (BCrypt hash below)
-- $2b$10$vwuGIKdTu2hsrzD2DK6zN.1NmxPV0QTW293R7MVKM/mrJUpAwEmPa
-- =============================================================================

-- Insert all dev test users under the system tenant
INSERT IGNORE INTO users (id, tenant_id, email, password, first_name, last_name, enabled, email_verified, is_deleted, status, created_at)
VALUES
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000000',
   'super@test.com',      '$2b$10$vwuGIKdTu2hsrzD2DK6zN.1NmxPV0QTW293R7MVKM/mrJUpAwEmPa',
   'Super', 'Admin', TRUE, TRUE, FALSE, 'ACTIVE', NOW()),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000000',
   'owner@test.com',      '$2b$10$vwuGIKdTu2hsrzD2DK6zN.1NmxPV0QTW293R7MVKM/mrJUpAwEmPa',
   'Org', 'Owner', TRUE, TRUE, FALSE, 'ACTIVE', NOW()),
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000000',
   'admin@test.com',      '$2b$10$vwuGIKdTu2hsrzD2DK6zN.1NmxPV0QTW293R7MVKM/mrJUpAwEmPa',
   'Org', 'Admin', TRUE, TRUE, FALSE, 'ACTIVE', NOW()),
  ('10000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000000',
   'manager@test.com',    '$2b$10$vwuGIKdTu2hsrzD2DK6zN.1NmxPV0QTW293R7MVKM/mrJUpAwEmPa',
   'Project', 'Manager', TRUE, TRUE, FALSE, 'ACTIVE', NOW()),
  ('10000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000000',
   'supervisor@test.com', '$2b$10$vwuGIKdTu2hsrzD2DK6zN.1NmxPV0QTW293R7MVKM/mrJUpAwEmPa',
   'Site', 'Supervisor', TRUE, TRUE, FALSE, 'ACTIVE', NOW()),
  ('10000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000000',
   'accountant@test.com', '$2b$10$vwuGIKdTu2hsrzD2DK6zN.1NmxPV0QTW293R7MVKM/mrJUpAwEmPa',
   'Test', 'Accountant', TRUE, TRUE, FALSE, 'ACTIVE', NOW()),
  ('10000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000000',
   'hr@test.com',         '$2b$10$vwuGIKdTu2hsrzD2DK6zN.1NmxPV0QTW293R7MVKM/mrJUpAwEmPa',
   'HR', 'Manager', TRUE, TRUE, FALSE, 'ACTIVE', NOW()),
  ('10000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000000',
   'worker@test.com',     '$2b$10$vwuGIKdTu2hsrzD2DK6zN.1NmxPV0QTW293R7MVKM/mrJUpAwEmPa',
   'Test', 'Worker', TRUE, TRUE, FALSE, 'ACTIVE', NOW()),
  ('10000000-0000-0000-0000-000000000009', '00000000-0000-0000-0000-000000000000',
   'client@test.com',     '$2b$10$vwuGIKdTu2hsrzD2DK6zN.1NmxPV0QTW293R7MVKM/mrJUpAwEmPa',
   'Test', 'Client', TRUE, TRUE, FALSE, 'ACTIVE', NOW());

-- Assign roles to dev users
INSERT IGNORE INTO user_roles (user_id, role_id)
SELECT '10000000-0000-0000-0000-000000000001', id FROM roles
WHERE name = 'SUPER_ADMIN' AND is_system_role = TRUE AND tenant_id = '00000000-0000-0000-0000-000000000000';

INSERT IGNORE INTO user_roles (user_id, role_id)
SELECT '10000000-0000-0000-0000-000000000002', id FROM roles
WHERE name = 'ORGANIZATION_OWNER' AND is_system_role = TRUE AND tenant_id = '00000000-0000-0000-0000-000000000000';

INSERT IGNORE INTO user_roles (user_id, role_id)
SELECT '10000000-0000-0000-0000-000000000003', id FROM roles
WHERE name = 'ORG_ADMIN' AND is_system_role = TRUE AND tenant_id = '00000000-0000-0000-0000-000000000000';

INSERT IGNORE INTO user_roles (user_id, role_id)
SELECT '10000000-0000-0000-0000-000000000004', id FROM roles
WHERE name = 'PROJECT_MANAGER' AND is_system_role = TRUE AND tenant_id = '00000000-0000-0000-0000-000000000000';

INSERT IGNORE INTO user_roles (user_id, role_id)
SELECT '10000000-0000-0000-0000-000000000005', id FROM roles
WHERE name = 'SITE_SUPERVISOR' AND is_system_role = TRUE AND tenant_id = '00000000-0000-0000-0000-000000000000';

INSERT IGNORE INTO user_roles (user_id, role_id)
SELECT '10000000-0000-0000-0000-000000000006', id FROM roles
WHERE name = 'ACCOUNTANT' AND is_system_role = TRUE AND tenant_id = '00000000-0000-0000-0000-000000000000';

INSERT IGNORE INTO user_roles (user_id, role_id)
SELECT '10000000-0000-0000-0000-000000000007', id FROM roles
WHERE name = 'HR_MANAGER' AND is_system_role = TRUE AND tenant_id = '00000000-0000-0000-0000-000000000000';

INSERT IGNORE INTO user_roles (user_id, role_id)
SELECT '10000000-0000-0000-0000-000000000008', id FROM roles
WHERE name = 'WORKER' AND is_system_role = TRUE AND tenant_id = '00000000-0000-0000-0000-000000000000';

INSERT IGNORE INTO user_roles (user_id, role_id)
SELECT '10000000-0000-0000-0000-000000000009', id FROM roles
WHERE name = 'CLIENT_USER' AND is_system_role = TRUE AND tenant_id = '00000000-0000-0000-0000-000000000000';
