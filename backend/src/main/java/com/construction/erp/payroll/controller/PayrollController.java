package com.construction.erp.payroll.controller;

import com.construction.erp.auth.enums.Capability;
import com.construction.erp.auth.repository.UserRepository;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.employee.repository.EmployeeRepository;
import com.construction.erp.payroll.entity.Payroll;
import com.construction.erp.payroll.service.PayrollService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.time.LocalDate;
import java.util.Collections;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/payroll")
@RequiredArgsConstructor
public class PayrollController {

    private final PayrollService payrollService;
    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;

    @GetMapping
    @RequireCapability(Capability.PAYROLL_VIEW)
    public ResponseEntity<List<Payroll>> getAllPayrolls() {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(payrollService.getAllPayrolls(tenantId));
    }

    @GetMapping("/employee/{employeeId}")
    @RequireCapability(Capability.PAYROLL_VIEW)
    public ResponseEntity<List<Payroll>> getPayrollsByEmployee(@PathVariable UUID employeeId) {
        return ResponseEntity.ok(payrollService.getPayrollsByEmployee(employeeId));
    }

    @GetMapping("/period")
    @RequireCapability(Capability.PAYROLL_VIEW)
    public ResponseEntity<List<Payroll>> getPayrollsByPeriod(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate period) {
        return ResponseEntity.ok(payrollService.getPayrollsByPeriod(period));
    }

    @PostMapping("/generate/{employeeId}")
    @RequireCapability(Capability.PAYROLL_PROCESS)
    public ResponseEntity<Payroll> generatePayroll(
            @PathVariable UUID employeeId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate period) {
        return ResponseEntity.ok(payrollService.generatePayrollForEmployee(employeeId, period));
    }

    @PutMapping("/{id}/status")
    @RequireCapability(Capability.PAYROLL_PROCESS)
    public ResponseEntity<Payroll> updateStatus(
            @PathVariable UUID id,
            @RequestParam Payroll.PayrollStatus status) {
        return ResponseEntity.ok(payrollService.updatePayrollStatus(id, status));
    }

    /**
     * Self-service endpoint: any authenticated user can view their own payslips.
     */
    @GetMapping("/my-payslips")
    @RequireCapability(Capability.PAYROLL_VIEW_SELF)
    public ResponseEntity<List<Payroll>> getMyPayslips(Principal principal) {
        UUID userId = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new RuntimeException("User not found"))
                .getId();
        // Find employee record linked to this user
        return employeeRepository.findByUser_IdAndIsDeletedFalse(userId)
                .map(emp -> ResponseEntity.ok(payrollService.getPayrollsByEmployee(emp.getId())))
                .orElse(ResponseEntity.ok(Collections.emptyList()));
    }
}
