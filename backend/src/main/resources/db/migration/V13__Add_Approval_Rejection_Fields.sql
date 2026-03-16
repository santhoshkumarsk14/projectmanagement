-- =============================================================================
-- V13: Add approval/rejection fields for projects and invoices
-- =============================================================================

-- Add approval/rejection tracking fields to projects table
ALTER TABLE projects
    ADD COLUMN approved_by_id CHAR(36),
    ADD COLUMN rejected_by_id CHAR(36),
    ADD COLUMN rejection_reason TEXT;

-- Add approval/rejection tracking fields to invoices table  
ALTER TABLE invoices
    ADD COLUMN approved_by_id CHAR(36),
    ADD COLUMN approval_notes TEXT,
    ADD COLUMN rejected_by_id CHAR(36),
    ADD COLUMN rejection_reason TEXT;

-- Add foreign key constraints
ALTER TABLE projects
    ADD CONSTRAINT fk_project_approved_by FOREIGN KEY (approved_by_id) REFERENCES users(id),
    ADD CONSTRAINT fk_project_rejected_by FOREIGN KEY (rejected_by_id) REFERENCES users(id);

ALTER TABLE invoices
    ADD CONSTRAINT fk_invoice_approved_by FOREIGN KEY (approved_by_id) REFERENCES users(id),
    ADD CONSTRAINT fk_invoice_rejected_by FOREIGN KEY (rejected_by_id) REFERENCES users(id);

-- Add indexes for performance
CREATE INDEX idx_project_approved_by ON projects (approved_by_id);
CREATE INDEX idx_project_rejected_by ON projects (rejected_by_id);
CREATE INDEX idx_invoice_approved_by ON invoices (approved_by_id);
CREATE INDEX idx_invoice_rejected_by ON invoices (rejected_by_id);
