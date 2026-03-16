package com.construction.erp.dashboard.controller;

import com.construction.erp.budget.entity.BudgetModificationRequest;
import com.construction.erp.budget.service.BudgetService;

import com.construction.erp.dashboard.dto.*;

import com.construction.erp.employee.service.EmployeeService;
import com.construction.erp.inventory.service.InventoryService;

import com.construction.erp.project.service.ProjectService;
import com.construction.erp.auth.enums.Capability;
import com.construction.erp.security.annotation.RequireCapability;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.construction.erp.organization.repository.OrganizationRepository;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/owner")
@RequiredArgsConstructor
public class OwnerDashboardController {

        private final ProjectService projectService;
        private final BudgetService budgetService;
        private final EmployeeService employeeService;
        private final InventoryService inventoryService;
        private final OrganizationRepository organizationRepository;

        private final com.construction.erp.billing.repository.InvoiceRepository invoiceRepository;
        private final com.construction.erp.budget.repository.ExpenseRepository expenseRepository;

        /**
         * Get comprehensive dashboard stats
         * Projects, budgets, cash flow, employee stats
         */
        @GetMapping("/dashboard/stats")
        @RequireCapability(Capability.DASHBOARD_VIEW)
        public ResponseEntity<OwnerDashboardStats> getDashboardStats() {
                UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();

                // Fetch Data
                List<com.construction.erp.project.dto.ProjectResponse> projects = projectService
                                .getAllProjects(tenantId);
                com.construction.erp.employee.service.EmployeeService.EmployeeStatsResponse employeeStats = employeeService
                                .getEmployeeStats(tenantId);
                BigDecimal totalInventoryValue = inventoryService.getTotalInventoryValue(tenantId);
                List<BudgetModificationRequest> pendingBudgetRequests = budgetService.getPendingRequests(tenantId);

                // Calculate Stats
                long totalProjects = projects.size();
                long activeProjects = projects.stream()
                                .filter(p -> "IN_PROGRESS".equals(p.getStatus().name()))
                                .count();

                long delayedProjects = projects.stream()
                                .filter(p -> p.getPlannedEndDate() != null &&
                                                p.getPlannedEndDate().isBefore(java.time.LocalDate.now()) &&
                                                !"COMPLETED".equals(p.getStatus().name()))
                                .count();

                BigDecimal totalBudget = projects.stream()
                                .map(p -> p.getTotalBudget() != null ? p.getTotalBudget() : BigDecimal.ZERO)
                                .reduce(BigDecimal.ZERO, BigDecimal::add);

                BigDecimal totalSpent = projects.stream()
                                .map(p -> p.getActualCost() != null ? p.getActualCost() : BigDecimal.ZERO)
                                .reduce(BigDecimal.ZERO, BigDecimal::add);

                // Real Cash Summary
                BigDecimal initialCapital = organizationRepository.findById(tenantId)
                                .map(org -> org.getInitialCapital())
                                .orElse(new BigDecimal("1000000.00"));

                BigDecimal totalPaidInvoices = invoiceRepository.sumPaidAmountByTenantId(tenantId);
                if (totalPaidInvoices == null)
                        totalPaidInvoices = BigDecimal.ZERO;

                BigDecimal totalPaidExpenses = expenseRepository.sumPaidExpensesByTenantId(tenantId);
                if (totalPaidExpenses == null)
                        totalPaidExpenses = BigDecimal.ZERO;

                BigDecimal cashOnHand = initialCapital.add(totalPaidInvoices).subtract(totalPaidExpenses);

                // Monthly Burn (Average of last 3 months)
                LocalDate now = LocalDate.now();
                BigDecimal last3MonthsExpenses = expenseRepository.sumExpensesBetweenByTenantId(
                                tenantId, now.minusMonths(3), now);
                if (last3MonthsExpenses == null)
                        last3MonthsExpenses = BigDecimal.ZERO;
                BigDecimal monthlyBurn = last3MonthsExpenses.divide(new BigDecimal("3"), 2, RoundingMode.HALF_UP);

                // Receivables & Payables
                BigDecimal receivablesTotal = invoiceRepository.sumReceivablesByTenantId(tenantId);
                if (receivablesTotal == null)
                        receivablesTotal = BigDecimal.ZERO;

                BigDecimal payablesTotal = expenseRepository.sumPayablesByTenantId(tenantId);
                if (payablesTotal == null)
                        payablesTotal = BigDecimal.ZERO;

                double runwayMonths = monthlyBurn.compareTo(BigDecimal.ZERO) > 0
                                ? cashOnHand.divide(monthlyBurn, 1, RoundingMode.HALF_UP).doubleValue()
                                : 99.0;

                OwnerDashboardStats.CashSummary cashSummary = OwnerDashboardStats.CashSummary.builder()
                                .cashOnHand(cashOnHand)
                                .monthlyBurn(monthlyBurn)
                                .runwayMonths(runwayMonths)
                                .receivablesTotal(receivablesTotal)
                                .payablesTotal(payablesTotal)
                                .build();

                return ResponseEntity.ok(OwnerDashboardStats.builder()
                                .totalProjects(totalProjects)
                                .activeProjects(activeProjects)
                                .delayedProjects(delayedProjects)
                                .totalBudget(totalBudget)
                                .totalSpent(totalSpent)
                                .totalEmployees(employeeStats.getTotalEmployees())
                                .totalInventoryValue(totalInventoryValue)
                                .pendingBudgetRequests(pendingBudgetRequests.size())
                                .cashSummary(cashSummary)
                                .build());
        }

