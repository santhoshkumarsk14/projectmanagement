package com.construction.erp.project.repository;

import com.construction.erp.project.entity.Project;
import com.construction.erp.project.enums.ProjectStatus;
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
 * Repository for Project Entity
 */
@Repository
public interface ProjectRepository extends JpaRepository<Project, UUID> {

        Optional<Project> findByIdAndTenantId(UUID id, UUID tenantId);

        List<Project> findByTenantId(UUID tenantId);

        List<Project> findByTenantIdAndIsDeletedFalse(UUID tenantId);

        List<Project> findByTenantIdAndStatusAndIsDeletedFalse(UUID tenantId, ProjectStatus status);

        Optional<Project> findByIdAndTenantIdAndIsDeletedFalse(UUID id, UUID tenantId);

        boolean existsByProjectCodeAndTenantId(String projectCode, UUID tenantId);

        @Query("SELECT COUNT(p) FROM Project p WHERE p.tenantId = :tenantId AND p.status = :status AND p.isDeleted = false")
        long countByTenantIdAndStatus(UUID tenantId, ProjectStatus status);

        @Query("SELECT DISTINCT p FROM Project p LEFT JOIN p.assignedEmployees emp " +
                        "WHERE p.tenantId = :tenantId AND p.isDeleted = false " +
                        "AND (:employeeId IS NULL OR p.supervisorId = :employeeId OR emp.id = :employeeId) " +
                        "AND (:clientId IS NULL OR p.contract.client.id = :clientId)")
        List<Project> findByTenantIdWithVisibility(
                        @Param("tenantId") UUID tenantId,
                        @Param("employeeId") UUID employeeId,
                        @Param("clientId") UUID clientId);

        @Query("SELECT DISTINCT p FROM Project p LEFT JOIN p.assignedEmployees emp " +
                        "WHERE p.tenantId = :tenantId AND p.status = :status AND p.isDeleted = false " +
                        "AND (:employeeId IS NULL OR p.supervisorId = :employeeId OR emp.id = :employeeId) " +
                        "AND (:clientId IS NULL OR p.contract.client.id = :clientId)")
        List<Project> findByTenantIdAndStatusWithVisibility(
                        @Param("tenantId") UUID tenantId,
                        @Param("status") ProjectStatus status,
                        @Param("employeeId") UUID employeeId,
                        @Param("clientId") UUID clientId);

        /**
         * Find projects with pagination and filtering
         */
        @Query(value = "SELECT DISTINCT p FROM Project p LEFT JOIN p.assignedEmployees emp WHERE p.tenantId = :tenantId AND p.isDeleted = false "
                        +
                        "AND (:status IS NULL OR p.status = :status) " +
                        "AND (:search IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%')) " +
                        "OR LOWER(p.projectCode) LIKE LOWER(CONCAT('%', :search, '%'))) " +
                        "AND (:employeeId IS NULL OR p.supervisorId = :employeeId OR emp.id = :employeeId) " +
                        "AND (:clientId IS NULL OR p.contract.client.id = :clientId)", countQuery = "SELECT COUNT(DISTINCT p) FROM Project p LEFT JOIN p.assignedEmployees emp WHERE p.tenantId = :tenantId AND p.isDeleted = false "
                                        +
                                        "AND (:status IS NULL OR p.status = :status) " +
                                        "AND (:search IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%')) " +
                                        "OR LOWER(p.projectCode) LIKE LOWER(CONCAT('%', :search, '%'))) " +
                                        "AND (:employeeId IS NULL OR p.supervisorId = :employeeId OR emp.id = :employeeId) "
                                        +
                                        "AND (:clientId IS NULL OR p.contract.client.id = :clientId)")
        Page<Project> findWithFilters(
                        @Param("tenantId") UUID tenantId,
                        @Param("status") ProjectStatus status,
                        @Param("search") String search,
                        @Param("employeeId") UUID employeeId,
                        @Param("clientId") UUID clientId,
                        Pageable pageable);

        Optional<Project> findBySupervisorIdAndTenantIdAndIsDeletedFalse(UUID supervisorId, UUID tenantId);
}
