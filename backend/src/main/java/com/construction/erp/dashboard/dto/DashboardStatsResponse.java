package com.construction.erp.dashboard.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Dashboard Stats Response DTO - Unified statistics for the dashboard
 */
public class DashboardStatsResponse {

    // Project Statistics
    private Long totalProjects;
    private Long activeProjects;
    private Long completedProjects;
    private Long onHoldProjects;

    // Budget Statistics
    private BigDecimal totalBudgetAllocated;
    private BigDecimal totalBudgetUtilized;
    private Double budgetUtilizationPercentage;
    private BigDecimal totalRemainingBudget;

    // Site Statistics
    private Long activeSites;
    private Long totalSites;
    private Long tasksInProgress;
    private Long tasksCompleted;
    private Long tasksOverdue;

    // Invoice Statistics
    private Long pendingInvoices;
    private Long overdueInvoices;
    private BigDecimal totalPendingAmount;
    private BigDecimal totalOverdueAmount;
    private BigDecimal totalPaidAmount;

    // Inventory Statistics
    private Long lowStockItems;
    private Long outOfStockItems;
    private Long totalInventoryItems;
    private BigDecimal totalInventoryValue;

    // Expense Statistics
    private BigDecimal totalExpenses;
    private BigDecimal monthlyExpenses;
    private BigDecimal approvedExpenses;
    private BigDecimal pendingExpenses;

    // Performance Metrics
    private Double averageProjectCompletion;
    private Integer activeAlerts;
    private Integer unreadNotifications;
    private Long expiringDocumentsCount;
    private Long totalWorkersDeployed;

    private LocalDateTime lastUpdated;

    public DashboardStatsResponse() {
    }

    private DashboardStatsResponse(Builder builder) {
        this.totalProjects = builder.totalProjects;
        this.activeProjects = builder.activeProjects;
        this.completedProjects = builder.completedProjects;
        this.onHoldProjects = builder.onHoldProjects;
        this.totalBudgetAllocated = builder.totalBudgetAllocated;
        this.totalBudgetUtilized = builder.totalBudgetUtilized;
        this.budgetUtilizationPercentage = builder.budgetUtilizationPercentage;
        this.totalRemainingBudget = builder.totalRemainingBudget;
        this.activeSites = builder.activeSites;
        this.totalSites = builder.totalSites;
        this.tasksInProgress = builder.tasksInProgress;
        this.tasksCompleted = builder.tasksCompleted;
        this.tasksOverdue = builder.tasksOverdue;
        this.pendingInvoices = builder.pendingInvoices;
        this.overdueInvoices = builder.overdueInvoices;
        this.totalPendingAmount = builder.totalPendingAmount;
        this.totalOverdueAmount = builder.totalOverdueAmount;
        this.totalPaidAmount = builder.totalPaidAmount;
        this.lowStockItems = builder.lowStockItems;
        this.outOfStockItems = builder.outOfStockItems;
        this.totalInventoryItems = builder.totalInventoryItems;
        this.totalInventoryValue = builder.totalInventoryValue;
        this.totalExpenses = builder.totalExpenses;
        this.monthlyExpenses = builder.monthlyExpenses;
        this.approvedExpenses = builder.approvedExpenses;
        this.pendingExpenses = builder.pendingExpenses;
        this.averageProjectCompletion = builder.averageProjectCompletion;
        this.activeAlerts = builder.activeAlerts;
        this.unreadNotifications = builder.unreadNotifications;
        this.expiringDocumentsCount = builder.expiringDocumentsCount;
        this.totalWorkersDeployed = builder.totalWorkersDeployed;
        this.lastUpdated = builder.lastUpdated;
    }

    public static Builder builder() {
        return new Builder();
    }

    // Getters and Setters
    public Long getTotalProjects() {
        return totalProjects;
    }

    public void setTotalProjects(Long totalProjects) {
        this.totalProjects = totalProjects;
    }

    public Long getActiveProjects() {
        return activeProjects;
    }

    public void setActiveProjects(Long activeProjects) {
        this.activeProjects = activeProjects;
    }

