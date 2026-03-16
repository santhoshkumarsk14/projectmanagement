package com.construction.erp.auth.service;

import com.construction.erp.auth.enums.Capability;
import com.construction.erp.auth.enums.UserRole;
import org.springframework.stereotype.Service;

import java.util.EnumMap;
import java.util.EnumSet;
import java.util.Map;
import java.util.Set;

/**
 * Service to map UserRoles to their exact Capabilities
 * per the Governance Architecture blueprint.
 */
@Service
public class RoleCapabilityService {

    private final Map<UserRole, Set<Capability>> roleCapabilities;

    public RoleCapabilityService() {
        roleCapabilities = new EnumMap<>(UserRole.class);

        // ========================================================================
        // 1. SUPER_ADMIN (Platform Governance Only)
        // Features: Create Tenants, Suspend/Activate Tenants, View Platform Analytics
        // ========================================================================
        roleCapabilities.put(UserRole.SUPER_ADMIN, EnumSet.of(
                Capability.TENANT_CREATE,
                Capability.TENANT_SUSPEND,
                Capability.TENANT_ACTIVATE,
                Capability.TENANT_VIEW_ANALYTICS,
                Capability.PLAN_ASSIGN,
                Capability.PLATFORM_FEATURE_FLAG_CONFIGURE,
                Capability.PLATFORM_ADMIN_ACCESS,
                Capability.DASHBOARD_VIEW
        ));

        // ========================================================================
        // 2. ORGANIZATION_OWNER (Strategic Authority)
        // Features: Approve Projects, View All Projects, Approve Budget, 
        // View Invoices/Payroll Summaries, Export Strategic Reports
        // ========================================================================
        roleCapabilities.put(UserRole.ORGANIZATION_OWNER, EnumSet.of(
                // User Management
                Capability.USER_VIEW,
                // Project Management
                Capability.PROJECT_APPROVE,
                Capability.PROJECT_VIEW_STRATEGIC,
                Capability.PROJECT_VIEW_ALL,
                // Budget Management
                Capability.BUDGET_REQUEST_APPROVE,
                Capability.BUDGET_REQUEST_REJECT,
                Capability.BUDGET_VIEW_SUMMARY,
                // Invoicing & Billing
                Capability.INVOICE_VIEW_SUMMARY,
                // Payroll
                Capability.PAYROLL_VIEW_SUMMARY,
                Capability.PAYSLIP_VIEW,
                // Reports
                Capability.REPORT_EXPORT_STRATEGIC,
                Capability.REPORT_VIEW_FINANCIAL,
                Capability.REPORT_VIEW_PROFITABILITY,
                // Dashboard
                Capability.DASHBOARD_OWNER_VIEW,
                Capability.DASHBOARD_VIEW
        ));

        // ========================================================================
        // 3. ORG_ADMIN (Operations Administrator)
        // Features: User Management, Project CRUD, Company Management, 
        // Settings, Clients, Inventory, View All Attendance
        // ========================================================================
        roleCapabilities.put(UserRole.ORG_ADMIN, EnumSet.of(
                // User Management
                Capability.USER_CREATE,
                Capability.USER_DISABLE,
                Capability.USER_ASSIGN_ROLE,
                Capability.USER_VIEW,
                Capability.USER_READ,
                Capability.USER_UPDATE,
                // Project Management
                Capability.PROJECT_CREATE,
                Capability.PROJECT_UPDATE,
                Capability.PROJECT_ASSIGN_PM,
                Capability.PROJECT_CLOSE,
                Capability.PROJECT_PAUSE,
                Capability.PROJECT_VIEW_ALL,
                Capability.PROJECT_VIEW,
                // Client Management
                Capability.CLIENT_CREATE,
                Capability.CLIENT_UPDATE,
                Capability.CLIENT_VIEW,
                // Inventory
                Capability.INVENTORY_CREATE,
                Capability.INVENTORY_VIEW,
                Capability.INVENTORY_UPDATE,
                // Attendance
                Capability.ATTENDANCE_VIEW,
                // Company & Settings
                Capability.COMPANY_CONFIGURE,
                Capability.COMPANY_VIEW,
                Capability.SETTINGS_MANAGE,
                Capability.SETTINGS_VIEW,
                Capability.ORGANIZATION_MANAGE,
                Capability.ORGANIZATION_VIEW,
                // Daily Logs
                Capability.DAILY_LOG_VIEW,
                // Payroll
                Capability.PAYSLIP_VIEW,
                // Dashboard
                Capability.DASHBOARD_ADMIN_VIEW,
                Capability.DASHBOARD_VIEW,
                // Audit
                Capability.AUDIT_LOG_VIEW
        ));

        // ========================================================================
        // 4. PROJECT_MANAGER (Delivery Authority)
        // Features: Create Projects, Task Management, Worker Assignment,
        // Budget Requests, View Assigned Projects, Clients, Subcontractors,
        // Attendance, Submit Reports, Inventory, Claim Approval
        // ========================================================================
        roleCapabilities.put(UserRole.PROJECT_MANAGER, EnumSet.of(
                // Project Management
                Capability.PROJECT_CREATE,
                Capability.PROJECT_UPDATE,
                Capability.PROJECT_VIEW_OPERATIONAL,
                Capability.PROJECT_ASSIGN_RESOURCES,
                Capability.PROGRESS_UPDATE,
                // Task Management
                Capability.TASK_CREATE,
                Capability.TASK_ASSIGN,
                Capability.TASK_VIEW,
                Capability.TASK_UPDATE,
                // Worker Management
                Capability.WORKER_ASSIGN,
                Capability.WORKER_REMOVE,
                Capability.WORKER_VIEW_OPERATIONAL,
                // Budget Management
                Capability.BUDGET_REQUEST_CREATE,
                Capability.BUDGET_VIEW_INTERNAL,
                Capability.BUDGET_VIEW,
                // Client Management
                Capability.CLIENT_CREATE,
                Capability.CLIENT_UPDATE,
                Capability.CLIENT_VIEW,
                // Subcontractor Management
                Capability.SUBCONTRACTOR_VIEW,
                Capability.SUBCONTRACTOR_CREATE,
                Capability.SUBCONTRACTOR_UPDATE,
                Capability.SUBCONTRACTOR_DELETE,
                Capability.BID_VIEW,
                Capability.BID_CREATE,
                Capability.BID_UPDATE,
                Capability.BID_DELETE,
                // Attendance
                Capability.ATTENDANCE_VIEW,
                // Inventory
                Capability.INVENTORY_CREATE,
                Capability.INVENTORY_VIEW,
                Capability.INVENTORY_UPDATE,
                Capability.INVENTORY_CLAIM_CREATE,
                Capability.INVENTORY_CLAIM_APPROVE,
                // Reports
                Capability.REPORT_SUBMIT,
                // Daily Logs
                Capability.DAILY_LOG_VIEW,
                // Payroll
                Capability.PAYSLIP_VIEW,
                // Settings
                Capability.SETTINGS_VIEW,
                // Dashboard
                Capability.DASHBOARD_VIEW
        ));

        // ========================================================================
        // 5. SITE_SUPERVISOR (Field Operations)
        // Features: Mark Attendance, Assign Tasks, Upload Daily Logs,
        // View Assigned Projects, Inventory Management, Claim Approval
        // ========================================================================
        roleCapabilities.put(UserRole.SITE_SUPERVISOR, EnumSet.of(
                // Project Management
                Capability.PROJECT_VIEW_OPERATIONAL,
                // Task Management
                Capability.TASK_ASSIGN,
                Capability.TASK_VIEW,
                // Attendance
                Capability.ATTENDANCE_MARK,
                Capability.ATTENDANCE_APPROVE,
                Capability.ATTENDANCE_VIEW,
                // Daily Logs
                Capability.DAILY_LOG_UPLOAD,
                Capability.DAILY_LOG_VIEW,
                Capability.DAILY_LOG_CREATE,
                // Inventory
                Capability.INVENTORY_CREATE,
                Capability.INVENTORY_VIEW,
                Capability.INVENTORY_UPDATE,
                Capability.INVENTORY_CLAIM_CREATE,
                Capability.INVENTORY_CLAIM_APPROVE,
                // Worker
                Capability.WORKER_VIEW_OPERATIONAL,
                // Reports
                Capability.REPORT_VIEW_ATTENDANCE,
                Capability.ATTENDANCE_REPORT_VIEW,
                // Payroll
                Capability.PAYSLIP_VIEW,
                // Settings
                Capability.SETTINGS_VIEW,
                // Dashboard
                Capability.DASHBOARD_VIEW
        ));

        // ========================================================================
        // 6. HR_MANAGER (Workforce Governance)
        // Features: Worker Profile CRUD, Set Salaries, Audit Attendance,
        // Prepare Payroll, View HR Reports
        // ========================================================================
        roleCapabilities.put(UserRole.HR_MANAGER, EnumSet.of(
                // Worker Management
                Capability.WORKER_PROFILE_CREATE,
                Capability.WORKER_PROFILE_EDIT,
                Capability.WORKER_DEACTIVATE,
                Capability.WORKER_SET_SALARY,
                Capability.WORKER_VIEW_FULL,
                Capability.WORKER_VIEW,
                // Attendance
                Capability.ATTENDANCE_AUDIT,
                Capability.ATTENDANCE_VIEW,
                // Payroll
                Capability.PAYROLL_PREPARE,
                Capability.PAYSLIP_VIEW,
                // Reports
                Capability.REPORT_VIEW_HR,
                Capability.REPORT_VIEW_ATTENDANCE,
                Capability.ATTENDANCE_REPORT_VIEW,
                // Settings
                Capability.SETTINGS_VIEW,
                // Dashboard
                Capability.DASHBOARD_VIEW
        ));

        // ========================================================================
        // 7. ACCOUNTANT (Financial Execution)
        // Features: Invoice CRUD, Record Payments, Process Payroll,
        // Disburse Budget, Financial Reports, Allowances
        // ========================================================================
        roleCapabilities.put(UserRole.ACCOUNTANT, EnumSet.of(
                // Budget Management
                Capability.BUDGET_DISBURSE,
                Capability.BUDGET_VIEW_INTERNAL,
                Capability.BUDGET_VIEW,
                // Invoicing & Billing
                Capability.INVOICE_CREATE,
                Capability.INVOICE_SEND,
                Capability.INVOICE_RECORD_PAYMENT,
                Capability.INVOICE_CLOSE,
                Capability.INVOICE_VIEW_SUMMARY,
                Capability.INVOICE_UPDATE,
                // Payroll
                Capability.PAYROLL_PROCESS,
                Capability.PAYROLL_VIEW,
                Capability.PAYSLIP_VIEW,
                Capability.PAYROLL_MANAGE,
                // Allowances
                Capability.ALLOWANCE_CREATE,
                // Reports
                Capability.FINANCE_REPORT_EXPORT,
                Capability.REPORT_VIEW_FINANCIAL,
                // Inventory
                Capability.INVENTORY_VIEW,
                // Settings
                Capability.SETTINGS_VIEW,
                Capability.SETTINGS_READ,
                // Dashboard
                Capability.DASHBOARD_VIEW
        ));

        // ========================================================================
        // 8. WORKER (Execution Only)
        // Features: View/Update Tasks, Mark Own Attendance, View Payslips,
        // View Assigned Projects, Claim Inventory
        // ========================================================================
        roleCapabilities.put(UserRole.WORKER, EnumSet.of(
                // Task Management
                Capability.TASK_VIEW,
                Capability.TASK_UPDATE_PROGRESS,
                // Attendance
                Capability.ATTENDANCE_SELF_MARK,
                // Payroll
                Capability.PAYSLIP_VIEW,
                // Project
                Capability.PROJECT_VIEW_OPERATIONAL,
                // Inventory
                Capability.INVENTORY_CLAIM_CREATE,
                Capability.INVENTORY_CLAIM,
                // Worker
                Capability.WORKER_VIEW_SELF,
                // Dashboard
                Capability.DASHBOARD_VIEW
        ));

        // ========================================================================
        // 9. CLIENT_USER (External)
        // Features: View Projects, Milestones, Invoices, Payment Status
        // ========================================================================
        roleCapabilities.put(UserRole.CLIENT_USER, EnumSet.of(
                // Project
                Capability.PROJECT_VIEW_EXTERNAL,
                // Milestone
                Capability.MILESTONE_VIEW,
                // Invoice
                Capability.INVOICE_VIEW_SUMMARY,
                // Payment
                Capability.PAYMENT_VIEW_STATUS,
                // Dashboard
                Capability.DASHBOARD_VIEW
        ));
    }

    /**
     * Get exact capabilities allowed for a specific role
     */
    public Set<Capability> getCapabilitiesForRole(UserRole role) {
        return roleCapabilities.getOrDefault(role, EnumSet.noneOf(Capability.class));
    }
}
