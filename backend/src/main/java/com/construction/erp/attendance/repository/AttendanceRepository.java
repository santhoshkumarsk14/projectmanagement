package com.construction.erp.attendance.repository;

import com.construction.erp.attendance.entity.Attendance;
import com.construction.erp.attendance.enums.AttendanceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, UUID> {
    List<Attendance> findByTenantId(UUID tenantId);

    List<Attendance> findByTenantIdAndAttendanceDateBetween(UUID tenantId, LocalDate startDate, LocalDate endDate);

    List<Attendance> findByWorkerIdAndTenantIdAndAttendanceDateBetween(UUID workerId, UUID tenantId,
            LocalDate startDate, LocalDate endDate);

    List<Attendance> findByProjectIdAndTenantIdAndAttendanceDateBetween(UUID projectId, UUID tenantId,
            LocalDate startDate, LocalDate endDate);

    List<Attendance> findByProjectIdAndTenantIdAndApprovalStatus(UUID projectId, UUID tenantId,
            AttendanceStatus status);

    Optional<Attendance> findByWorkerIdAndTenantIdAndAttendanceDateAndProjectId(UUID workerId, UUID tenantId,
            LocalDate date, UUID projectId);

    boolean existsByWorkerIdAndTenantIdAndAttendanceDateAndIsDeletedFalse(UUID workerId, UUID tenantId, LocalDate date);
    
    Optional<Attendance> findByWorkerIdAndTenantIdAndAttendanceDateAndIsDeletedFalse(UUID workerId, UUID tenantId, LocalDate date);
}
