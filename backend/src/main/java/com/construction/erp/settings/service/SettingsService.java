package com.construction.erp.settings.service;

import com.construction.erp.common.exception.OperationFailedException;
import com.construction.erp.settings.dto.*;
import com.construction.erp.settings.entity.Settings;
import com.construction.erp.settings.repository.SettingsRepository;
import com.construction.erp.security.TenantContext;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class SettingsService {

    private final SettingsRepository settingsRepository;
    private final ObjectMapper objectMapper;

    // Organization Settings
    public OrganizationSettingsResponse getOrganizationSettings() {
        Map<String, String> settings = getSettingsByCategory("organization");
        return mapToOrganizationSettings(settings);
    }

    public OrganizationSettingsResponse updateOrganizationSettings(OrganizationSettingsRequest request) {
        saveSettingsFromRequest(request, "organization");
        log.info("Updated organization settings");
        return getOrganizationSettings();
    }

    // Tax Settings
    public TaxSettingsResponse getTaxSettings() {
        Map<String, String> settings = getSettingsByCategory("tax");
        return mapToTaxSettings(settings);
    }

    public TaxSettingsResponse updateTaxSettings(TaxSettingsRequest request) {
        saveSettingsFromRequest(request, "tax");
        log.info("Updated tax settings");
        return getTaxSettings();
    }

    // User Management Settings
    public Map<String, Object> getUserManagementSettings() {
        Map<String, String> settings = getSettingsByCategory("user_management");
        return new HashMap<>(settings);
    }

    public Map<String, Object> updateUserManagementSettings(UserManagementSettingsRequest request) {
        saveSettingsFromRequest(request, "user_management");
        log.info("Updated user management settings");
        return getUserManagementSettings();
    }

    // Notification Settings
    public NotificationSettingsResponse getNotificationSettings() {
        Map<String, String> settings = getSettingsByCategory("notification");
        return mapToNotificationSettings(settings);
    }

    public NotificationSettingsResponse updateNotificationSettings(NotificationSettingsRequest request) {
        saveSettingsFromRequest(request, "notification");
        log.info("Updated notification settings");
        return getNotificationSettings();
    }

    // Generic Settings Operations
    public SettingsResponse<Map<String, String>> getSettingsByKeyPrefix(String prefix) {
        UUID tenantId = TenantContext.getCurrentTenant();
        List<Settings> settings = settingsRepository.findByCategoryAndTenantId(prefix, tenantId);
        Map<String, String> result = new HashMap<>();
        for (Settings setting : settings) {
            result.put(setting.getSettingKey(), setting.getSettingValue());
        }
        return SettingsResponse.success(result);
    }

    public SettingsResponse<String> updateSetting(String key, String value, String category) {
        UUID tenantId = TenantContext.getCurrentTenant();
        Optional<Settings> existingSetting = settingsRepository.findBySettingKeyAndTenantId(key, tenantId);

        if (existingSetting.isPresent()) {
            Settings setting = existingSetting.get();
            setting.setSettingValue(value);
            setting.setCategory(category);
            settingsRepository.save(setting);
        } else {
            Settings setting = Settings.builder()
                    .settingKey(key)
                    .settingValue(value)
                    .category(category)
                    .build();
            setting.setTenantId(tenantId);
            settingsRepository.save(setting);
        }

        log.info("Updated setting: {} = {} for tenant: {}", key, value, tenantId);
        return SettingsResponse.success(value, "Setting updated successfully");
    }

    public SettingsResponse<String> getSetting(String key) {
        UUID tenantId = TenantContext.getCurrentTenant();
        return settingsRepository.findBySettingKeyAndTenantId(key, tenantId)
                .map(setting -> SettingsResponse.success(setting.getSettingValue()))
                .orElse(SettingsResponse.error("Setting not found: " + key));
    }

    // Helper Methods
    private Map<String, String> getSettingsByCategory(String category) {
        UUID tenantId = TenantContext.getCurrentTenant();
        List<Settings> settings = settingsRepository.findByCategoryAndTenantId(category, tenantId);
        Map<String, String> result = new HashMap<>();
        for (Settings setting : settings) {
            result.put(setting.getSettingKey(), setting.getSettingValue());
        }
        return result;
    }

    private void saveSettingsFromRequest(Object request, String category) {
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> requestMap = objectMapper.convertValue(request, Map.class);
            for (Map.Entry<String, Object> entry : requestMap.entrySet()) {
                String key = entry.getKey();
                Object value = entry.getValue();
                String valueStr = value != null ? value.toString() : null;

                if (valueStr != null) {
                    updateSetting(category + "." + key, valueStr, category);
                }
            }
        } catch (Exception e) {
            log.error("Error saving settings for category: {}", category, e);
            throw new OperationFailedException("saveSettings", "Failed to save settings for category: " + category, e);
        }
    }

    private OrganizationSettingsResponse mapToOrganizationSettings(Map<String, String> settings) {
        return OrganizationSettingsResponse.builder()
                .id(UUID.randomUUID().toString())
                .organizationName(settings.get("organization.organizationName"))
                .registrationNumber(settings.get("organization.registrationNumber"))
                .address(settings.get("organization.address"))
                .city(settings.get("organization.city"))
                .state(settings.get("organization.state"))
                .postalCode(settings.get("organization.postalCode"))
                .country(settings.get("organization.country"))
                .phone(settings.get("organization.phone"))
                .email(settings.get("organization.email"))
                .website(settings.get("organization.website"))
                .taxId(settings.get("organization.taxId"))
                .logoUrl(settings.get("organization.logoUrl"))
                .timezone(settings.get("organization.timezone"))
                .currency(settings.get("organization.currency"))
                .dateFormat(settings.get("organization.dateFormat"))
                .build();
    }

    private TaxSettingsResponse mapToTaxSettings(Map<String, String> settings) {
        return TaxSettingsResponse.builder()
                .id(UUID.randomUUID().toString())
                .taxName(settings.get("tax.taxName"))
                .taxCode(settings.get("tax.taxCode"))
                .taxRate(parseDouble(settings.get("tax.taxRate")))
                .description(settings.get("tax.description"))
                .isActive(parseBoolean(settings.get("tax.isActive")))
                .isDefault(parseBoolean(settings.get("tax.isDefault")))
                .taxType(settings.get("tax.taxType"))
                .effectiveDate(settings.get("tax.effectiveDate"))
                .expirationDate(settings.get("tax.expirationDate"))
                .compoundTax(parseBoolean(settings.get("tax.compoundTax")))
                .build();
    }

    private NotificationSettingsResponse mapToNotificationSettings(Map<String, String> settings) {
        return NotificationSettingsResponse.builder()
                .id(UUID.randomUUID().toString())
                .emailNotificationsEnabled(parseBoolean(settings.get("notification.emailNotificationsEnabled")))
                .pushNotificationsEnabled(parseBoolean(settings.get("notification.pushNotificationsEnabled")))
                .smsNotificationsEnabled(parseBoolean(settings.get("notification.smsNotificationsEnabled")))
                .projectUpdatesEnabled(parseBoolean(settings.get("notification.projectUpdatesEnabled")))
                .invoiceNotificationsEnabled(parseBoolean(settings.get("notification.invoiceNotificationsEnabled")))
                .budgetAlertsEnabled(parseBoolean(settings.get("notification.budgetAlertsEnabled")))
                .inventoryAlertsEnabled(parseBoolean(settings.get("notification.inventoryAlertsEnabled")))
                .taskRemindersEnabled(parseBoolean(settings.get("notification.taskRemindersEnabled")))
                .dailyDigestEnabled(parseBoolean(settings.get("notification.dailyDigestEnabled")))
                .weeklyReportEnabled(parseBoolean(settings.get("notification.weeklyReportEnabled")))
                .notificationFooter(settings.get("notification.notificationFooter"))
                .notificationSenderName(settings.get("notification.notificationSenderName"))
                .defaultNotificationEmail(settings.get("notification.defaultNotificationEmail"))
                .notificationFrequency(settings.get("notification.notificationFrequency"))
                .quietHoursEnabled(parseBoolean(settings.get("notification.quietHoursEnabled")))
                .quietHoursStart(settings.get("notification.quietHoursStart"))
                .quietHoursEnd(settings.get("notification.quietHoursEnd"))
                .build();
    }

    private Double parseDouble(String value) {
        if (value == null || value.isEmpty()) {
            return null;
        }
        try {
            return Double.parseDouble(value);
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private Boolean parseBoolean(String value) {
        if (value == null || value.isEmpty()) {
            return null;
        }
        return Boolean.parseBoolean(value);
    }
}
