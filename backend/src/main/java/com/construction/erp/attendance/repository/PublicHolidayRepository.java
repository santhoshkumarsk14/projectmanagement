package com.construction.erp.attendance.repository;

import com.construction.erp.attendance.entity.PublicHoliday;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface PublicHolidayRepository extends JpaRepository<PublicHoliday, UUID> {
    List<PublicHoliday> findByTenantId(UUID tenantId);

    Optional<PublicHoliday> findByHolidayDateAndTenantId(LocalDate date, UUID tenantId);

    List<PublicHoliday> findByHolidayDateBetweenAndTenantId(LocalDate start, LocalDate end, UUID tenantId);
}
