package com.construction.erp.employee.repository;

import com.construction.erp.employee.entity.OvertimeRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface OvertimeRequestRepository extends JpaRepository<OvertimeRequest, UUID> {
    List<OvertimeRequest> findByEmployeeIdAndIsDeletedFalse(UUID employeeId);

    List<OvertimeRequest> findByProjectIdAndIsDeletedFalse(UUID projectId);

    List<OvertimeRequest> findByTenantIdAndIsDeletedFalse(UUID tenantId);
}
