package com.construction.erp.employee.repository;

import com.construction.erp.employee.entity.LeaveType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface LeaveTypeRepository extends JpaRepository<LeaveType, UUID> {
    List<LeaveType> findByTenantIdAndIsDeletedFalse(UUID tenantId);

    Optional<LeaveType> findByNameAndTenantIdAndIsDeletedFalse(String name, UUID tenantId);
}
