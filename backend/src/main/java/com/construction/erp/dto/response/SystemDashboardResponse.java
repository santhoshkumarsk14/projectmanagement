package com.construction.erp.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * System-wide dashboard for OPERATIONS_ADMIN
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SystemDashboardResponse {
    private Integer totalProjects;
    private Integer activeProjects;
    private Integer onHoldProjects;
    private Integer completedProjects;
    
    private Integer totalWorkers;
    private Integer deployedWorkers;
    private Integer availableWorkers;
    
    private Integer projectsNeedingSupervisor;
    private Integer projectsWithBudgetIssues;
    private Integer pendingApprovals;
    
    private java.util.List<ProjectSummary> recentProjects;
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProjectSummary {
        private java.util.UUID projectId;
        private String projectName;
        private String status;
        private String supervisorName;
        private Integer workersDeployed;
        private java.time.LocalDate startDate;
    }
}
