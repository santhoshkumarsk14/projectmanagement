package com.construction.erp.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * Project profitability analysis
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProfitabilityAnalysisResponse {
    private java.util.UUID projectId;
    private String projectName;
    private String projectStatus;
    
    // Revenue
    private BigDecimal contractValue;
    private BigDecimal totalInvoiced;
    private BigDecimal totalReceived;
    
    // Costs
    private BigDecimal laborCost;
    private BigDecimal materialCost;
    private BigDecimal equipmentCost;
    private BigDecimal subcontractorCost;
    private BigDecimal overheadCost;
    private BigDecimal totalCost;
    
    // Profitability
    private BigDecimal grossProfit; // contractValue - totalCost
    private Double grossMargin; // (grossProfit / contractValue) * 100
    private BigDecimal netProfit; // totalReceived - totalCost
    private Double netMargin; // (netProfit / totalReceived) * 100
    
    // Status
    private String profitabilityStatus; // PROFITABLE, BREAK_EVEN, LOSS_MAKING
}
