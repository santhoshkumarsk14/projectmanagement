package com.construction.erp.dashboard.dto;

import java.util.List;

/**
 * Dashboard Response DTO - Combined dashboard data wrapper
 */
public class DashboardResponse {

    private DashboardStatsResponse stats;
    private List<ActivityResponse> recentActivity;
    private List<AlertResponse> alerts;
    private Long unreadNotificationCount;
    private String tenantId;

    public DashboardResponse() {
    }

    private DashboardResponse(Builder builder) {
        this.stats = builder.stats;
        this.recentActivity = builder.recentActivity;
        this.alerts = builder.alerts;
        this.unreadNotificationCount = builder.unreadNotificationCount;
        this.tenantId = builder.tenantId;
    }

    public static Builder builder() {
        return new Builder();
    }

    public DashboardStatsResponse getStats() {
        return stats;
    }

    public void setStats(DashboardStatsResponse stats) {
        this.stats = stats;
    }

    public List<ActivityResponse> getRecentActivity() {
        return recentActivity;
    }

    public void setRecentActivity(List<ActivityResponse> recentActivity) {
        this.recentActivity = recentActivity;
    }

    public List<AlertResponse> getAlerts() {
        return alerts;
    }

    public void setAlerts(List<AlertResponse> alerts) {
        this.alerts = alerts;
    }

    public Long getUnreadNotificationCount() {
        return unreadNotificationCount;
    }

    public void setUnreadNotificationCount(Long unreadNotificationCount) {
        this.unreadNotificationCount = unreadNotificationCount;
    }

    public String getTenantId() {
        return tenantId;
    }

    public void setTenantId(String tenantId) {
        this.tenantId = tenantId;
    }

    public static class Builder {
        private DashboardStatsResponse stats;
        private List<ActivityResponse> recentActivity;
        private List<AlertResponse> alerts;
        private Long unreadNotificationCount;
        private String tenantId;

        public Builder stats(DashboardStatsResponse stats) {
            this.stats = stats;
            return this;
        }

        public Builder recentActivity(List<ActivityResponse> recentActivity) {
            this.recentActivity = recentActivity;
            return this;
        }

        public Builder alerts(List<AlertResponse> alerts) {
            this.alerts = alerts;
            return this;
        }

        public Builder unreadNotificationCount(Long unreadNotificationCount) {
            this.unreadNotificationCount = unreadNotificationCount;
            return this;
        }

        public Builder tenantId(String tenantId) {
            this.tenantId = tenantId;
            return this;
        }

        public DashboardResponse build() {
            return new DashboardResponse(this);
        }
    }
}
