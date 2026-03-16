package com.construction.erp.site.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * DTO for Logs Summary Response - Daily log summary for sites
 */
public class LogsSummaryResponse {
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID siteId;
    private String siteName;
    private LocalDate summaryDate;
    private Integer totalLogs;
    private Integer safetyLogs;
    private Integer progressLogs;
    private Integer issueLogs;
    private Integer equipmentLogs;
    private Integer weatherLogs;
    private List<DailyLogResponse> recentLogs;
    private String summaryNotes;
    private LocalDateTime generatedAt;

    public LogsSummaryResponse() {
    }

    private LogsSummaryResponse(Builder builder) {
        this.siteId = builder.siteId;
        this.siteName = builder.siteName;
        this.summaryDate = builder.summaryDate;
        this.totalLogs = builder.totalLogs;
        this.safetyLogs = builder.safetyLogs;
        this.progressLogs = builder.progressLogs;
        this.issueLogs = builder.issueLogs;
        this.equipmentLogs = builder.equipmentLogs;
        this.weatherLogs = builder.weatherLogs;
        this.recentLogs = builder.recentLogs;
        this.summaryNotes = builder.summaryNotes;
        this.generatedAt = builder.generatedAt;
    }

    public static Builder builder() {
        return new Builder();
    }

    // Getters and Setters
    public UUID getSiteId() {
        return siteId;
    }

    public void setSiteId(UUID siteId) {
        this.siteId = siteId;
    }

    public String getSiteName() {
        return siteName;
    }

    public void setSiteName(String siteName) {
        this.siteName = siteName;
    }

    public LocalDate getSummaryDate() {
        return summaryDate;
    }

    public void setSummaryDate(LocalDate summaryDate) {
        this.summaryDate = summaryDate;
    }

    public Integer getTotalLogs() {
        return totalLogs;
    }

    public void setTotalLogs(Integer totalLogs) {
        this.totalLogs = totalLogs;
    }

    public Integer getSafetyLogs() {
        return safetyLogs;
    }

    public void setSafetyLogs(Integer safetyLogs) {
        this.safetyLogs = safetyLogs;
    }

    public Integer getProgressLogs() {
        return progressLogs;
    }

    public void setProgressLogs(Integer progressLogs) {
        this.progressLogs = progressLogs;
    }

    public Integer getIssueLogs() {
        return issueLogs;
    }

    public void setIssueLogs(Integer issueLogs) {
        this.issueLogs = issueLogs;
    }

    public Integer getEquipmentLogs() {
        return equipmentLogs;
    }

    public void setEquipmentLogs(Integer equipmentLogs) {
        this.equipmentLogs = equipmentLogs;
    }

    public Integer getWeatherLogs() {
        return weatherLogs;
    }

    public void setWeatherLogs(Integer weatherLogs) {
        this.weatherLogs = weatherLogs;
    }

    public List<DailyLogResponse> getRecentLogs() {
        return recentLogs;
    }

    public void setRecentLogs(List<DailyLogResponse> recentLogs) {
        this.recentLogs = recentLogs;
    }

    public String getSummaryNotes() {
        return summaryNotes;
    }

    public void setSummaryNotes(String summaryNotes) {
        this.summaryNotes = summaryNotes;
    }

    public LocalDateTime getGeneratedAt() {
        return generatedAt;
    }

    public void setGeneratedAt(LocalDateTime generatedAt) {
        this.generatedAt = generatedAt;
    }

    public static class Builder {
        @JdbcTypeCode(SqlTypes.CHAR)
        private UUID siteId;
        private String siteName;
        private LocalDate summaryDate;
        private Integer totalLogs;
        private Integer safetyLogs;
        private Integer progressLogs;
        private Integer issueLogs;
        private Integer equipmentLogs;
        private Integer weatherLogs;
        private List<DailyLogResponse> recentLogs;
        private String summaryNotes;
        private LocalDateTime generatedAt;

        public Builder siteId(UUID siteId) {
            this.siteId = siteId;
            return this;
        }

        public Builder siteName(String siteName) {
            this.siteName = siteName;
            return this;
        }

        public Builder summaryDate(LocalDate summaryDate) {
            this.summaryDate = summaryDate;
            return this;
        }

        public Builder totalLogs(Integer totalLogs) {
            this.totalLogs = totalLogs;
            return this;
        }

        public Builder safetyLogs(Integer safetyLogs) {
            this.safetyLogs = safetyLogs;
            return this;
        }

        public Builder progressLogs(Integer progressLogs) {
            this.progressLogs = progressLogs;
            return this;
        }

        public Builder issueLogs(Integer issueLogs) {
            this.issueLogs = issueLogs;
            return this;
        }

        public Builder equipmentLogs(Integer equipmentLogs) {
            this.equipmentLogs = equipmentLogs;
            return this;
        }

        public Builder weatherLogs(Integer weatherLogs) {
            this.weatherLogs = weatherLogs;
            return this;
        }

        public Builder recentLogs(List<DailyLogResponse> recentLogs) {
            this.recentLogs = recentLogs;
            return this;
        }

        public Builder summaryNotes(String summaryNotes) {
            this.summaryNotes = summaryNotes;
            return this;
        }

        public Builder generatedAt(LocalDateTime generatedAt) {
            this.generatedAt = generatedAt;
            return this;
        }

        public LogsSummaryResponse build() {
            return new LogsSummaryResponse(this);
        }
    }
}
