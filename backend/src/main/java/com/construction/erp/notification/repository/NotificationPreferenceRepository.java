package com.construction.erp.notification.repository;

import com.construction.erp.notification.entity.NotificationPreference;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface NotificationPreferenceRepository extends JpaRepository<NotificationPreference, UUID> {
    Optional<NotificationPreference> findByUserId(UUID userId);

    Optional<NotificationPreference> findByUserIdAndTenantId(UUID userId, UUID tenantId);
}
