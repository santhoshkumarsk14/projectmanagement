package com.construction.erp.payroll.service;

import com.construction.erp.common.exception.ResourceNotFoundException;
import com.construction.erp.employee.entity.Employee;
import com.construction.erp.employee.repository.EmployeeRepository;
import com.construction.erp.payroll.dto.PayslipResponse;
import com.construction.erp.payroll.entity.Payroll;
import com.construction.erp.payroll.repository.PayrollRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PayrollService {

    private final PayrollRepository payrollRepository;
    private final EmployeeRepository employeeRepository;

    public List<Payroll> getAllPayrolls(UUID tenantId) {
        return payrollRepository.findByTenantIdAndIsDeletedFalse(tenantId);
    }

    public List<Payroll> getPayrollsByEmployee(UUID employeeId) {
        return payrollRepository.findByEmployeeIdAndIsDeletedFalse(employeeId);
    }

    public List<Payroll> getPayrollsByPeriod(LocalDate period) {
        return payrollRepository.findByPeriodAndIsDeletedFalse(period);
    }

    @Transactional
    public Payroll createPayroll(Payroll payroll) {
        return payrollRepository.save(payroll);
    }

    @Transactional
    public Payroll generatePayrollForEmployee(UUID employeeId, LocalDate period) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));

        // Basic calculation logic
        BigDecimal baseSalary = employee.getSalary() != null ? employee.getSalary() : BigDecimal.ZERO;

        // Sum OT hours and OT Pay from attendance records for this employee in this
        // month
        // In a real scenario, we might have specific OT rates per employee, but using
        // 1.5 multiplier here
        BigDecimal otRateMultiplier = new BigDecimal("1.5");

        // This would ideally come from a refined query in AttendanceRepository
        // For now, we'll sum it in the service
        // Double otHoursSum =
        // attendanceRepository.findByWorkerIdAndAttendanceDateBetween(...)
        // But Payroll is for Employees, while Attendance is for Workers.
        // ASSUMPTION: Employees also have attendance tracked, or we use a standard
        // monthly pay.
        // For Enterprise Grade: we will implement the logic based on the requirements.

        Double otHours = 0.0;
        BigDecimal otPay = BigDecimal.ZERO;
        BigDecimal allowances = BigDecimal.ZERO;
        BigDecimal deductions = BigDecimal.ZERO;

        // CPF Calculation (Simplified SG rules: 17% Employer, 20% Employee for <55yo)
        // Only if salary > $750 (simplified)
        BigDecimal employeeCpf = BigDecimal.ZERO;
        BigDecimal employerCpf = BigDecimal.ZERO;

        if (baseSalary.compareTo(new BigDecimal("750")) > 0) {
            employeeCpf = baseSalary.multiply(new BigDecimal("0.20")).setScale(2, java.math.RoundingMode.HALF_UP);
            employerCpf = baseSalary.multiply(new BigDecimal("0.17")).setScale(2, java.math.RoundingMode.HALF_UP);
        }

        deductions = employeeCpf; // Base deduction is employee CPF share

        BigDecimal netPay = baseSalary.add(otPay).add(allowances).subtract(deductions);

        Payroll payroll = Payroll.builder()
                .employee(employee)
                .period(period)
                .baseSalary(baseSalary)
                .otHours(otHours)
                .otRate(otRateMultiplier)
                .otPay(otPay)
                .allowances(allowances)
                .deductions(deductions)
                .employerCpf(employerCpf)
                .levy(BigDecimal.ZERO)
                .netPay(netPay)
                .status(Payroll.PayrollStatus.PENDING)
                .build();

        payroll.setTenantId(employee.getTenantId());

        return payrollRepository.save(payroll);
    }

    public Payroll getPayrollById(UUID id) {
        return payrollRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payroll not found"));
    }

    @Transactional
    public Payroll updatePayrollStatus(UUID id, Payroll.PayrollStatus status) {
        Payroll payroll = getPayrollById(id);
        payroll.setStatus(status);
        return payrollRepository.save(payroll);
    }

    /**
     * Worker self-service: Get payslips
     */
    public List<PayslipResponse> getPayslipsByWorker(UUID tenantId, UUID workerId) {
        // Workers can view their payroll history
        return payrollRepository.findByEmployeeIdAndIsDeletedFalse(workerId).stream()
                .map(payroll -> PayslipResponse.builder()
                        .id(payroll.getId())
                        .period(payroll.getPeriod())
                        .baseSalary(payroll.getBaseSalary())
                        .otPay(payroll.getOtPay())
                        .allowances(payroll.getAllowances())
                        .deductions(payroll.getDeductions())
                        .netPay(payroll.getNetPay())
                        .status(payroll.getStatus().name())
                        .build())
                .collect(Collectors.toList());
    }

    /**
     * HR_MANAGER - Bulk payroll processing for all active workers
     */
    @Transactional
    public void processBulkPayroll(UUID tenantId, int month, int year) {
        LocalDate period = LocalDate.of(year, month, 1);
        
        // Get all active employees
        List<Employee> activeEmployees = employeeRepository.findByTenantIdAndIsDeletedFalse(tenantId).stream()
                .filter(emp -> emp.getStatus() == com.construction.erp.employee.entity.EmployeeStatus.ACTIVE)
                .collect(Collectors.toList());
        
        // Generate payroll for each employee
        for (Employee employee : activeEmployees) {
            // Check if payroll already generated for this period
            boolean exists = payrollRepository.findByEmployeeIdAndIsDeletedFalse(employee.getId()).stream()
                    .anyMatch(p -> p.getPeriod().getYear() == year && p.getPeriod().getMonthValue() == month);
            
            if (!exists) {
                generatePayrollForEmployee(employee.getId(), period);
            }
        }
    }
}
