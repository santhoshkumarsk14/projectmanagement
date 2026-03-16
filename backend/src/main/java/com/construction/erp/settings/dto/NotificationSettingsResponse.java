package com.construction.erp.settings.dto;

/**
 * DTO for Notification Settings Response
 */
public class NotificationSettingsResponse {

    private String id;
    private Boolean emailNotificationsEnabled;
    private Boolean pushNotificationsEnabled;
    private Boolean smsNotificationsEnabled;
    private Boolean projectUpdatesEnabled;
    private Boolean invoiceNotificationsEnabled;
    private Boolean budgetAlertsEnabled;
    private Boolean inventoryAlertsEnabled;
    private Boolean taskRemindersEnabled;
    private Boolean dailyDigestEnabled;
    private Boolean weeklyReportEnabled;
    private String notificationFooter;
    private String notificationSenderName;
    private String defaultNotificationEmail;
    private String notificationFrequency;
    private Boolean quietHoursEnabled;
    private String quietHoursStart;
    private String quietHoursEnd;
    private String createdAt;
    private String updatedAt;

    public NotificationSettingsResponse() {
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

    public Boolean getEmailNotificationsEnabled() {
        return emailNotificationsEnabled;
    }

    public void setEmailNotificationsEnabled(Boolean emailNotificationsEnabled) {
        this.emailNotificationsEnabled = emailNotificationsEnabled;
    }

    public Boolean getPushNotificationsEnabled() {
        return pushNotificationsEnabled;
    }

    public void setPushNotificationsEnabled(Boolean pushNotificationsEnabled) {
        this.pushNotificationsEnabled = pushNotificationsEnabled;
    }

    public Boolean getSmsNotificationsEnabled() {
        return smsNotificationsEnabled;
    }

    public void setSmsNotificationsEnabled(Boolean smsNotificationsEnabled) {
        this.smsNotificationsEnabled = smsNotificationsEnabled;
    }

    public Boolean getProjectUpdatesEnabled() {
        return projectUpdatesEnabled;
    }

    public void setProjectUpdatesEnabled(Boolean projectUpdatesEnabled) {
        this.projectUpdatesEnabled = projectUpdatesEnabled;
    }

    public Boolean getInvoiceNotificationsEnabled() {
        return invoiceNotificationsEnabled;
    }

    public void setInvoiceNotificationsEnabled(Boolean invoiceNotificationsEnabled) {
        this.invoiceNotificationsEnabled = invoiceNotificationsEnabled;
    }

    public Boolean getBudgetAlertsEnabled() {
        return budgetAlertsEnabled;
    }

    public void setBudgetAlertsEnabled(Boolean budgetAlertsEnabled) {
        this.budgetAlertsEnabled = budgetAlertsEnabled;
    }

    public Boolean getInventoryAlertsEnabled() {
        return inventoryAlertsEnabled;
    }

    public void setInventoryAlertsEnabled(Boolean inventoryAlertsEnabled) {
        this.inventoryAlertsEnabled = inventoryAlertsEnabled;
    }

    public Boolean getTaskRemindersEnabled() {
        return taskRemindersEnabled;
    }

    public void setTaskRemindersEnabled(Boolean taskRemindersEnabled) {
        this.taskRemindersEnabled = taskRemindersEnabled;
    }

    public Boolean getDailyDigestEnabled() {
        return dailyDigestEnabled;
    }

    public void setDailyDigestEnabled(Boolean dailyDigestEnabled) {
        this.dailyDigestEnabled = dailyDigestEnabled;
    }

    public Boolean getWeeklyReportEnabled() {
        return weeklyReportEnabled;
    }

    public void setWeeklyReportEnabled(Boolean weeklyReportEnabled) {
        this.weeklyReportEnabled = weeklyReportEnabled;
    }

    public String getNotificationFooter() {
        return notificationFooter;
    }

    public void setNotificationFooter(String notificationFooter) {
        this.notificationFooter = notificationFooter;
    }

    public String getNotificationSenderName() {
        return notificationSenderName;
    }

    public void setNotificationSenderName(String notificationSenderName) {
        this.notificationSenderName = notificationSenderName;
    }

    public String getDefaultNotificationEmail() {
        return defaultNotificationEmail;
    }

    public void setDefaultNotificationEmail(String defaultNotificationEmail) {
        this.defaultNotificationEmail = defaultNotificationEmail;
    }

    public String getNotificationFrequency() {
        return notificationFrequency;
    }

    public void setNotificationFrequency(String notificationFrequency) {
        this.notificationFrequency = notificationFrequency;
    }

    public Boolean getQuietHoursEnabled() {
        return quietHoursEnabled;
    }

    public void setQuietHoursEnabled(Boolean quietHoursEnabled) {
        this.quietHoursEnabled = quietHoursEnabled;
    }

    public String getQuietHoursStart() {
        return quietHoursStart;
    }

    public void setQuietHoursStart(String quietHoursStart) {
        this.quietHoursStart = quietHoursStart;
    }

    public String getQuietHoursEnd() {
        return quietHoursEnd;
    }

    public void setQuietHoursEnd(String quietHoursEnd) {
        this.quietHoursEnd = quietHoursEnd;
    }

    public String getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(String createdAt) {
        this.createdAt = createdAt;
    }

    public String getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(String updatedAt) {
        this.updatedAt = updatedAt;
    }

    public static class Builder {
        private String id;
        private Boolean emailNotificationsEnabled;
        private Boolean pushNotificationsEnabled;
        private Boolean smsNotificationsEnabled;
        private Boolean projectUpdatesEnabled;
        private Boolean invoiceNotificationsEnabled;
        private Boolean budgetAlertsEnabled;
        private Boolean inventoryAlertsEnabled;
        private Boolean taskRemindersEnabled;
        private Boolean dailyDigestEnabled;
        private Boolean weeklyReportEnabled;
        private String notificationFooter;
        private String notificationSenderName;
        private String defaultNotificationEmail;
        private String notificationFrequency;
        private Boolean quietHoursEnabled;
        private String quietHoursStart;
        private String quietHoursEnd;
        private String createdAt;
        private String updatedAt;

        public Builder id(String id) {
            this.id = id;
            return this;
        }

        public Builder emailNotificationsEnabled(Boolean emailNotificationsEnabled) {
            this.emailNotificationsEnabled = emailNotificationsEnabled;
            return this;
        }

        public Builder pushNotificationsEnabled(Boolean pushNotificationsEnabled) {
            this.pushNotificationsEnabled = pushNotificationsEnabled;
            return this;
        }

        public Builder smsNotificationsEnabled(Boolean smsNotificationsEnabled) {
            this.smsNotificationsEnabled = smsNotificationsEnabled;
            return this;
        }

        public Builder projectUpdatesEnabled(Boolean projectUpdatesEnabled) {
            this.projectUpdatesEnabled = projectUpdatesEnabled;
            return this;
        }

        public Builder invoiceNotificationsEnabled(Boolean invoiceNotificationsEnabled) {
            this.invoiceNotificationsEnabled = invoiceNotificationsEnabled;
            return this;
        }

        public Builder budgetAlertsEnabled(Boolean budgetAlertsEnabled) {
            this.budgetAlertsEnabled = budgetAlertsEnabled;
            return this;
        }

        public Builder inventoryAlertsEnabled(Boolean inventoryAlertsEnabled) {
            this.inventoryAlertsEnabled = inventoryAlertsEnabled;
            return this;
        }

        public Builder taskRemindersEnabled(Boolean taskRemindersEnabled) {
            this.taskRemindersEnabled = taskRemindersEnabled;
            return this;
        }

        public Builder dailyDigestEnabled(Boolean dailyDigestEnabled) {
            this.dailyDigestEnabled = dailyDigestEnabled;
            return this;
        }

        public Builder weeklyReportEnabled(Boolean weeklyReportEnabled) {
            this.weeklyReportEnabled = weeklyReportEnabled;
            return this;
        }

        public Builder notificationFooter(String notificationFooter) {
            this.notificationFooter = notificationFooter;
            return this;
        }

        public Builder notificationSenderName(String notificationSenderName) {
            this.notificationSenderName = notificationSenderName;
            return this;
        }

        public Builder defaultNotificationEmail(String defaultNotificationEmail) {
            this.defaultNotificationEmail = defaultNotificationEmail;
            return this;
        }

        public Builder notificationFrequency(String notificationFrequency) {
            this.notificationFrequency = notificationFrequency;
            return this;
        }

        public Builder quietHoursEnabled(Boolean quietHoursEnabled) {
            this.quietHoursEnabled = quietHoursEnabled;
            return this;
        }

        public Builder quietHoursStart(String quietHoursStart) {
            this.quietHoursStart = quietHoursStart;
            return this;
        }

        public Builder quietHoursEnd(String quietHoursEnd) {
            this.quietHoursEnd = quietHoursEnd;
            return this;
        }

        public Builder createdAt(String createdAt) {
            this.createdAt = createdAt;
            return this;
        }

        public Builder updatedAt(String updatedAt) {
            this.updatedAt = updatedAt;
            return this;
        }

        public NotificationSettingsResponse build() {
            NotificationSettingsResponse response = new NotificationSettingsResponse();
            response.id = this.id;
            response.emailNotificationsEnabled = this.emailNotificationsEnabled;
            response.pushNotificationsEnabled = this.pushNotificationsEnabled;
            response.smsNotificationsEnabled = this.smsNotificationsEnabled;
            response.projectUpdatesEnabled = this.projectUpdatesEnabled;
            response.invoiceNotificationsEnabled = this.invoiceNotificationsEnabled;
            response.budgetAlertsEnabled = this.budgetAlertsEnabled;
            response.inventoryAlertsEnabled = this.inventoryAlertsEnabled;
            response.taskRemindersEnabled = this.taskRemindersEnabled;
            response.dailyDigestEnabled = this.dailyDigestEnabled;
            response.weeklyReportEnabled = this.weeklyReportEnabled;
            response.notificationFooter = this.notificationFooter;
            response.notificationSenderName = this.notificationSenderName;
            response.defaultNotificationEmail = this.defaultNotificationEmail;
            response.notificationFrequency = this.notificationFrequency;
            response.quietHoursEnabled = this.quietHoursEnabled;
            response.quietHoursStart = this.quietHoursStart;
            response.quietHoursEnd = this.quietHoursEnd;
            response.createdAt = this.createdAt;
            response.updatedAt = this.updatedAt;
            return response;
        }
    }
}
