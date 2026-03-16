package com.construction.erp.auth.enums;

/**
 * User Roles for RBAC (Role-Based Access Control)
 *
 * SUPER_ADMIN: Platform-level admin (cross-tenant, SaaS operations)
 * ORGANIZATION_OWNER: Owner of an organization (full visibility, budget
 * approvals)
 * ORG_ADMIN: Organization admin (day-to-day operations, user management)
 * PROJECT_MANAGER: Project oversight, budget requests, task assignment to
 * supervisors
 * SITE_SUPERVISOR: Field operations, attendance marking, task assignment to
 * workers
 * ACCOUNTANT: Billing, invoices, payroll, budget disbursement
 * HR_MANAGER: Worker onboarding, salary management, attendance audits
 * WORKER: Field staff (attendance, payslips, assigned tasks)
 * CLIENT_USER: External client (read-only project access)
 */
public enum UserRole {
    SUPER_ADMIN,
    ORGANIZATION_OWNER,
    ORG_ADMIN,
    PROJECT_MANAGER,
    SITE_SUPERVISOR,
    ACCOUNTANT,
    HR_MANAGER,
    WORKER,
    CLIENT_USER
}
