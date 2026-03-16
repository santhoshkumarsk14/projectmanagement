-- =============================================================================
-- V12: Enhance site_tasks with worker assignment and priority fields
-- =============================================================================

ALTER TABLE site_tasks
    ADD COLUMN assigned_to_user_id CHAR(36),
    ADD COLUMN assigned_by_user_id CHAR(36),
    ADD COLUMN supervisor_id CHAR(36),
    ADD COLUMN priority VARCHAR(10) DEFAULT 'MEDIUM',
    ADD COLUMN start_date DATE,
    ADD COLUMN completed_at DATETIME(6),
    ADD COLUMN notes VARCHAR(1000),
    ADD COLUMN completion_notes VARCHAR(1000);

CREATE INDEX idx_task_assigned_to ON site_tasks (assigned_to_user_id);
CREATE INDEX idx_task_supervisor ON site_tasks (supervisor_id);