    public Long getCompletedProjects() {
        return completedProjects;
    }

    public void setCompletedProjects(Long completedProjects) {
        this.completedProjects = completedProjects;
    }

    public Long getOnHoldProjects() {
        return onHoldProjects;
    }

    public void setOnHoldProjects(Long onHoldProjects) {
        this.onHoldProjects = onHoldProjects;
    }

    public BigDecimal getTotalBudgetAllocated() {
        return totalBudgetAllocated;
    }

    public void setTotalBudgetAllocated(BigDecimal totalBudgetAllocated) {
        this.totalBudgetAllocated = totalBudgetAllocated;
    }

    public BigDecimal getTotalBudgetUtilized() {
        return totalBudgetUtilized;
    }

    public void setTotalBudgetUtilized(BigDecimal totalBudgetUtilized) {
        this.totalBudgetUtilized = totalBudgetUtilized;
    }

    public Double getBudgetUtilizationPercentage() {
        return budgetUtilizationPercentage;
    }

    public void setBudgetUtilizationPercentage(Double budgetUtilizationPercentage) {
        this.budgetUtilizationPercentage = budgetUtilizationPercentage;
    }

    public BigDecimal getTotalRemainingBudget() {
        return totalRemainingBudget;
    }

    public void setTotalRemainingBudget(BigDecimal totalRemainingBudget) {
        this.totalRemainingBudget = totalRemainingBudget;
    }

    public Long getActiveSites() {
        return activeSites;
    }

    public void setActiveSites(Long activeSites) {
        this.activeSites = activeSites;
    }

    public Long getTotalSites() {
        return totalSites;
    }

    public void setTotalSites(Long totalSites) {
        this.totalSites = totalSites;
    }

    public Long getTasksInProgress() {
        return tasksInProgress;
    }

    public void setTasksInProgress(Long tasksInProgress) {
        this.tasksInProgress = tasksInProgress;
    }

    public Long getTasksCompleted() {
        return tasksCompleted;
    }

    public void setTasksCompleted(Long tasksCompleted) {
        this.tasksCompleted = tasksCompleted;
    }

    public Long getTasksOverdue() {
        return tasksOverdue;
    }

    public void setTasksOverdue(Long tasksOverdue) {
        this.tasksOverdue = tasksOverdue;
    }

    public Long getPendingInvoices() {
        return pendingInvoices;
    }

    public void setPendingInvoices(Long pendingInvoices) {
        this.pendingInvoices = pendingInvoices;
    }

    public Long getOverdueInvoices() {
        return overdueInvoices;
    }

    public void setOverdueInvoices(Long overdueInvoices) {
        this.overdueInvoices = overdueInvoices;
    }

    public BigDecimal getTotalPendingAmount() {
        return totalPendingAmount;
    }

    public void setTotalPendingAmount(BigDecimal totalPendingAmount) {
        this.totalPendingAmount = totalPendingAmount;
    }

    public BigDecimal getTotalOverdueAmount() {
        return totalOverdueAmount;
    }

    public void setTotalOverdueAmount(BigDecimal totalOverdueAmount) {
        this.totalOverdueAmount = totalOverdueAmount;
    }

    public BigDecimal getTotalPaidAmount() {
        return totalPaidAmount;
    }

    public void setTotalPaidAmount(BigDecimal totalPaidAmount) {
        this.totalPaidAmount = totalPaidAmount;
    }

    public Long getLowStockItems() {
        return lowStockItems;
    }

    public void setLowStockItems(Long lowStockItems) {
        this.lowStockItems = lowStockItems;
    }

    public Long getOutOfStockItems() {
        return outOfStockItems;
    }

    public void setOutOfStockItems(Long outOfStockItems) {
        this.outOfStockItems = outOfStockItems;
    }

    public Long getTotalInventoryItems() {
        return totalInventoryItems;
    }

    public void setTotalInventoryItems(Long totalInventoryItems) {
        this.totalInventoryItems = totalInventoryItems;
    }

    public BigDecimal getTotalInventoryValue() {
        return totalInventoryValue;
    }

