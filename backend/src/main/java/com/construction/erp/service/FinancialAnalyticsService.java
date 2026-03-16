package com.construction.erp.service;

import com.construction.erp.billing.repository.InvoiceRepository;
import com.construction.erp.budget.entity.Expense;
import com.construction.erp.budget.repository.BudgetRepository;
import com.construction.erp.budget.repository.ExpenseRepository;
import com.construction.erp.dto.response.*;
import com.construction.erp.project.entity.Project;
import com.construction.erp.project.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

/**
 * ACCOUNTANT financial analytics and reporting
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class FinancialAnalyticsService {

    private final BudgetRepository budgetRepository;
    private final InvoiceRepository invoiceRepository;
    private final ProjectRepository projectRepository;
    private final ExpenseRepository expenseRepository;

    /**
     * Budget dashboard with variance analysis
     */
    public BudgetDashboardResponse getBudgetDashboard(UUID tenantId, UUID projectId, 
                                                      LocalDate startDate, LocalDate endDate) {
        var budgets = projectId != null
                ? budgetRepository.findByProjectIdAndTenantId(projectId, tenantId)
                : budgetRepository.findByTenantId(tenantId);

        BigDecimal totalBudgeted = BigDecimal.ZERO;
        BigDecimal totalSpent = BigDecimal.ZERO;
        List<BudgetDashboardResponse.ProjectBudgetSummary> summaries = new ArrayList<>();
        
        int overBudget = 0, onTrack = 0, underBudget = 0;

        // Group budgets by project
        Map<UUID, List<com.construction.erp.budget.entity.Budget>> byProject = budgets.stream()
                .collect(Collectors.groupingBy(com.construction.erp.budget.entity.Budget::getProjectId));

        for (Map.Entry<UUID, List<com.construction.erp.budget.entity.Budget>> entry : byProject.entrySet()) {
            var projectBudgets = entry.getValue();
            UUID pId = entry.getKey();
            var projectOpt = projectRepository.findByIdAndTenantIdAndIsDeletedFalse(pId, tenantId);
            String projectName = projectOpt.map(com.construction.erp.project.entity.Project::getName).orElse("Unknown");
            
            BigDecimal projectBudgeted = projectBudgets.stream()
                    .map(com.construction.erp.budget.entity.Budget::getPlannedAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            
            BigDecimal projectSpent = projectBudgets.stream()
                    .map(com.construction.erp.budget.entity.Budget::getActualAmount)
                    .filter(Objects::nonNull)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            totalBudgeted = totalBudgeted.add(projectBudgeted);
            totalSpent = totalSpent.add(projectSpent);

            BigDecimal variance = projectBudgeted.subtract(projectSpent);
            double variancePct = projectBudgeted.compareTo(BigDecimal.ZERO) > 0
                    ? variance.divide(projectBudgeted, 4, RoundingMode.HALF_UP)
                            .multiply(new BigDecimal("100")).doubleValue()
                    : 0.0;

            String status = projectSpent.compareTo(projectBudgeted) > 0 ? "OVER_BUDGET"
                    : variance.abs().compareTo(projectBudgeted.multiply(new BigDecimal("0.1"))) < 0 ? "ON_TRACK"
                    : "UNDER_BUDGET";

            if (status.equals("OVER_BUDGET")) overBudget++;
            else if (status.equals("ON_TRACK")) onTrack++;
            else underBudget++;

            summaries.add(BudgetDashboardResponse.ProjectBudgetSummary.builder()
                    .projectId(pId)
                    .projectName(projectName)
                    .budgeted(projectBudgeted)
                    .spent(projectSpent)
                    .variance(variance)
                    .variancePercentage(variancePct)
                    .status(status)
                    .build());
        }

        BigDecimal remaining = totalBudgeted.subtract(totalSpent);
        double utilization = totalBudgeted.compareTo(BigDecimal.ZERO) > 0
                ? totalSpent.divide(totalBudgeted, 4, RoundingMode.HALF_UP)
                        .multiply(new BigDecimal("100")).doubleValue()
                : 0.0;

        return BudgetDashboardResponse.builder()
                .totalBudgeted(totalBudgeted)
                .totalSpent(totalSpent)
                .totalRemaining(remaining)
                .utilizationPercentage(utilization)
                .projectsOverBudget(overBudget)
                .projectsOnTrack(onTrack)
                .projectsUnderBudget(underBudget)
                .projectSummaries(summaries)
                .build();
    }

    /**
     * Expense reports from actual expense data
     */
    public List<ExpenseReportResponse> getExpenseReports(UUID tenantId, LocalDate startDate, 
                                                        LocalDate endDate, String category, UUID projectId) {
        List<Expense> expenses = expenseRepository.findByTenantIdAndIsDeletedFalse(tenantId);

        // Build project name lookup
        Map<UUID, String> projectNames = projectRepository.findByTenantId(tenantId).stream()
                .collect(Collectors.toMap(Project::getId, Project::getName, (a, b) -> a));

        return expenses.stream()
                .filter(e -> startDate == null || !e.getExpenseDate().isBefore(startDate))
                .filter(e -> endDate == null || !e.getExpenseDate().isAfter(endDate))
                .filter(e -> category == null || category.equalsIgnoreCase(e.getCategory()))
                .filter(e -> projectId == null || projectId.equals(e.getProjectId()))
                .map(e -> ExpenseReportResponse.builder()
                        .expenseId(e.getId())
                        .expenseDate(e.getExpenseDate())
                        .category(e.getCategory())
                        .description(e.getDescription())
                        .amount(e.getAmount())
                        .projectName(projectNames.getOrDefault(e.getProjectId(), "Unknown"))
                        .vendor(e.getVendor())
                        .paymentStatus(Boolean.TRUE.equals(e.getIsPaid()) ? "PAID" : 
                                      (Boolean.TRUE.equals(e.getApproved()) ? "APPROVED" : "PENDING"))
                        .build())
                .collect(Collectors.toList());
    }

    /**
     * Project profitability analysis
     */
    public List<ProfitabilityAnalysisResponse> getProfitabilityAnalysis(UUID tenantId, UUID projectId) {
        var projects = projectId != null
                ? List.of(projectRepository.findByIdAndTenantIdAndIsDeletedFalse(projectId, tenantId)
                        .orElseThrow(() -> new com.construction.erp.common.exception.ResourceNotFoundException(
                                "Project", "id", projectId)))
                : projectRepository.findByTenantId(tenantId);

        return projects.stream().map(project -> {
            BigDecimal contractValue = project.getContract() != null 
                    ? project.getContract().getContractValue() 
                    : BigDecimal.ZERO;

            // Sum invoices for revenue
            var invoices = invoiceRepository.findByProjectId(project.getId());
            BigDecimal totalInvoiced = invoices.stream()
                    .map(com.construction.erp.billing.entity.Invoice::getTotalAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            
            BigDecimal totalReceived = invoices.stream()
                    .filter(inv -> inv.getStatus() == com.construction.erp.billing.enums.InvoiceStatus.PAID)
                    .map(com.construction.erp.billing.entity.Invoice::getTotalAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            // Sum budgets for costs
            var budgets = budgetRepository.findByProjectIdAndTenantId(project.getId(), tenantId);
            BigDecimal totalCost = budgets.stream()
                    .map(com.construction.erp.budget.entity.Budget::getActualAmount)
                    .filter(Objects::nonNull)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            BigDecimal grossProfit = contractValue.subtract(totalCost);
            double grossMargin = contractValue.compareTo(BigDecimal.ZERO) > 0
                    ? grossProfit.divide(contractValue, 4, RoundingMode.HALF_UP)
                            .multiply(new BigDecimal("100")).doubleValue()
                    : 0.0;

            BigDecimal netProfit = totalReceived.subtract(totalCost);
            double netMargin = totalReceived.compareTo(BigDecimal.ZERO) > 0
                    ? netProfit.divide(totalReceived, 4, RoundingMode.HALF_UP)
                            .multiply(new BigDecimal("100")).doubleValue()
                    : 0.0;

            String status = grossMargin > 10 ? "PROFITABLE" 
                    : grossMargin > 0 ? "BREAK_EVEN" 
                    : "LOSS_MAKING";

            return ProfitabilityAnalysisResponse.builder()
                    .projectId(project.getId())
                    .projectName(project.getName())
                    .projectStatus(project.getStatus().name())
                    .contractValue(contractValue)
                    .totalInvoiced(totalInvoiced)
                    .totalReceived(totalReceived)
                    .laborCost(BigDecimal.ZERO) // Would calculate from payroll
                    .materialCost(BigDecimal.ZERO) // Would calculate from expenses
                    .equipmentCost(BigDecimal.ZERO)
                    .subcontractorCost(BigDecimal.ZERO)
                    .overheadCost(BigDecimal.ZERO)
                    .totalCost(totalCost)
                    .grossProfit(grossProfit)
                    .grossMargin(grossMargin)
                    .netProfit(netProfit)
                    .netMargin(netMargin)
                    .profitabilityStatus(status)
                    .build();
        }).collect(Collectors.toList());
    }

    /**
     * Financial reports (P&L, Balance Sheet, Cash Flow)
     */
    public FinancialReportResponse getFinancialReport(UUID tenantId, LocalDate startDate, 
                                                     LocalDate endDate, String reportType) {
        // Placeholder implementation
        var profitAndLoss = FinancialReportResponse.ProfitAndLossStatement.builder()
                .totalRevenue(new BigDecimal("1000000.00"))
                .totalExpenses(new BigDecimal("750000.00"))
                .grossProfit(new BigDecimal("250000.00"))
                .operatingExpenses(new BigDecimal("100000.00"))
                .netProfit(new BigDecimal("150000.00"))
                .revenueBreakdown(Map.of("Project A", new BigDecimal("500000.00")))
                .expenseBreakdown(Map.of("LABOR", new BigDecimal("400000.00")))
                .build();

        return FinancialReportResponse.builder()
                .reportType(reportType)
                .startDate(startDate)
                .endDate(endDate)
                .profitAndLoss(profitAndLoss)
                .build();
    }
}
