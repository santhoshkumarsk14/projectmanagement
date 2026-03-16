package com.construction.erp.employee.repository;

import com.construction.erp.employee.entity.EmployeeProject;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface EmployeeProjectRepository extends JpaRepository<EmployeeProject, UUID> {

    // Find all assignments for an employee
    Page<EmployeeProject> findByEmployeeIdAndTenantId(UUID employeeId, UUID tenantId, Pageable pageable);

    // Find all assignments for a project
    Page<EmployeeProject> findByProjectIdAndTenantId(UUID projectId, UUID tenantId, Pageable pageable);

    // Find active assignments for an employee
    @Query("SELECT ep FROM EmployeeProject ep WHERE ep.employee.id = :employeeId " +
            "AND ep.tenantId = :tenantId AND ep.status = 'ACTIVE'")
    List<EmployeeProject> findActiveAssignmentsByEmployee(@Param("employeeId") UUID employeeId,
            @Param("tenantId") UUID tenantId);

    // Find active assignments for a project
    @Query("SELECT ep FROM EmployeeProject ep WHERE ep.project.id = :projectId " +
            "AND ep.tenantId = :tenantId AND ep.status = 'ACTIVE'")
    List<EmployeeProject> findActiveAssignmentsByProject(@Param("projectId") UUID projectId,
            @Param("tenantId") UUID tenantId);

    // Count active assignments for an employee
    @Query("SELECT COUNT(ep) FROM EmployeeProject ep WHERE ep.employee.id = :employeeId " +
            "AND ep.tenantId = :tenantId AND ep.status = 'ACTIVE'")
    long countActiveAssignmentsByEmployee(@Param("employeeId") UUID employeeId,
            @Param("tenantId") UUID tenantId);

    // Get total allocation percentage for an employee
    @Query("SELECT COALESCE(SUM(ep.allocationPercentage), 0) FROM EmployeeProject ep " +
            "WHERE ep.employee.id = :employeeId AND ep.tenantId = :tenantId AND ep.status = 'ACTIVE'")
    Double getTotalAllocationByEmployee(@Param("employeeId") UUID employeeId,
            @Param("tenantId") UUID tenantId);

    // Find all by tenant
    Page<EmployeeProject> findByTenantId(UUID tenantId, Pageable pageable);
}
