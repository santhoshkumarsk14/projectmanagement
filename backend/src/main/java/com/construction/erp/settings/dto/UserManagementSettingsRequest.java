package com.construction.erp.settings.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

/**
 * DTO for User Management Settings Request
 */
public class UserManagementSettingsRequest {

    @NotNull(message = "Maximum users limit is required")
    @Min(value = 1, message = "Maximum users limit must be at least 1")
    private Integer maxUsers;

    @NotNull(message = "Session timeout is required")
    @Min(value = 1, message = "Session timeout must be at least 1 minute")
    private Integer sessionTimeoutMinutes;

    private Boolean allowUserRegistration = true;

    private Boolean requireEmailVerification = true;

    private Boolean requirePasswordExpiry = true;

    @Min(value = 1, message = "Password expiry days must be at least 1")
    private Integer passwordExpiryDays;

    @Min(value = 1, message = "Minimum password length must be at least 1")
    private Integer minPasswordLength;

    private Boolean requireUppercase = true;

    private Boolean requireLowercase = true;

    private Boolean requireNumbers = true;

    private Boolean requireSpecialChars = true;

    private Boolean requireTwoFactor = false;

    private String defaultUserRole;

    @Min(value = 1, message = "Max login attempts must be at least 1")
    private Integer maxLoginAttempts;

    @Min(value = 1, message = "Lockout duration must be at least 1 minute")
    private Integer lockoutDurationMinutes;

    public UserManagementSettingsRequest() {
    }

    // Getters and Setters
    public Integer getMaxUsers() {
        return maxUsers;
    }

    public void setMaxUsers(Integer maxUsers) {
        this.maxUsers = maxUsers;
    }

    public Integer getSessionTimeoutMinutes() {
        return sessionTimeoutMinutes;
    }

    public void setSessionTimeoutMinutes(Integer sessionTimeoutMinutes) {
        this.sessionTimeoutMinutes = sessionTimeoutMinutes;
    }

    public Boolean getAllowUserRegistration() {
        return allowUserRegistration;
    }

    public void setAllowUserRegistration(Boolean allowUserRegistration) {
        this.allowUserRegistration = allowUserRegistration;
    }

    public Boolean getRequireEmailVerification() {
        return requireEmailVerification;
    }

    public void setRequireEmailVerification(Boolean requireEmailVerification) {
        this.requireEmailVerification = requireEmailVerification;
    }

    public Boolean getRequirePasswordExpiry() {
        return requirePasswordExpiry;
    }

    public void setRequirePasswordExpiry(Boolean requirePasswordExpiry) {
        this.requirePasswordExpiry = requirePasswordExpiry;
    }

    public Integer getPasswordExpiryDays() {
        return passwordExpiryDays;
    }

    public void setPasswordExpiryDays(Integer passwordExpiryDays) {
        this.passwordExpiryDays = passwordExpiryDays;
    }

    public Integer getMinPasswordLength() {
        return minPasswordLength;
    }

    public void setMinPasswordLength(Integer minPasswordLength) {
        this.minPasswordLength = minPasswordLength;
    }

    public Boolean getRequireUppercase() {
        return requireUppercase;
    }

    public void setRequireUppercase(Boolean requireUppercase) {
        this.requireUppercase = requireUppercase;
    }

    public Boolean getRequireLowercase() {
        return requireLowercase;
    }

    public void setRequireLowercase(Boolean requireLowercase) {
        this.requireLowercase = requireLowercase;
    }

    public Boolean getRequireNumbers() {
        return requireNumbers;
    }

    public void setRequireNumbers(Boolean requireNumbers) {
        this.requireNumbers = requireNumbers;
    }

    public Boolean getRequireSpecialChars() {
        return requireSpecialChars;
    }

    public void setRequireSpecialChars(Boolean requireSpecialChars) {
        this.requireSpecialChars = requireSpecialChars;
    }

    public Boolean getRequireTwoFactor() {
        return requireTwoFactor;
    }

    public void setRequireTwoFactor(Boolean requireTwoFactor) {
        this.requireTwoFactor = requireTwoFactor;
    }

    public String getDefaultUserRole() {
        return defaultUserRole;
    }

    public void setDefaultUserRole(String defaultUserRole) {
        this.defaultUserRole = defaultUserRole;
    }

    public Integer getMaxLoginAttempts() {
        return maxLoginAttempts;
    }

    public void setMaxLoginAttempts(Integer maxLoginAttempts) {
        this.maxLoginAttempts = maxLoginAttempts;
    }

    public Integer getLockoutDurationMinutes() {
        return lockoutDurationMinutes;
    }

    public void setLockoutDurationMinutes(Integer lockoutDurationMinutes) {
        this.lockoutDurationMinutes = lockoutDurationMinutes;
    }
}
