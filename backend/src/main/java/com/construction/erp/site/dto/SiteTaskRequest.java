package com.construction.erp.site.dto;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.construction.erp.site.entity.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.UUID;

/**
 * DTO for creating/updating SiteTask
 */
public class SiteTaskRequest {

    @NotNull(message = "Project ID is required")
    @JdbcTypeCode(SqlTypes.CHAR)
    private UUID projectId;

    @NotBlank(message = "Task title is required")
    private String title;

    private String description;

    private String assignedTeam;

    @NotNull(message = "Status is required")
    private TaskStatus status;

    private Integer progressPercentage;

    private LocalDate dueDate;

    public SiteTaskRequest() {
    }

    public SiteTaskRequest(UUID projectId, String title, String description, String assignedTeam,
            TaskStatus status, Integer progressPercentage, LocalDate dueDate) {
        this.projectId = projectId;
        this.title = title;
        this.description = description;
        this.assignedTeam = assignedTeam;
        this.status = status;
        this.progressPercentage = progressPercentage;
        this.dueDate = dueDate;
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

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getAssignedTeam() {
        return assignedTeam;
    }

    public void setAssignedTeam(String assignedTeam) {
        this.assignedTeam = assignedTeam;
    }

    public TaskStatus getStatus() {
        return status;
    }

    public void setStatus(TaskStatus status) {
        this.status = status;
    }

    public Integer getProgressPercentage() {
        return progressPercentage;
    }

    public void setProgressPercentage(Integer progressPercentage) {
        this.progressPercentage = progressPercentage;
    }

    public LocalDate getDueDate() {
        return dueDate;
    }

    public void setDueDate(LocalDate dueDate) {
        this.dueDate = dueDate;
    }

    public static class Builder {
        @JdbcTypeCode(SqlTypes.CHAR)
        private UUID projectId;
        private String title;
        private String description;
        private String assignedTeam;
        private TaskStatus status;
        private Integer progressPercentage;
        private LocalDate dueDate;

        public Builder projectId(UUID projectId) {
            this.projectId = projectId;
            return this;
        }

        public Builder title(String title) {
            this.title = title;
            return this;
        }

        public Builder description(String description) {
            this.description = description;
            return this;
        }

        public Builder assignedTeam(String assignedTeam) {
            this.assignedTeam = assignedTeam;
            return this;
        }

        public Builder status(TaskStatus status) {
            this.status = status;
            return this;
        }

        public Builder progressPercentage(Integer progressPercentage) {
            this.progressPercentage = progressPercentage;
            return this;
        }

        public Builder dueDate(LocalDate dueDate) {
            this.dueDate = dueDate;
            return this;
        }

        public SiteTaskRequest build() {
            return new SiteTaskRequest(projectId, title, description, assignedTeam, status, progressPercentage,
                    dueDate);
        }
    }
}
