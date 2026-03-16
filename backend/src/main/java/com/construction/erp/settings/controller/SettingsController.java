package com.construction.erp.settings.controller;

import com.construction.erp.settings.dto.*;
import com.construction.erp.settings.service.SettingsService;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.auth.enums.Capability;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/settings")
@RequiredArgsConstructor
@Slf4j
public class SettingsController {

    private final SettingsService settingsService;

    // Organization Settings
    @GetMapping("/organization")
    @RequireCapability(Capability.SETTINGS_VIEW)
    public ResponseEntity<SettingsResponse<OrganizationSettingsResponse>> getOrganizationSettings() {
        log.info("GET /api/settings/organization - Fetching organization settings");
        OrganizationSettingsResponse settings = settingsService.getOrganizationSettings();
        return ResponseEntity.ok(SettingsResponse.success(settings));
    }

    @PutMapping("/organization")
    @RequireCapability(Capability.SETTINGS_MANAGE)
    public ResponseEntity<SettingsResponse<OrganizationSettingsResponse>> updateOrganizationSettings(
            @Valid @RequestBody OrganizationSettingsRequest request) {
        log.info("PUT /api/settings/organization - Updating organization settings");
        OrganizationSettingsResponse settings = settingsService.updateOrganizationSettings(request);
        return ResponseEntity.ok(SettingsResponse.success(settings, "Organization settings updated successfully"));
    }

    // Tax Settings
    @GetMapping("/tax")
    @RequireCapability(Capability.SETTINGS_VIEW)
    public ResponseEntity<SettingsResponse<TaxSettingsResponse>> getTaxSettings() {
        log.info("GET /api/settings/tax - Fetching tax settings");
        TaxSettingsResponse settings = settingsService.getTaxSettings();
        return ResponseEntity.ok(SettingsResponse.success(settings));
    }

    @PutMapping("/tax")
    @RequireCapability(Capability.SETTINGS_MANAGE)
    public ResponseEntity<SettingsResponse<TaxSettingsResponse>> updateTaxSettings(
            @Valid @RequestBody TaxSettingsRequest request) {
        log.info("PUT /api/settings/tax - Updating tax settings");
        TaxSettingsResponse settings = settingsService.updateTaxSettings(request);
        return ResponseEntity.ok(SettingsResponse.success(settings, "Tax settings updated successfully"));
    }

    // User Management Settings
    @GetMapping("/users")
    @RequireCapability(Capability.SETTINGS_VIEW)
    public ResponseEntity<SettingsResponse<Map<String, Object>>> getUserManagementSettings() {
        log.info("GET /api/settings/users - Fetching user management settings");
        Map<String, Object> settings = settingsService.getUserManagementSettings();
        return ResponseEntity.ok(SettingsResponse.success(settings));
    }

    @PutMapping("/users")
    @RequireCapability(Capability.SETTINGS_MANAGE)
    public ResponseEntity<SettingsResponse<Map<String, Object>>> updateUserManagementSettings(
            @Valid @RequestBody UserManagementSettingsRequest request) {
        log.info("PUT /api/settings/users - Updating user management settings");
        Map<String, Object> settings = settingsService.updateUserManagementSettings(request);
        return ResponseEntity.ok(SettingsResponse.success(settings, "User management settings updated successfully"));
    }

    // Notification Settings
    @GetMapping("/notifications")
    @RequireCapability(Capability.SETTINGS_VIEW)
    public ResponseEntity<SettingsResponse<NotificationSettingsResponse>> getNotificationSettings() {
        log.info("GET /api/settings/notifications - Fetching notification settings");
        NotificationSettingsResponse settings = settingsService.getNotificationSettings();
        return ResponseEntity.ok(SettingsResponse.success(settings));
    }

    @PutMapping("/notifications")
    @RequireCapability(Capability.SETTINGS_MANAGE)
    public ResponseEntity<SettingsResponse<NotificationSettingsResponse>> updateNotificationSettings(
            @Valid @RequestBody NotificationSettingsRequest request) {
        log.info("PUT /api/settings/notifications - Updating notification settings");
        NotificationSettingsResponse settings = settingsService.updateNotificationSettings(request);
        return ResponseEntity.ok(SettingsResponse.success(settings, "Notification settings updated successfully"));
    }

    // Generic Settings Operations
    @GetMapping
    @RequireCapability(Capability.SETTINGS_VIEW)
    public ResponseEntity<SettingsResponse<Map<String, String>>> getSettingsByPrefix(@RequestParam String prefix) {
        log.info("GET /api/settings?prefix={} - Fetching settings by prefix", prefix);
        return ResponseEntity.ok(settingsService.getSettingsByKeyPrefix(prefix));
    }

    @GetMapping("/{key}")
    @RequireCapability(Capability.SETTINGS_VIEW)
    public ResponseEntity<SettingsResponse<String>> getSetting(@PathVariable String key) {
        log.info("GET /api/settings/{} - Fetching setting by key", key);
        return ResponseEntity.ok(settingsService.getSetting(key));
    }

    @PutMapping("/{key}")
    @RequireCapability(Capability.SETTINGS_MANAGE)
    public ResponseEntity<SettingsResponse<String>> updateSetting(
            @PathVariable String key,
            @RequestParam String value,
            @RequestParam(required = false) String category) {
        log.info("PUT /api/settings/{} - Updating setting with value and category: {}", key, category);
        String effectiveCategory = category != null ? category : "general";
        return ResponseEntity.ok(settingsService.updateSetting(key, value, effectiveCategory));
    }
}
