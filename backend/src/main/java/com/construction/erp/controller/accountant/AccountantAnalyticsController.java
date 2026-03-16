package com.construction.erp.controller.accountant;

import com.construction.erp.dto.response.BudgetDashboardResponse;
import com.construction.erp.dto.response.ExpenseReportResponse;
import com.construction.erp.dto.response.FinancialReportResponse;
import com.construction.erp.dto.response.ProfitabilityAnalysisResponse;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.auth.enums.Capability;
import com.construction.erp.auth.security.UserPrincipal;
import com.construction.erp.service.FinancialAnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/**
 * ACCOUNTANT Advanced Analytics
 * Handles financial reporting, budget tracking, profitability analysis
 */
@RestController
@RequestMapping("/api/accountant")
@RequiredArgsConstructor
public class AccountantAnalyticsController {

    private final FinancialAnalyticsService analyticsService;

    /**
     * Budget dashboard with variance analysis
     * ACCOUNTANT tracks budget vs actual spending across all projects
     */
    @GetMapping("/budget-dashboard")
    @RequireCapability(Capability.BUDGET_VIEW)
    public ResponseEntity<BudgetDashboardResponse> getBudgetDashboard(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) UUID projectId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        
        BudgetDashboardResponse dashboard = analyticsService.getBudgetDashboard(
                com.construction.erp.security.TenantContext.getCurrentTenant(), projectId, startDate, endDate);
        return ResponseEntity.ok(dashboard);
    }

    /**
     * Expense reports with categorization
     * ACCOUNTANT views detailed expense breakdown by category, project, vendor
     */
    @GetMapping("/expense-reports")
    @RequireCapability(Capability.BUDGET_VIEW)
    public ResponseEntity<List<ExpenseReportResponse>> getExpenseReports(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) UUID projectId) {
        
        List<ExpenseReportResponse> reports = analyticsService.getExpenseReports(
                com.construction.erp.security.TenantContext.getCurrentTenant(), startDate, endDate, category, projectId);
        return ResponseEntity.ok(reports);
    }

    /**
     * Project profitability analysis
     * ACCOUNTANT calculates profit margins, cost overruns, revenue vs expenses
     */
    @GetMapping("/profitability")
    @RequireCapability(Capability.PROJECT_VIEW)
    public ResponseEntity<List<ProfitabilityAnalysisResponse>> getProfitabilityAnalysis(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) UUID projectId) {
        
        List<ProfitabilityAnalysisResponse> analysis = analyticsService.getProfitabilityAnalysis(
                com.construction.erp.security.TenantContext.getCurrentTenant(), projectId);
        return ResponseEntity.ok(analysis);
    }

    /**
     * Comprehensive financial reports
     * ACCOUNTANT generates P&L, balance sheet, cash flow statements
     */
    @GetMapping("/financial-reports")
    @RequireCapability(Capability.BUDGET_VIEW)
    public ResponseEntity<FinancialReportResponse> getFinancialReports(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(defaultValue = "PROFIT_AND_LOSS") String reportType) {
        
        FinancialReportResponse report = analyticsService.getFinancialReport(
                com.construction.erp.security.TenantContext.getCurrentTenant(), startDate, endDate, reportType);
        return ResponseEntity.ok(report);
    }
}
