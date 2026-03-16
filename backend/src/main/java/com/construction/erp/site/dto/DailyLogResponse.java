package com.construction.erp.site.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.site.entity.LogType;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * DTO for DailyLog Response
 */
public class DailyLogResponse {
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID id;
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID projectId;
    private String projectName;
    private String reportedBy;
    private String action;
    private LogType type;
    private LocalDateTime logTime;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public DailyLogResponse() {
    }

    private DailyLogResponse(Builder builder) {
        this.id = builder.id;
        this.projectId = builder.projectId;
        this.projectName = builder.projectName;
        this.reportedBy = builder.reportedBy;
        this.action = builder.action;
        this.type = builder.type;
        this.logTime = builder.logTime;
        this.createdAt = builder.createdAt;
        this.updatedAt = builder.updatedAt;
    }

    public static Builder builder() {
        return new Builder();
    }

    // Getters and Setters
    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public UUID getProjectId() {
        return projectId;
    }

    public void setProjectId(UUID projectId) {
        this.projectId = projectId;
    }

    public String getProjectName() {
        return projectName;
    }

    public void setProjectName(String projectName) {
        this.projectName = projectName;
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

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public static class Builder {
        @JdbcTypeCode(SqlTypes.CHAR)
        private UUID id;
        @JdbcTypeCode(SqlTypes.CHAR)
        private UUID projectId;
        private String projectName;
        private String reportedBy;
        private String action;
        private LogType type;
        private LocalDateTime logTime;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;

        public Builder id(UUID id) {
            this.id = id;
            return this;
        }

        public Builder projectId(UUID projectId) {
            this.projectId = projectId;
            return this;
        }

        public Builder projectName(String projectName) {
            this.projectName = projectName;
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

        public Builder createdAt(LocalDateTime createdAt) {
            this.createdAt = createdAt;
            return this;
        }

        public Builder updatedAt(LocalDateTime updatedAt) {
            this.updatedAt = updatedAt;
            return this;
        }

        public DailyLogResponse build() {
            return new DailyLogResponse(this);
        }
    }
}
