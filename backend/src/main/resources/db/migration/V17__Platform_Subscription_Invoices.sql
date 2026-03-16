-- ═══════════════════════════════════════════════════════════════════════
-- V17 — Platform Subscription Invoices
-- SaaS-level billing for subscription renewals, plan changes, cancellations
-- ═══════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS platform_invoices (
    id              CHAR(36)        NOT NULL,
    tenant_id       CHAR(36)        NOT NULL,
    invoice_number  VARCHAR(50)     NOT NULL UNIQUE,
    organization_id CHAR(36)        NOT NULL,

    -- Invoice type
    invoice_type    ENUM('NEW_SUBSCRIPTION','RENEWAL','PLAN_CHANGE','CANCELLATION','ADJUSTMENT','CREDIT_NOTE')
                    NOT NULL DEFAULT 'NEW_SUBSCRIPTION',

    -- Status
    status          ENUM('DRAFT','ISSUED','SENT','PAID','OVERDUE','CANCELLED','REFUNDED','VOID')
                    NOT NULL DEFAULT 'DRAFT',

    -- Plan details
    plan_name       VARCHAR(50)     NOT NULL,
    previous_plan   VARCHAR(50)     NULL,
    billing_period  ENUM('MONTHLY','QUARTERLY','YEARLY') NOT NULL DEFAULT 'MONTHLY',

    -- Period covered
    period_start    DATETIME        NOT NULL,
    period_end      DATETIME        NOT NULL,

    -- Amounts (MYR)
    subtotal        DECIMAL(15,2)   NOT NULL DEFAULT 0.00,
    tax_rate        DECIMAL(5,2)    NOT NULL DEFAULT 8.00,
    tax_amount      DECIMAL(15,2)   NOT NULL DEFAULT 0.00,
    discount_amount DECIMAL(15,2)   NOT NULL DEFAULT 0.00,
    total_amount    DECIMAL(15,2)   NOT NULL DEFAULT 0.00,

    -- Payment info
    payment_method  VARCHAR(50)     NULL,
    payment_ref     VARCHAR(100)    NULL,
    paid_at         DATETIME        NULL,
    due_date        DATE            NOT NULL,

    -- Org snapshot (denormalized for invoice record)
    org_name        VARCHAR(200)    NOT NULL,
    org_email       VARCHAR(100)    NULL,
    org_address     VARCHAR(500)    NULL,
    org_country     VARCHAR(20)     NULL DEFAULT 'MALAYSIA',
    org_ssm_number  VARCHAR(100)    NULL,

    -- Notes
    notes           TEXT            NULL,
    admin_notes     TEXT            NULL,

    -- Audit
    issued_by       VARCHAR(100)    NULL,
    created_at      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by      VARCHAR(100)    NULL,
    updated_at      DATETIME        NULL ON UPDATE CURRENT_TIMESTAMP,
    updated_by      VARCHAR(100)    NULL,
    is_deleted      TINYINT(1)      NOT NULL DEFAULT 0,
    deleted_at      DATETIME        NULL,
    version         BIGINT          NOT NULL DEFAULT 0,

    PRIMARY KEY (id),
    INDEX idx_pi_tenant (tenant_id),
    INDEX idx_pi_org (organization_id),
    INDEX idx_pi_status (status),
    INDEX idx_pi_type (invoice_type),
    INDEX idx_pi_due_date (due_date),
    INDEX idx_pi_invoice_number (invoice_number),
    INDEX idx_pi_created_at (created_at),

    CONSTRAINT fk_pi_org FOREIGN KEY (organization_id)
        REFERENCES organizations(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ═══════════════════════════════════════════════════════════════════════
-- Platform Invoice Line Items (for itemized invoices)
-- ═══════════════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS platform_invoice_items (
    id              CHAR(36)        NOT NULL,
    tenant_id       CHAR(36)        NOT NULL,
    invoice_id      CHAR(36)        NOT NULL,
    description     VARCHAR(500)    NOT NULL,
    quantity        INT             NOT NULL DEFAULT 1,
    unit_price      DECIMAL(15,2)   NOT NULL DEFAULT 0.00,
    amount          DECIMAL(15,2)   NOT NULL DEFAULT 0.00,
    item_type       VARCHAR(50)     NOT NULL DEFAULT 'SUBSCRIPTION',

    created_at      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by      VARCHAR(100)    NULL,
    updated_at      DATETIME        NULL ON UPDATE CURRENT_TIMESTAMP,
    updated_by      VARCHAR(100)    NULL,
    is_deleted      TINYINT(1)      NOT NULL DEFAULT 0,
    deleted_at      DATETIME        NULL,
    version         BIGINT          NOT NULL DEFAULT 0,

    PRIMARY KEY (id),
    INDEX idx_pii_invoice (invoice_id),
    CONSTRAINT fk_pii_invoice FOREIGN KEY (invoice_id)
        REFERENCES platform_invoices(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ═══════════════════════════════════════════════════════════════════════
-- Platform Payment Records
-- ═══════════════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS platform_payments (
    id              CHAR(36)        NOT NULL,
    tenant_id       CHAR(36)        NOT NULL,
    invoice_id      CHAR(36)        NOT NULL,
    amount          DECIMAL(15,2)   NOT NULL,
    payment_method  VARCHAR(50)     NOT NULL DEFAULT 'BANK_TRANSFER',
    payment_ref     VARCHAR(100)    NULL,
    payment_date    DATETIME        NOT NULL,
    notes           VARCHAR(500)    NULL,

    created_at      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by      VARCHAR(100)    NULL,
    updated_at      DATETIME        NULL ON UPDATE CURRENT_TIMESTAMP,
    updated_by      VARCHAR(100)    NULL,
    is_deleted      TINYINT(1)      NOT NULL DEFAULT 0,
    deleted_at      DATETIME        NULL,
    version         BIGINT          NOT NULL DEFAULT 0,

    PRIMARY KEY (id),
    INDEX idx_pp_invoice (invoice_id),
    CONSTRAINT fk_pp_invoice FOREIGN KEY (invoice_id)
        REFERENCES platform_invoices(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