    public void setTotalInventoryValue(BigDecimal totalInventoryValue) {
        this.totalInventoryValue = totalInventoryValue;
    }

    public BigDecimal getTotalExpenses() {
        return totalExpenses;
    }

    public void setTotalExpenses(BigDecimal totalExpenses) {
        this.totalExpenses = totalExpenses;
    }

    public BigDecimal getMonthlyExpenses() {
        return monthlyExpenses;
    }

    public void setMonthlyExpenses(BigDecimal monthlyExpenses) {
        this.monthlyExpenses = monthlyExpenses;
    }

    public BigDecimal getApprovedExpenses() {
        return approvedExpenses;
    }

    public void setApprovedExpenses(BigDecimal approvedExpenses) {
        this.approvedExpenses = approvedExpenses;
    }

    public BigDecimal getPendingExpenses() {
        return pendingExpenses;
    }

    public void setPendingExpenses(BigDecimal pendingExpenses) {
        this.pendingExpenses = pendingExpenses;
    }

    public Long getExpiringDocumentsCount() {
        return expiringDocumentsCount;
    }

    public void setExpiringDocumentsCount(Long expiringDocumentsCount) {
        this.expiringDocumentsCount = expiringDocumentsCount;
    }

    public Long getTotalWorkersDeployed() {
        return totalWorkersDeployed;
    }

    public void setTotalWorkersDeployed(Long totalWorkersDeployed) {
        this.totalWorkersDeployed = totalWorkersDeployed;
    }

    public Double getAverageProjectCompletion() {
        return averageProjectCompletion;
    }

    public void setAverageProjectCompletion(Double averageProjectCompletion) {
        this.averageProjectCompletion = averageProjectCompletion;
    }

    public Integer getActiveAlerts() {
        return activeAlerts;
    }

    public void setActiveAlerts(Integer activeAlerts) {
        this.activeAlerts = activeAlerts;
    }

    public Integer getUnreadNotifications() {
        return unreadNotifications;
    }

    public void setUnreadNotifications(Integer unreadNotifications) {
        this.unreadNotifications = unreadNotifications;
    }

    public LocalDateTime getLastUpdated() {
        return lastUpdated;
    }

    public void setLastUpdated(LocalDateTime lastUpdated) {
        this.lastUpdated = lastUpdated;
    }

    public static class Builder {
        private Long totalProjects;
        private Long activeProjects;
        private Long completedProjects;
        private Long onHoldProjects;
        private BigDecimal totalBudgetAllocated;
        private BigDecimal totalBudgetUtilized;
        private Double budgetUtilizationPercentage;
        private BigDecimal totalRemainingBudget;
        private Long activeSites;
        private Long totalSites;
        private Long tasksInProgress;
        private Long tasksCompleted;
        private Long tasksOverdue;
        private Long pendingInvoices;
        private Long overdueInvoices;
        private BigDecimal totalPendingAmount;
        private BigDecimal totalOverdueAmount;
        private BigDecimal totalPaidAmount;
        private Long lowStockItems;
        private Long outOfStockItems;
        private Long totalInventoryItems;
        private BigDecimal totalInventoryValue;
        private BigDecimal totalExpenses;
        private BigDecimal monthlyExpenses;
        private BigDecimal approvedExpenses;
        private BigDecimal pendingExpenses;
        private Double averageProjectCompletion;
        private Integer activeAlerts;
        private Integer unreadNotifications;
        private Long expiringDocumentsCount;
        private Long totalWorkersDeployed;
        private LocalDateTime lastUpdated;

        public Builder totalProjects(Long totalProjects) {
            this.totalProjects = totalProjects;
            return this;
        }

        public Builder activeProjects(Long activeProjects) {
            this.activeProjects = activeProjects;
            return this;
        }

        public Builder completedProjects(Long completedProjects) {
            this.completedProjects = completedProjects;
            return this;
        }

        public Builder onHoldProjects(Long onHoldProjects) {
            this.onHoldProjects = onHoldProjects;
            return this;
        }

