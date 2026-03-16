package com.construction.erp.organization.repository;

import com.construction.erp.organization.entity.Organization;
import com.construction.erp.organization.enums.TenantStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Repository for Organization Entity
 */
@Repository
public interface OrganizationRepository extends JpaRepository<Organization, UUID> {

    Optional<Organization> findByIdAndIsActiveTrueAndIsDeletedFalse(UUID id);

    boolean existsByName(String name);

    List<Organization> findByStatus(TenantStatus status);

    long countByStatus(TenantStatus status);

    List<Organization> findByStatusAndTrialEndsAtBefore(TenantStatus status, LocalDateTime date);

    List<Organization> findBySubscriptionEndDateBetween(LocalDateTime start, LocalDateTime end);

    @Query("SELECT o FROM Organization o WHERE o.status = 'TRIAL' AND o.trialEndsAt IS NOT NULL AND o.trialEndsAt <= :deadline")
    List<Organization> findTrialsExpiringBefore(LocalDateTime deadline);
}
