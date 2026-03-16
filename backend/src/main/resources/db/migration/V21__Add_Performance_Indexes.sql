-- ============================================================================
-- V21: Add missing performance indexes for tables created in V5
-- V5 (Billing_Schema_Update) created ~25 tables with only primary keys.
-- This migration adds indexes for tenant isolation, foreign keys, and
-- commonly filtered columns to prevent full-table scans.
-- NOTE: Uses CREATE INDEX ... IF NOT EXISTS (MySQL 8.0.29+) for idempotency
-- ============================================================================

-- Helper: MySQL 8.0+ supports IF NOT EXISTS on CREATE INDEX
-- For safety, each index is wrapped in a procedure call

DROP PROCEDURE IF EXISTS create_index_if_not_exists;

DELIMITER //
CREATE PROCEDURE create_index_if_not_exists(
    IN p_table VARCHAR(128),
    IN p_index VARCHAR(128),
    IN p_columns VARCHAR(512)
)
BEGIN
    DECLARE col_count INT DEFAULT 0;
    DECLARE idx_exists INT DEFAULT 0;
    DECLARE tbl_exists INT DEFAULT 0;

    -- Check table exists
    SELECT COUNT(*) INTO tbl_exists FROM INFORMATION_SCHEMA.TABLES
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = p_table;

    IF tbl_exists = 0 THEN
        -- Table doesn't exist, skip silently
        SET @dummy = 0;
    ELSE
        -- Check index already exists
        SELECT COUNT(*) INTO idx_exists FROM INFORMATION_SCHEMA.STATISTICS
        WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = p_table
        AND INDEX_NAME = p_index;

        IF idx_exists = 0 THEN
            -- Verify first column exists (handles single-col and compound indexes)
            SET @first_col = TRIM(SUBSTRING_INDEX(p_columns, ',', 1));
            SELECT COUNT(*) INTO col_count FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_SCHEMA = DATABASE()
            AND TABLE_NAME = p_table
            AND COLUMN_NAME = @first_col;

            IF col_count > 0 THEN
                SET @sql = CONCAT('CREATE INDEX `', p_index, '` ON `', p_table, '` (', p_columns, ')');
                PREPARE stmt FROM @sql;
                EXECUTE stmt;
                DEALLOCATE PREPARE stmt;
            END IF;
        END IF;
    END IF;
END //
DELIMITER ;

-- INVOICES
CALL create_index_if_not_exists('invoices', 'idx_invoice_tenant', 'tenant_id');
CALL create_index_if_not_exists('invoices', 'idx_invoice_status', 'status');
CALL create_index_if_not_exists('invoices', 'idx_invoice_client', 'client_id');
CALL create_index_if_not_exists('invoices', 'idx_invoice_billing', 'billing_id');
CALL create_index_if_not_exists('invoices', 'idx_invoice_date', 'invoice_date');
CALL create_index_if_not_exists('invoices', 'idx_invoice_due_date', 'due_date');
CALL create_index_if_not_exists('invoices', 'idx_invoice_tenant_status', 'tenant_id, status');

-- WORKERS
CALL create_index_if_not_exists('workers', 'idx_worker_tenant', 'tenant_id');
CALL create_index_if_not_exists('workers', 'idx_worker_status', 'status');
CALL create_index_if_not_exists('workers', 'idx_worker_category', 'category_id');
CALL create_index_if_not_exists('workers', 'idx_worker_tenant_status', 'tenant_id, status');

-- ATTENDANCE RECORDS
CALL create_index_if_not_exists('attendance_records', 'idx_attendance_tenant', 'tenant_id');
CALL create_index_if_not_exists('attendance_records', 'idx_attendance_project', 'project_id');
CALL create_index_if_not_exists('attendance_records', 'idx_attendance_worker', 'worker_id');
CALL create_index_if_not_exists('attendance_records', 'idx_attendance_date', 'attendance_date');
CALL create_index_if_not_exists('attendance_records', 'idx_attendance_status', 'approval_status');
CALL create_index_if_not_exists('attendance_records', 'idx_attendance_entered_by', 'entered_by');
CALL create_index_if_not_exists('attendance_records', 'idx_attendance_tenant_date', 'tenant_id, attendance_date');
CALL create_index_if_not_exists('attendance_records', 'idx_attendance_project_date', 'project_id, attendance_date');
CALL create_index_if_not_exists('attendance_records', 'idx_attendance_worker_date', 'worker_id, attendance_date');

-- EXPENSES
CALL create_index_if_not_exists('expenses', 'idx_expense_tenant', 'tenant_id');
CALL create_index_if_not_exists('expenses', 'idx_expense_project', 'project_id');
CALL create_index_if_not_exists('expenses', 'idx_expense_budget', 'budget_id');
CALL create_index_if_not_exists('expenses', 'idx_expense_date', 'expense_date');
CALL create_index_if_not_exists('expenses', 'idx_expense_approved', 'approved');
CALL create_index_if_not_exists('expenses', 'idx_expense_tenant_project', 'tenant_id, project_id');

-- BUDGETS
CALL create_index_if_not_exists('budgets', 'idx_budget_tenant', 'tenant_id');
CALL create_index_if_not_exists('budgets', 'idx_budget_project', 'project_id');
CALL create_index_if_not_exists('budgets', 'idx_budget_tenant_project', 'tenant_id, project_id');

