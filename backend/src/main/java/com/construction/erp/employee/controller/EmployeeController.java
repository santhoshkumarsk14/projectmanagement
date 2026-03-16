package com.construction.erp.employee.controller;

import com.construction.erp.employee.dto.EmployeeRequest;
import com.construction.erp.employee.dto.EmployeeResponse;
import com.construction.erp.employee.entity.EmployeeStatus;
import com.construction.erp.employee.service.EmployeeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.auth.enums.Capability;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * Employee Controller
 * REST API endpoints for employee management
 */
@RestController
@RequestMapping("/api/employees")
@RequiredArgsConstructor
public class EmployeeController {

    private final EmployeeService employeeService;

    /**
     * GET /api/employees - Get all employees with pagination
     */
    @GetMapping
    @RequireCapability(Capability.EMPLOYEE_VIEW)
    public ResponseEntity<Page<EmployeeResponse>> getAllEmployees(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "firstName") String sortBy,
            @RequestParam(defaultValue = "ASC") String sortDirection) {

        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        Sort sort = Sort.by(Sort.Direction.fromString(sortDirection), sortBy);
        Pageable pageable = PageRequest.of(page, size, sort);

        Page<EmployeeResponse> employees = employeeService.getAllEmployees(tenantId, pageable);
        return ResponseEntity.ok(employees);
    }

    /**
     * GET /api/employees/{id} - Get employee by ID
     */
    @GetMapping("/{id}")
    @RequireCapability(Capability.EMPLOYEE_VIEW)
    public ResponseEntity<EmployeeResponse> getEmployeeById(@PathVariable UUID id) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        EmployeeResponse employee = employeeService.getEmployeeById(id, tenantId);
        return ResponseEntity.ok(employee);
    }

    /**
     * POST /api/employees - Create new employee
     */
    @PostMapping
    @RequireCapability(Capability.EMPLOYEE_CREATE)
    public ResponseEntity<EmployeeResponse> createEmployee(@Valid @RequestBody EmployeeRequest request) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        EmployeeResponse employee = employeeService.createEmployee(request, tenantId);
        return ResponseEntity.status(HttpStatus.CREATED).body(employee);
    }

    /**
     * PUT /api/employees/{id} - Update employee
     */
    @PutMapping("/{id}")
    @RequireCapability(Capability.EMPLOYEE_UPDATE)
    public ResponseEntity<EmployeeResponse> updateEmployee(
            @PathVariable UUID id,
            @Valid @RequestBody EmployeeRequest request) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        EmployeeResponse employee = employeeService.updateEmployee(id, request, tenantId);
        return ResponseEntity.ok(employee);
    }

    /**
     * DELETE /api/employees/{id} - Delete employee
     */
    @DeleteMapping("/{id}")
    @RequireCapability(Capability.EMPLOYEE_DELETE)
    public ResponseEntity<Void> deleteEmployee(@PathVariable UUID id) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        employeeService.deleteEmployee(id, tenantId);
        return ResponseEntity.noContent().build();
    }

    /**
     * GET /api/employees/search - Search employees
     */
    @GetMapping("/search")
    @RequireCapability(Capability.EMPLOYEE_VIEW)
    public ResponseEntity<Page<EmployeeResponse>> searchEmployees(
            @RequestParam String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        Pageable pageable = PageRequest.of(page, size);
        Page<EmployeeResponse> employees = employeeService.searchEmployees(tenantId, query, pageable);
        return ResponseEntity.ok(employees);
    }

    /**
     * GET /api/employees/status/{status} - Get employees by status
     */
    @GetMapping("/status/{status}")
    @RequireCapability(Capability.EMPLOYEE_VIEW)
    public ResponseEntity<List<EmployeeResponse>> getEmployeesByStatus(@PathVariable EmployeeStatus status) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        List<EmployeeResponse> employees = employeeService.getEmployeesByStatus(tenantId, status);
        return ResponseEntity.ok(employees);
    }

    /**
     * GET /api/employees/department/{department} - Get employees by department
     */
    @GetMapping("/department/{department}")
    @RequireCapability(Capability.EMPLOYEE_VIEW)
    public ResponseEntity<List<EmployeeResponse>> getEmployeesByDepartment(@PathVariable String department) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        List<EmployeeResponse> employees = employeeService.getEmployeesByDepartment(tenantId, department);
        return ResponseEntity.ok(employees);
    }

    /**
     * GET /api/employees/position/{position} - Get employees by position
     */
    @GetMapping("/position/{position}")
    @RequireCapability(Capability.EMPLOYEE_VIEW)
    public ResponseEntity<List<EmployeeResponse>> getEmployeesByPosition(@PathVariable String position) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        List<EmployeeResponse> employees = employeeService.getEmployeesByPosition(tenantId, position);
        return ResponseEntity.ok(employees);
    }

    /**
     * GET /api/employees/stats - Get employee statistics
     */
    @GetMapping("/stats")
    @RequireCapability(Capability.EMPLOYEE_VIEW)
    public ResponseEntity<EmployeeService.EmployeeStatsResponse> getEmployeeStats() {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        EmployeeService.EmployeeStatsResponse stats = employeeService.getEmployeeStats(tenantId);
        return ResponseEntity.ok(stats);
    }
}
