-- V16: Add missing columns to roles table
-- Role entity extends BaseEntity which requires deleted_at
-- Role entity also defines level, is_active, and parent_role_id fields

ALTER TABLE roles ADD COLUMN deleted_at DATETIME NULL;
ALTER TABLE roles ADD COLUMN `level` INT DEFAULT 5;
ALTER TABLE roles ADD COLUMN is_active TINYINT(1) DEFAULT 1;
ALTER TABLE roles ADD COLUMN parent_role_id CHAR(36) NULL;

-- Add foreign key for parent_role_id (self-referencing for role hierarchy)
ALTER TABLE roles ADD CONSTRAINT fk_roles_parent_role
    FOREIGN KEY (parent_role_id) REFERENCES roles(id) ON DELETE SET NULL;
