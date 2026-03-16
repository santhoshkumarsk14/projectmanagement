package com.construction.erp.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Tenant usage metrics for platform monitoring
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TenantUsageResponse {
    private java.util.UUID tenantId;
    private String organizationName;
    private String planType; // FREE, STARTER, PROFESSIONAL, ENTERPRISE
    
    // User metrics
    private Integer totalUsers;
    private Integer activeUsers;
    private Integer inactiveUsers;
    
    // Project metrics
    private Integer totalProjects;
    private Integer activeProjects;
    private Integer completedProjects;
    
    // Storage metrics
    private Long storageUsedMB;
    private Long storageQuotaMB;
    private Double storageUtilization; // %
    
    // API metrics
    private Long apiCallsThisMonth;
    private Long apiCallsQuota;
    private Double apiUtilization; // %
    
    // Financial metrics
    private java.math.BigDecimal monthlyRevenue;
    private java.math.BigDecimal totalRevenueLifetime;
    private String billingStatus; // CURRENT, OVERDUE, SUSPENDED
    
    // Activity metrics
    private java.time.LocalDate lastLoginDate;
    private java.time.LocalDate createdDate;
    private Integer daysActive;
}
