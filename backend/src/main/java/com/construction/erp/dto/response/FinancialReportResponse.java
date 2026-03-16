package com.construction.erp.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.Map;

/**
 * Comprehensive financial report
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FinancialReportResponse {
    private String reportType; // PROFIT_AND_LOSS, BALANCE_SHEET, CASH_FLOW
    private java.time.LocalDate startDate;
    private java.time.LocalDate endDate;
    
    // Profit & Loss Statement
    private ProfitAndLossStatement profitAndLoss;
    
    // Balance Sheet
    private BalanceSheet balanceSheet;
    
    // Cash Flow Statement
    private CashFlowStatement cashFlow;
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProfitAndLossStatement {
        private BigDecimal totalRevenue;
        private BigDecimal totalExpenses;
        private BigDecimal grossProfit;
        private BigDecimal operatingExpenses;
        private BigDecimal netProfit;
        private Map<String, BigDecimal> revenueBreakdown; // By project
        private Map<String, BigDecimal> expenseBreakdown; // By category
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class BalanceSheet {
        private BigDecimal totalAssets;
        private BigDecimal totalLiabilities;
        private BigDecimal equity;
        private BigDecimal currentAssets;
        private BigDecimal currentLiabilities;
        private BigDecimal accountsReceivable;
        private BigDecimal accountsPayable;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CashFlowStatement {
        private BigDecimal operatingCashFlow;
        private BigDecimal investingCashFlow;
        private BigDecimal financingCashFlow;
        private BigDecimal netCashFlow;
        private BigDecimal openingBalance;
        private BigDecimal closingBalance;
    }
}
