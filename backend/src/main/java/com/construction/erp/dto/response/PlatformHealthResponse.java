package com.construction.erp.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Platform health status for SUPER_ADMIN monitoring
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PlatformHealthResponse {
    private String overallStatus; // HEALTHY, DEGRADED, DOWN
    private java.time.LocalDateTime checkedAt;
    
    // Service health
    private ServiceHealth databaseHealth;
    private ServiceHealth cacheHealth;
    private ServiceHealth queueHealth;
    private ServiceHealth storageHealth;
    
    // Performance metrics
    private Double averageResponseTimeMs;
    private Double errorRate; // % of requests with errors
    private Integer requestsPerMinute;
    
    // System metrics
    private Integer totalTenants;
    private Integer activeTenants;
    private Integer suspendedTenants;
    
    // Resource utilization
    private Double cpuUtilization; // %
    private Double memoryUtilization; // %
    private Double diskUtilization; // %
    
    // Alerts
    private java.util.List<String> activeAlerts;
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ServiceHealth {
        private String status; // UP, DOWN, DEGRADED
        private Long responseTimeMs;
        private String lastError;
        private java.time.LocalDateTime lastChecked;
    }
}
