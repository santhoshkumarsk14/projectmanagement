-- V6__Add_Audit_Columns.sql
-- Add missing audit columns (created_by, updated_by) to tables that extend BaseEntity
-- This fixes schema validation errors

-- Add audit columns to employees table
ALTER TABLE employees ADD COLUMN created_by VARCHAR(100) NULL;
ALTER TABLE employees ADD COLUMN updated_by VARCHAR(100) NULL;

-- Add audit columns to projects table
ALTER TABLE projects ADD COLUMN created_by VARCHAR(100) NULL;
ALTER TABLE projects ADD COLUMN updated_by VARCHAR(100) NULL;

-- Add audit columns to organizations table
ALTER TABLE organizations ADD COLUMN created_by VARCHAR(100) NULL;
ALTER TABLE organizations ADD COLUMN updated_by VARCHAR(100) NULL;

-- Add audit columns to leave_types table
ALTER TABLE leave_types ADD COLUMN created_by VARCHAR(100) NULL;
ALTER TABLE leave_types ADD COLUMN updated_by VARCHAR(100) NULL;

-- Add audit columns to leave_requests table
ALTER TABLE leave_requests ADD COLUMN created_by VARCHAR(100) NULL;
ALTER TABLE leave_requests ADD COLUMN updated_by VARCHAR(100) NULL;

-- Add audit columns to inventory table
ALTER TABLE inventory ADD COLUMN created_by VARCHAR(100) NULL;
ALTER TABLE inventory ADD COLUMN updated_by VARCHAR(100) NULL;

-- Add audit columns to inventory_claims table
ALTER TABLE inventory_claims ADD COLUMN created_by VARCHAR(100) NULL;
ALTER TABLE inventory_claims ADD COLUMN updated_by VARCHAR(100) NULL;

-- Add audit columns to notifications table
ALTER TABLE notifications ADD COLUMN created_by VARCHAR(100) NULL;
ALTER TABLE notifications ADD COLUMN updated_by VARCHAR(100) NULL;

-- Add audit columns to notification_preferences table
ALTER TABLE notification_preferences ADD COLUMN created_by VARCHAR(100) NULL;
ALTER TABLE notification_preferences ADD COLUMN updated_by VARCHAR(100) NULL;

-- Add audit columns to roles table
ALTER TABLE roles ADD COLUMN created_by VARCHAR(100) NULL;
ALTER TABLE roles ADD COLUMN updated_by VARCHAR(100) NULL;