        /**
         * Get strategic KPI summary
         * - Total/Active/Completed projects
         * - Budget utilization %
         * - Overall health indicators
         */
        @GetMapping("/kpi")
        @RequireCapability(Capability.DASHBOARD_VIEW)
        public ResponseEntity<OwnerKPIResponse> getKPIs() {
                UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
                
                List<com.construction.erp.project.dto.ProjectResponse> projects = projectService.getAllProjects(tenantId);
                
                long totalProjects = projects.size();
                long activeProjects = projects.stream()
                        .filter(p -> "ACTIVE".equals(p.getStatus().name()))
                        .count();
                long completedProjects = projects.stream()
                        .filter(p -> "CLOSED".equals(p.getStatus().name()))
                        .count();
                long onHoldProjects = projects.stream()
                        .filter(p -> "ON_HOLD".equals(p.getStatus().name()))
                        .count();
                
                BigDecimal totalBudget = projects.stream()
                        .map(p -> p.getTotalBudget() != null ? p.getTotalBudget() : BigDecimal.ZERO)
                        .reduce(BigDecimal.ZERO, BigDecimal::add);
                
                BigDecimal totalSpent = projects.stream()
                        .map(p -> p.getActualCost() != null ? p.getActualCost() : BigDecimal.ZERO)
                        .reduce(BigDecimal.ZERO, BigDecimal::add);
                
                BigDecimal budgetUtilization = totalBudget.compareTo(BigDecimal.ZERO) > 0
                        ? totalSpent.divide(totalBudget, 4, RoundingMode.HALF_UP).multiply(new BigDecimal("100"))
                        : BigDecimal.ZERO;
                
                return ResponseEntity.ok(OwnerKPIResponse.builder()
                        .totalProjects(totalProjects)
                        .activeProjects(activeProjects)
                        .completedProjects(completedProjects)
                        .onHoldProjects(onHoldProjects)
                        .totalBudget(totalBudget)
                        .totalSpent(totalSpent)
                        .budgetUtilizationPercent(budgetUtilization)
                        .build());
        }

        /**
         * Get financial summary
         * - Total revenue, expenses, profit
         * - Accounts receivable
         * - Cash flow indicators
         */
        @GetMapping("/financial-summary")
        @RequireCapability(Capability.DASHBOARD_VIEW)
        public ResponseEntity<FinancialSummaryResponse> getFinancialSummary() {
                UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
                
                BigDecimal totalRevenue = invoiceRepository.sumPaidAmountByTenantId(tenantId);
                if (totalRevenue == null) totalRevenue = BigDecimal.ZERO;
                
                BigDecimal totalExpenses = expenseRepository.sumPaidExpensesByTenantId(tenantId);
                if (totalExpenses == null) totalExpenses = BigDecimal.ZERO;
                
                BigDecimal netProfit = totalRevenue.subtract(totalExpenses);
                
                BigDecimal accountsReceivable = invoiceRepository.sumReceivablesByTenantId(tenantId);
                if (accountsReceivable == null) accountsReceivable = BigDecimal.ZERO;
                
                BigDecimal accountsPayable = expenseRepository.sumPayablesByTenantId(tenantId);
                if (accountsPayable == null) accountsPayable = BigDecimal.ZERO;
                
                BigDecimal initialCapital = organizationRepository.findById(tenantId)
                        .map(org -> org.getInitialCapital())
                        .orElse(BigDecimal.ZERO);
                
                BigDecimal cashOnHand = initialCapital.add(totalRevenue).subtract(totalExpenses);
                
                return ResponseEntity.ok(FinancialSummaryResponse.builder()
                        .totalRevenue(totalRevenue)
                        .totalExpenses(totalExpenses)
                        .netProfit(netProfit)
                        .accountsReceivable(accountsReceivable)
                        .accountsPayable(accountsPayable)
                        .cashOnHand(cashOnHand)
                        .build());
        }

