-- =============================================================================
-- V10: Add Company Entity and company_id FK to projects/employees
-- =============================================================================

-- 1. Create companies table
CREATE TABLE IF NOT EXISTS companies (
    id CHAR(36) NOT NULL PRIMARY KEY,
    tenant_id CHAR(36) NOT NULL,
    name VARCHAR(200) NOT NULL,
    registration_number VARCHAR(100),
    address VARCHAR(500),
    phone VARCHAR(20),
    email VARCHAR(100),
    industry VARCHAR(200),
    organization_id CHAR(36) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    is_deleted BOOLEAN DEFAULT FALSE,
    deleted_at DATETIME(6),
    created_at DATETIME(6) NOT NULL,
    created_by VARCHAR(255),
    updated_at DATETIME(6),
    updated_by VARCHAR(255),
    INDEX idx_company_tenant (tenant_id),
    INDEX idx_company_org (organization_id),
    CONSTRAINT fk_company_org FOREIGN KEY (organization_id) REFERENCES organizations(id)
);

-- 2. Add company_id to projects (nullable for existing data)
ALTER TABLE projects ADD COLUMN company_id CHAR(36) NULL;
ALTER TABLE projects ADD INDEX idx_project_company (company_id);

-- 3. Add company_id to employees (nullable for existing data)
ALTER TABLE employees ADD COLUMN company_id CHAR(36) NULL;
ALTER TABLE employees ADD INDEX idx_employee_company (company_id);

-- 4. Create a default company for each existing organization
INSERT INTO companies (id, tenant_id, name, organization_id, is_active, is_deleted, created_at)
SELECT UUID(), o.id, CONCAT(o.name, ' - Default'), o.id, TRUE, FALSE, NOW()
FROM organizations o
WHERE o.id != '00000000-0000-0000-0000-000000000000';

-- 5. Assign existing projects to the default company of their tenant
UPDATE projects p
SET p.company_id = (
    SELECT c.id FROM companies c WHERE c.tenant_id = p.tenant_id LIMIT 1
)
WHERE p.company_id IS NULL;

-- 6. Assign existing employees to the default company of their tenant
UPDATE employees e
SET e.company_id = (
    SELECT c.id FROM companies c WHERE c.tenant_id = e.tenant_id LIMIT 1
)
WHERE e.company_id IS NULL;
