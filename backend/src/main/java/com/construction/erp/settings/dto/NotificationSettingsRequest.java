package com.construction.erp.settings.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * DTO for Notification Settings Request
 */
public class NotificationSettingsRequest {

    private Boolean emailNotificationsEnabled = true;

    private Boolean pushNotificationsEnabled = true;

    private Boolean smsNotificationsEnabled = false;

    private Boolean projectUpdatesEnabled = true;

    private Boolean invoiceNotificationsEnabled = true;

    private Boolean budgetAlertsEnabled = true;

    private Boolean inventoryAlertsEnabled = true;

    private Boolean taskRemindersEnabled = true;

    private Boolean dailyDigestEnabled = false;

    private Boolean weeklyReportEnabled = true;

    @Size(max = 500, message = "Notification footer must not exceed 500 characters")
    private String notificationFooter;

    @Size(max = 100, message = "Notification sender name must not exceed 100 characters")
    private String notificationSenderName;

    private String defaultNotificationEmail;

    @NotNull(message = "Notification frequency is required")
    @Size(max = 50, message = "Notification frequency must not exceed 50 characters")
    private String notificationFrequency;

    private Boolean quietHoursEnabled = false;

    private String quietHoursStart;

    private String quietHoursEnd;

    public NotificationSettingsRequest() {
    }

    // Getters and Setters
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
}
