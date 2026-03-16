package com.construction.erp.notification.repository;

import com.construction.erp.notification.entity.Notification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

/**
 * Notification Repository
 */
@Repository
public interface NotificationRepository extends JpaRepository<Notification, UUID> {

    /**
     * Find notifications by user ID with pagination
     */
    Page<Notification> findByUserIdAndIsDeletedFalseOrderByCreatedAtDesc(String userId, Pageable pageable);

    /**
     * Find unread notifications by user ID
     */
    List<Notification> findByUserIdAndIsReadFalseAndIsDeletedFalseOrderByCreatedAtDesc(String userId);

    /**
     * Count unread notifications
     */
    long countByUserIdAndIsReadFalseAndIsDeletedFalse(String userId);

    /**
     * Find notifications by tenant ID
     */
    List<Notification> findByTenantIdAndIsDeletedFalseOrderByCreatedAtDesc(UUID tenantId);

    /**
     * Delete old read notifications (for cleanup)
     */
    void deleteByIsReadTrueAndCreatedAtBefore(java.time.LocalDateTime date);
}
