package com.construction.erp.employee.repository;

import com.construction.erp.employee.entity.Employee;
import com.construction.erp.employee.entity.EmployeeStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Employee Repository
 */
@Repository
public interface EmployeeRepository extends JpaRepository<Employee, UUID> {

        Optional<Employee> findByIdAndTenantId(UUID id, UUID tenantId);

        Optional<Employee> findByIdAndTenantIdAndIsDeletedFalse(UUID id, UUID tenantId);

        /**
         * Find all employees by tenant ID (including soft-deleted)
         */
        List<Employee> findByTenantId(UUID tenantId);

        /**
         * Find all employees by tenant ID
         */
        List<Employee> findByTenantIdAndIsDeletedFalse(UUID tenantId);

        /**
         * Find employees by tenant ID with pagination
         */
        Page<Employee> findByTenantIdAndIsDeletedFalse(UUID tenantId, Pageable pageable);

        /**
         * Find employee by email
         */
        Optional<Employee> findByEmailAndTenantIdAndIsDeletedFalse(String email, UUID tenantId);

        /**
         * Find employees by status
         */
        List<Employee> findByTenantIdAndStatusAndIsDeletedFalse(UUID tenantId, EmployeeStatus status);

        /**
         * Find employees by department
         */
        List<Employee> findByTenantIdAndDepartmentAndIsDeletedFalse(UUID tenantId, String department);

        /**
         * Find employees by position
         */
        List<Employee> findByTenantIdAndPositionAndIsDeletedFalse(UUID tenantId, String position);

        /**
         * Search employees by name, email, or department
         */
        @Query("SELECT e FROM Employee e WHERE e.tenantId = :tenantId AND e.isDeleted = false AND " +
                        "(LOWER(e.firstName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
                        "LOWER(e.lastName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
                        "LOWER(e.email) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
                        "LOWER(e.department) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
                        "LOWER(e.position) LIKE LOWER(CONCAT('%', :search, '%')))")
        Page<Employee> searchEmployees(@Param("tenantId") UUID tenantId,
                        @Param("search") String search,
                        Pageable pageable);

        /**
         * Count employees by status
         */
        long countByTenantIdAndStatusAndIsDeletedFalse(UUID tenantId, EmployeeStatus status);

        /**
         * Count total employees
         */
        long countByTenantIdAndIsDeletedFalse(UUID tenantId);

        /**
         * Check if email exists
         */
        boolean existsByEmailAndTenantIdAndIsDeletedFalse(String email, UUID tenantId);

        /**
         * Find employee by linked user ID (for self-service payslip lookup)
         */
        Optional<Employee> findByUser_IdAndIsDeletedFalse(UUID userId);
}
