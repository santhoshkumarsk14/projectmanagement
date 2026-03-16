package com.construction.erp.payroll.repository;

import com.construction.erp.payroll.entity.Payroll;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Repository
public interface PayrollRepository extends JpaRepository<Payroll, UUID> {

    List<Payroll> findByTenantIdAndIsDeletedFalse(UUID tenantId);

    List<Payroll> findByEmployeeIdAndIsDeletedFalse(UUID employeeId);

    List<Payroll> findByPeriodAndIsDeletedFalse(LocalDate period);

    List<Payroll> findByEmployeeIdAndPeriodAndIsDeletedFalse(UUID employeeId, LocalDate period);
}
