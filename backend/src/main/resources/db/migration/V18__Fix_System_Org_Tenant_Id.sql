-- =============================================
-- V18: Fix System Organization tenant_id
-- =============================================
-- V3 seed inserted the System platform org without setting tenant_id,
-- causing it to default to empty string ''.
-- Hibernate fails to parse '' as a UUID → InvalidDataAccessApiUsageException.
-- This migration permanently sets the system org's tenant_id to the
-- well-known system UUID (all zeros).
-- =============================================

UPDATE organizations
SET tenant_id = '00000000-0000-0000-0000-000000000000'
WHERE tenant_id = ''
   OR tenant_id IS NULL;
