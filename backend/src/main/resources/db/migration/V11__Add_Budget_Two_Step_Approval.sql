-- =============================================================================
-- V11: Add two-step budget approval columns
-- =============================================================================

ALTER TABLE budget_modification_requests
    ADD COLUMN exceeds_allocated_budget BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN owner_approved_at DATETIME(6),
    ADD COLUMN accountant_id CHAR(36),
    ADD COLUMN accountant_notes VARCHAR(1000),
    ADD COLUMN accountant_processed_at DATETIME(6);

-- Migrate existing PENDING status to PENDING_OWNER_APPROVAL
UPDATE budget_modification_requests SET status = 'PENDING_OWNER_APPROVAL' WHERE status = 'PENDING';
UPDATE budget_modification_requests SET status = 'PENDING_DISBURSEMENT' WHERE status = 'APPROVED';
UPDATE budget_modification_requests SET status = 'OWNER_REJECTED' WHERE status = 'REJECTED';

-- Widen status column for new enum values
ALTER TABLE budget_modification_requests MODIFY COLUMN status VARCHAR(30) NOT NULL;