        /**
         * Get profitability analysis
         * - Project-wise profit margins
         * - Cost vs budget analysis
         */
        @GetMapping("/profitability")
        @RequireCapability(Capability.DASHBOARD_VIEW)
        public ResponseEntity<ProfitabilityResponse> getProfitabilityAnalysis() {
                UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
                
                List<com.construction.erp.project.dto.ProjectResponse> projects = projectService.getAllProjects(tenantId);
                
                List<ProfitabilityResponse.ProjectProfit> projectProfits = projects.stream()
                        .map(p -> {
                                BigDecimal revenue = p.getTotalBudget() != null ? p.getTotalBudget() : BigDecimal.ZERO;
                                BigDecimal cost = p.getActualCost() != null ? p.getActualCost() : BigDecimal.ZERO;
                                BigDecimal profit = revenue.subtract(cost);
                                BigDecimal margin = revenue.compareTo(BigDecimal.ZERO) > 0
                                        ? profit.divide(revenue, 4, RoundingMode.HALF_UP).multiply(new BigDecimal("100"))
                                        : BigDecimal.ZERO;
                                
                                return ProfitabilityResponse.ProjectProfit.builder()
                                        .projectId(p.getId())
                                        .projectName(p.getName())
                                        .revenue(revenue)
                                        .cost(cost)
                                        .profit(profit)
                                        .marginPercent(margin)
                                        .build();
                        })
                        .collect(java.util.stream.Collectors.toList());
                
                BigDecimal totalRevenue = projectProfits.stream()
                        .map(ProfitabilityResponse.ProjectProfit::getRevenue)
                        .reduce(BigDecimal.ZERO, BigDecimal::add);
                
                BigDecimal totalCost = projectProfits.stream()
                        .map(ProfitabilityResponse.ProjectProfit::getCost)
                        .reduce(BigDecimal.ZERO, BigDecimal::add);
                
                BigDecimal totalProfit = totalRevenue.subtract(totalCost);
                
                BigDecimal overallMargin = totalRevenue.compareTo(BigDecimal.ZERO) > 0
                        ? totalProfit.divide(totalRevenue, 4, RoundingMode.HALF_UP).multiply(new BigDecimal("100"))
                        : BigDecimal.ZERO;
                
                return ResponseEntity.ok(ProfitabilityResponse.builder()
                        .projectProfits(projectProfits)
                        .totalRevenue(totalRevenue)
                        .totalCost(totalCost)
                        .totalProfit(totalProfit)
                        .overallMarginPercent(overallMargin)
                        .build());
        }

        /**
         * Get budget tracking overview
         * - Total approved budgets
         * - Disbursed amounts
         * - Pending budget requests
         */
        @GetMapping("/budgets/tracking")
        @RequireCapability(Capability.DASHBOARD_VIEW)
        public ResponseEntity<BudgetTrackingResponse> getBudgetTracking() {
                UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
                
                List<BudgetModificationRequest> allRequests = budgetService.getPendingRequests(tenantId);
                List<BudgetModificationRequest> pendingRequests = allRequests.stream()
                        .filter(r -> "REQUESTED".equals(r.getStatus().name()))
                        .collect(java.util.stream.Collectors.toList());
                
                // Get all budgets for the tenant
                List<com.construction.erp.budget.dto.BudgetResponse> budgets = budgetService.getAllBudgets(tenantId);
                
                BigDecimal totalApprovedBudgets = budgets.stream()
                        .filter(b -> "APPROVED".equals(b.getStatus().name()) || "DISBURSED".equals(b.getStatus().name()))
                        .map(b -> b.getTotalAmount() != null ? b.getTotalAmount() : BigDecimal.ZERO)
                        .reduce(BigDecimal.ZERO, BigDecimal::add);
                
                BigDecimal totalDisbursed = budgets.stream()
                        .filter(b -> "DISBURSED".equals(b.getStatus().name()))
                        .map(b -> b.getTotalAmount() != null ? b.getTotalAmount() : BigDecimal.ZERO)
                        .reduce(BigDecimal.ZERO, BigDecimal::add);
                
                BigDecimal totalSpent = expenseRepository.sumPaidExpensesByTenantId(tenantId);
                if (totalSpent == null) totalSpent = BigDecimal.ZERO;
                
                BigDecimal variance = totalApprovedBudgets.compareTo(BigDecimal.ZERO) > 0
                        ? totalSpent.subtract(totalApprovedBudgets)
                                .divide(totalApprovedBudgets, 4, RoundingMode.HALF_UP)
                                .multiply(new BigDecimal("100"))
                        : BigDecimal.ZERO;
                
                return ResponseEntity.ok(BudgetTrackingResponse.builder()
                        .totalApprovedBudgets(totalApprovedBudgets)
                        .totalDisbursed(totalDisbursed)
                        .totalSpent(totalSpent)
                        .pendingRequests(pendingRequests.size())
                        .variancePercent(variance)
                        .build());
        }
}