-- PAYROLLS
CALL create_index_if_not_exists('payrolls', 'idx_payroll_tenant', 'tenant_id');
CALL create_index_if_not_exists('payrolls', 'idx_payroll_employee', 'employee_id');
CALL create_index_if_not_exists('payrolls', 'idx_payroll_status', 'status');
CALL create_index_if_not_exists('payrolls', 'idx_payroll_period', 'period');
CALL create_index_if_not_exists('payrolls', 'idx_payroll_tenant_period', 'tenant_id, period');

-- SITE LOGS
CALL create_index_if_not_exists('site_logs', 'idx_site_log_tenant', 'tenant_id');
CALL create_index_if_not_exists('site_logs', 'idx_site_log_project', 'project_id');
CALL create_index_if_not_exists('site_logs', 'idx_site_log_time', 'log_time');
CALL create_index_if_not_exists('site_logs', 'idx_site_log_tenant_project', 'tenant_id, project_id');

-- CLIENTS
CALL create_index_if_not_exists('clients', 'idx_client_tenant', 'tenant_id');

-- CONTRACTS
CALL create_index_if_not_exists('contracts', 'idx_contract_tenant', 'tenant_id');
CALL create_index_if_not_exists('contracts', 'idx_contract_client', 'client_id');
CALL create_index_if_not_exists('contracts', 'idx_contract_status', 'status');

-- BILLING RECORDS
CALL create_index_if_not_exists('billing_records', 'idx_billing_tenant', 'tenant_id');
CALL create_index_if_not_exists('billing_records', 'idx_billing_contract', 'contract_id');
CALL create_index_if_not_exists('billing_records', 'idx_billing_project', 'project_id');
CALL create_index_if_not_exists('billing_records', 'idx_billing_status', 'status');

-- BUDGET MODIFICATION REQUESTS
CALL create_index_if_not_exists('budget_modification_requests', 'idx_budget_mod_tenant', 'tenant_id');
CALL create_index_if_not_exists('budget_modification_requests', 'idx_budget_mod_status', 'status');

-- INVOICE PAYMENTS
CALL create_index_if_not_exists('invoice_payments', 'idx_inv_payment_tenant', 'tenant_id');
CALL create_index_if_not_exists('invoice_payments', 'idx_inv_payment_invoice', 'invoice_id');

-- SITE TASKS
CALL create_index_if_not_exists('site_tasks', 'idx_site_task_tenant', 'tenant_id');
CALL create_index_if_not_exists('site_tasks', 'idx_site_task_project', 'project_id');
CALL create_index_if_not_exists('site_tasks', 'idx_site_task_status', 'status');

-- SUBCONTRACTORS
CALL create_index_if_not_exists('subcontractors', 'idx_subcontractor_tenant', 'tenant_id');
CALL create_index_if_not_exists('subcontractors', 'idx_subcontractor_status', 'status');

-- WORKER DEPLOYMENTS
CALL create_index_if_not_exists('worker_deployments', 'idx_worker_deploy_tenant', 'tenant_id');
CALL create_index_if_not_exists('worker_deployments', 'idx_worker_deploy_worker', 'worker_id');
CALL create_index_if_not_exists('worker_deployments', 'idx_worker_deploy_project', 'project_id');

-- WORKER DOCUMENTS
CALL create_index_if_not_exists('worker_documents', 'idx_worker_doc_tenant', 'tenant_id');
CALL create_index_if_not_exists('worker_documents', 'idx_worker_doc_worker', 'worker_id');

-- WORKER LEAVES
CALL create_index_if_not_exists('worker_leaves', 'idx_worker_leave_tenant', 'tenant_id');
CALL create_index_if_not_exists('worker_leaves', 'idx_worker_leave_worker', 'worker_id');
CALL create_index_if_not_exists('worker_leaves', 'idx_worker_leave_status', 'status');

-- OVERTIME REQUESTS
CALL create_index_if_not_exists('overtime_requests', 'idx_ot_request_tenant', 'tenant_id');
CALL create_index_if_not_exists('overtime_requests', 'idx_ot_request_employee', 'employee_id');
CALL create_index_if_not_exists('overtime_requests', 'idx_ot_request_project', 'project_id');
CALL create_index_if_not_exists('overtime_requests', 'idx_ot_request_status', 'status');

-- PERFORMANCE REVIEWS
CALL create_index_if_not_exists('performance_reviews', 'idx_perf_review_tenant', 'tenant_id');
CALL create_index_if_not_exists('performance_reviews', 'idx_perf_review_employee', 'employee_id');

-- BIDS
CALL create_index_if_not_exists('bids', 'idx_bid_tenant', 'tenant_id');
CALL create_index_if_not_exists('bids', 'idx_bid_project', 'project_id');
CALL create_index_if_not_exists('bids', 'idx_bid_status', 'status');

-- PROJECT FINANCIAL SNAPSHOTS
CALL create_index_if_not_exists('project_financial_snapshots', 'idx_fin_snapshot_project', 'project_id');
CALL create_index_if_not_exists('project_financial_snapshots', 'idx_fin_snapshot_tenant', 'tenant_id');

-- CREDIT NOTES
CALL create_index_if_not_exists('credit_notes', 'idx_credit_note_tenant', 'tenant_id');
CALL create_index_if_not_exists('credit_notes', 'idx_credit_note_invoice', 'invoice_id');

-- BILLING DETAIL
CALL create_index_if_not_exists('billing_detail', 'idx_billing_detail_billing', 'billing_id');

-- PUBLIC HOLIDAYS
CALL create_index_if_not_exists('public_holidays', 'idx_holiday_tenant', 'tenant_id');
CALL create_index_if_not_exists('public_holidays', 'idx_holiday_date', 'holiday_date');

-- Cleanup helper procedure
DROP PROCEDURE IF EXISTS create_index_if_not_exists;