        public Builder totalBudgetAllocated(BigDecimal totalBudgetAllocated) {
            this.totalBudgetAllocated = totalBudgetAllocated;
            return this;
        }

        public Builder totalBudgetUtilized(BigDecimal totalBudgetUtilized) {
            this.totalBudgetUtilized = totalBudgetUtilized;
            return this;
        }

        public Builder budgetUtilizationPercentage(Double budgetUtilizationPercentage) {
            this.budgetUtilizationPercentage = budgetUtilizationPercentage;
            return this;
        }

        public Builder totalRemainingBudget(BigDecimal totalRemainingBudget) {
            this.totalRemainingBudget = totalRemainingBudget;
            return this;
        }

        public Builder activeSites(Long activeSites) {
            this.activeSites = activeSites;
            return this;
        }

        public Builder totalSites(Long totalSites) {
            this.totalSites = totalSites;
            return this;
        }

        public Builder tasksInProgress(Long tasksInProgress) {
            this.tasksInProgress = tasksInProgress;
            return this;
        }

        public Builder tasksCompleted(Long tasksCompleted) {
            this.tasksCompleted = tasksCompleted;
            return this;
        }

        public Builder tasksOverdue(Long tasksOverdue) {
            this.tasksOverdue = tasksOverdue;
            return this;
        }

        public Builder pendingInvoices(Long pendingInvoices) {
            this.pendingInvoices = pendingInvoices;
            return this;
        }

        public Builder overdueInvoices(Long overdueInvoices) {
            this.overdueInvoices = overdueInvoices;
            return this;
        }

        public Builder totalPendingAmount(BigDecimal totalPendingAmount) {
            this.totalPendingAmount = totalPendingAmount;
            return this;
        }

        public Builder totalOverdueAmount(BigDecimal totalOverdueAmount) {
            this.totalOverdueAmount = totalOverdueAmount;
            return this;
        }

        public Builder totalPaidAmount(BigDecimal totalPaidAmount) {
            this.totalPaidAmount = totalPaidAmount;
            return this;
        }

        public Builder lowStockItems(Long lowStockItems) {
            this.lowStockItems = lowStockItems;
            return this;
        }

        public Builder outOfStockItems(Long outOfStockItems) {
            this.outOfStockItems = outOfStockItems;
            return this;
        }

        public Builder totalInventoryItems(Long totalInventoryItems) {
            this.totalInventoryItems = totalInventoryItems;
            return this;
        }

        public Builder totalInventoryValue(BigDecimal totalInventoryValue) {
            this.totalInventoryValue = totalInventoryValue;
            return this;
        }

        public Builder totalExpenses(BigDecimal totalExpenses) {
            this.totalExpenses = totalExpenses;
            return this;
        }

        public Builder monthlyExpenses(BigDecimal monthlyExpenses) {
            this.monthlyExpenses = monthlyExpenses;
            return this;
        }

        public Builder approvedExpenses(BigDecimal approvedExpenses) {
            this.approvedExpenses = approvedExpenses;
            return this;
        }

        public Builder pendingExpenses(BigDecimal pendingExpenses) {
            this.pendingExpenses = pendingExpenses;
            return this;
        }

        public Builder averageProjectCompletion(Double averageProjectCompletion) {
            this.averageProjectCompletion = averageProjectCompletion;
            return this;
        }

        public Builder activeAlerts(Integer activeAlerts) {
            this.activeAlerts = activeAlerts;
            return this;
        }

        public Builder unreadNotifications(Integer unreadNotifications) {
            this.unreadNotifications = unreadNotifications;
            return this;
        }

        public Builder expiringDocumentsCount(Long expiringDocumentsCount) {
            this.expiringDocumentsCount = expiringDocumentsCount;
            return this;
        }

        public Builder totalWorkersDeployed(Long totalWorkersDeployed) {
            this.totalWorkersDeployed = totalWorkersDeployed;
            return this;
        }

        public Builder lastUpdated(LocalDateTime lastUpdated) {
            this.lastUpdated = lastUpdated;
            return this;
        }

        public DashboardStatsResponse build() {
            return new DashboardStatsResponse(this);
        }
    }
}
