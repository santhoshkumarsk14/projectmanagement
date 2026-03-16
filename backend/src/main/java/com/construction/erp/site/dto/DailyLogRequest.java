package com.construction.erp.site.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.site.entity.LogType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * DTO for creating/updating DailyLog
 */
public class DailyLogRequest {

    @NotNull(message = "Project ID is required")
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID projectId;

    @NotBlank(message = "Reported by is required")
    private String reportedBy;

    @NotBlank(message = "Action is required")
    private String action;

    @NotNull(message = "Log type is required")
    private LogType type;

    private LocalDateTime logTime;

    public DailyLogRequest() {
    }

    public DailyLogRequest(UUID projectId, String reportedBy, String action, LogType type, LocalDateTime logTime) {
        this.projectId = projectId;
        this.reportedBy = reportedBy;
        this.action = action;
        this.type = type;
        this.logTime = logTime;
    }

    public static Builder builder() {
        return new Builder();
    }

    // Getters and Setters
    public UUID getProjectId() {
        return projectId;
    }

    public void setProjectId(UUID projectId) {
        this.projectId = projectId;
    }

    public String getReportedBy() {
        return reportedBy;
    }

    public void setReportedBy(String reportedBy) {
        this.reportedBy = reportedBy;
    }

    public String getAction() {
        return action;
    }

    public void setAction(String action) {
        this.action = action;
    }

    public LogType getType() {
        return type;
    }

    public void setType(LogType type) {
        this.type = type;
    }

    public LocalDateTime getLogTime() {
        return logTime;
    }

    public void setLogTime(LocalDateTime logTime) {
        this.logTime = logTime;
    }

    public static class Builder {
        @JdbcTypeCode(SqlTypes.CHAR)
        private UUID projectId;
        private String reportedBy;
        private String action;
        private LogType type;
        private LocalDateTime logTime;

        public Builder projectId(UUID projectId) {
            this.projectId = projectId;
            return this;
        }

        public Builder reportedBy(String reportedBy) {
            this.reportedBy = reportedBy;
            return this;
        }

        public Builder action(String action) {
            this.action = action;
            return this;
        }

        public Builder type(LogType type) {
            this.type = type;
            return this;
        }

        public Builder logTime(LocalDateTime logTime) {
            this.logTime = logTime;
            return this;
        }

        public DailyLogRequest build() {
            return new DailyLogRequest(projectId, reportedBy, action, type, logTime);
        }
    }
}
