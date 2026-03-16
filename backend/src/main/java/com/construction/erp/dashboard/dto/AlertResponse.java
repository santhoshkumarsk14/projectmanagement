package com.construction.erp.dashboard.dto;

import java.time.LocalDateTime;

/**
 * Alert Response DTO - Represents system alerts and notifications
 */
public class AlertResponse {

    private String id;
    private String type; // BUDGET_WARNING, TASK_OVERDUE, INVOICE_DUE, etc.
    private String message;
    private String severity; // LOW, MEDIUM, HIGH, CRITICAL
    private LocalDateTime timestamp;
    private String actionUrl; // URL to take action
    private Boolean isRead;
    private String category; // BUDGET, TASK, INVOICE, INVENTORY, etc.

    public AlertResponse() {
    }

    private AlertResponse(Builder builder) {
        this.id = builder.id;
        this.type = builder.type;
        this.message = builder.message;
        this.severity = builder.severity;
        this.timestamp = builder.timestamp;
        this.actionUrl = builder.actionUrl;
        this.isRead = builder.isRead;
        this.category = builder.category;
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

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getSeverity() {
        return severity;
    }

    public void setSeverity(String severity) {
        this.severity = severity;
    }

    public LocalDateTime getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }

    public String getActionUrl() {
        return actionUrl;
    }

    public void setActionUrl(String actionUrl) {
        this.actionUrl = actionUrl;
    }

    public Boolean getIsRead() {
        return isRead;
    }

    public void setIsRead(Boolean isRead) {
        this.isRead = isRead;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public static class Builder {
        private String id;
        private String type;
        private String message;
        private String severity;
        private LocalDateTime timestamp;
        private String actionUrl;
        private Boolean isRead;
        private String category;

        public Builder id(String id) {
            this.id = id;
            return this;
        }

        public Builder type(String type) {
            this.type = type;
            return this;
        }

        public Builder message(String message) {
            this.message = message;
            return this;
        }

        public Builder severity(String severity) {
            this.severity = severity;
            return this;
        }

        public Builder timestamp(LocalDateTime timestamp) {
            this.timestamp = timestamp;
            return this;
        }

        public Builder actionUrl(String actionUrl) {
            this.actionUrl = actionUrl;
            return this;
        }

        public Builder isRead(Boolean isRead) {
            this.isRead = isRead;
            return this;
        }

        public Builder category(String category) {
            this.category = category;
            return this;
        }

        public AlertResponse build() {
            return new AlertResponse(this);
        }
    }
}
