-- =============================================================================
-- MIGRATION: V8 - Add Tenant Lifecycle Fields
-- =============================================================================

-- 1. Add Status and Date fields to Organizations
ALTER TABLE organizations 
ADD COLUMN status VARCHAR(30) DEFAULT 'ACTIVE',
ADD COLUMN trial_ends_at TIMESTAMP,
ADD COLUMN grace_period_ends_at TIMESTAMP;

-- 2. Add Status to Users
ALTER TABLE users
ADD COLUMN status VARCHAR(20) DEFAULT 'ACTIVE';

-- 3. Create activation_tokens table
CREATE TABLE activation_tokens (
    id VARCHAR(36) PRIMARY KEY,
    tenant_id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    token VARCHAR(100) NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    is_used BOOLEAN NOT NULL DEFAULT FALSE,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT fk_activation_token_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);
CREATE INDEX idx_activation_token ON activation_tokens(token);

-- 4. Create tenant_audit_logs table
CREATE TABLE tenant_audit_logs (
    id VARCHAR(36) PRIMARY KEY,
    tenant_id VARCHAR(36) NOT NULL,
    performed_by VARCHAR(100),
    action_type VARCHAR(50) NOT NULL,
    old_value TEXT,
    new_value TEXT,
    timestamp TIMESTAMP NOT NULL,
    ip_address VARCHAR(50),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL,
    version BIGINT NOT NULL DEFAULT 0
);
CREATE INDEX idx_audit_tenant_id ON tenant_audit_logs(tenant_id);
