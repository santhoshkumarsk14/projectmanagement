package com.construction.erp.notification.controller;

import com.construction.erp.notification.entity.NotificationPreference;
import com.construction.erp.notification.repository.NotificationPreferenceRepository;
import com.construction.erp.security.TenantContext;
import com.construction.erp.auth.entity.User;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.auth.enums.Capability;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/notification-preferences")
@RequiredArgsConstructor
public class NotificationPreferenceController {

    private final NotificationPreferenceRepository preferenceRepository;

    @GetMapping
    @RequireCapability(Capability.NOTIFICATION_VIEW)
    public ResponseEntity<NotificationPreference> getPreferences(@AuthenticationPrincipal User user) {
        UUID tenantId = TenantContext.getCurrentTenant();
        NotificationPreference output = preferenceRepository.findByUserIdAndTenantId(user.getId(), tenantId)
                .orElseGet(() -> {
                    // Create default preferences if not exists
                    NotificationPreference newPref = NotificationPreference.builder()
                            .user(user)
                            .tenantId(tenantId)
                            .build();
                    return preferenceRepository.save(newPref);
                });
        return ResponseEntity.ok(output);
    }

    @PutMapping
    @RequireCapability(Capability.NOTIFICATION_MANAGE)
    public ResponseEntity<NotificationPreference> updatePreferences(
            @AuthenticationPrincipal User user,
            @RequestBody NotificationPreference updatedPref) {
        UUID tenantId = TenantContext.getCurrentTenant();
        NotificationPreference existing = preferenceRepository.findByUserIdAndTenantId(user.getId(), tenantId)
                .orElseThrow(() -> new RuntimeException("Preferences not found"));

        existing.setEmailEnabled(updatedPref.isEmailEnabled());
        existing.setPushEnabled(updatedPref.isPushEnabled());
        existing.setSmsEnabled(updatedPref.isSmsEnabled());
        existing.setTaskAssignments(updatedPref.isTaskAssignments());
        existing.setProjectUpdates(updatedPref.isProjectUpdates());
        existing.setMentions(updatedPref.isMentions());
        existing.setDeadlineReminders(updatedPref.isDeadlineReminders());
        existing.setSecurityAlerts(updatedPref.isSecurityAlerts());

        return ResponseEntity.ok(preferenceRepository.save(existing));
    }
}
