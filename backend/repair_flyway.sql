-- Clean up failed V20 migration
DELETE FROM construction_erp.flyway_schema_history WHERE version = '20' AND success = 0;

-- Drop tasks table if it exists (will be recreated by V20)
DROP TABLE IF EXISTS construction_erp.tasks;
