package com.construction.erp.dashboard.dto;

import java.time.LocalDateTime;

/**
 * Activity Response DTO - Represents a single activity item in the activity
 * feed
 */
public class ActivityResponse {

    private String id;
    private String type; // PROJECT_CREATED, TASK_COMPLETED, INVOICE_PAID, etc.
    private String description;
    private LocalDateTime timestamp;
    private String entityType; // PROJECT, TASK, INVOICE, etc.
    private String entityId; // Reference to the entity
    private String userName; // User who performed the action
    private String projectName; // Associated project name

    public ActivityResponse() {
    }

    private ActivityResponse(Builder builder) {
        this.id = builder.id;
        this.type = builder.type;
        this.description = builder.description;
        this.timestamp = builder.timestamp;
        this.entityType = builder.entityType;
        this.entityId = builder.entityId;
        this.userName = builder.userName;
        this.projectName = builder.projectName;
    }

    public static Builder builder() {
        return new Builder();
    }

    // Getters and Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }

    public String getEntityType() {
        return entityType;
    }

    public void setEntityType(String entityType) {
        this.entityType = entityType;
    }

    public String getEntityId() {
        return entityId;
    }

    public void setEntityId(String entityId) {
        this.entityId = entityId;
    }

    public String getUserName() {
        return userName;
    }

    public void setUserName(String userName) {
        this.userName = userName;
    }

    public String getProjectName() {
        return projectName;
    }

    public void setProjectName(String projectName) {
        this.projectName = projectName;
    }

    public static class Builder {
        private String id;
        private String type;
        private String description;
        private LocalDateTime timestamp;
        private String entityType;
        private String entityId;
        private String userName;
        private String projectName;

        public Builder id(String id) {
            this.id = id;
            return this;
        }

        public Builder type(String type) {
            this.type = type;
            return this;
        }

        public Builder description(String description) {
            this.description = description;
            return this;
        }

        public Builder timestamp(LocalDateTime timestamp) {
            this.timestamp = timestamp;
            return this;
        }

        public Builder entityType(String entityType) {
            this.entityType = entityType;
            return this;
        }

        public Builder entityId(String entityId) {
            this.entityId = entityId;
            return this;
        }

        public Builder userName(String userName) {
            this.userName = userName;
            return this;
        }

        public Builder projectName(String projectName) {
            this.projectName = projectName;
            return this;
        }

        public ActivityResponse build() {
            return new ActivityResponse(this);
        }
    }
}
