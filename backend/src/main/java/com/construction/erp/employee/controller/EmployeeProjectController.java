package com.construction.erp.employee.controller;

import com.construction.erp.employee.dto.EmployeeProjectRequest;
import com.construction.erp.employee.dto.EmployeeProjectResponse;
import com.construction.erp.employee.service.EmployeeProjectService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.auth.enums.Capability;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/employee-projects")
@RequiredArgsConstructor
public class EmployeeProjectController {

    private final EmployeeProjectService employeeProjectService;

    @PostMapping
    @RequireCapability(Capability.EMPLOYEE_PROJECT_ASSIGN)
    public ResponseEntity<EmployeeProjectResponse> assignEmployeeToProject(
            @Valid @RequestBody EmployeeProjectRequest request) {
        EmployeeProjectResponse response = employeeProjectService.assignEmployeeToProject(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/{id}")
    @RequireCapability(Capability.EMPLOYEE_PROJECT_UPDATE)
    public ResponseEntity<EmployeeProjectResponse> updateAssignment(
            @PathVariable UUID id,
            @Valid @RequestBody EmployeeProjectRequest request) {
        EmployeeProjectResponse response = employeeProjectService.updateAssignment(id, request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    @RequireCapability(Capability.EMPLOYEE_PROJECT_VIEW)
    public ResponseEntity<EmployeeProjectResponse> getAssignmentById(@PathVariable UUID id) {
        EmployeeProjectResponse response = employeeProjectService.getAssignmentById(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/employee/{employeeId}")
    @RequireCapability(Capability.EMPLOYEE_PROJECT_VIEW)
    public ResponseEntity<Page<EmployeeProjectResponse>> getAssignmentsByEmployee(
            @PathVariable UUID employeeId,
            Pageable pageable) {
        Page<EmployeeProjectResponse> response = employeeProjectService
                .getAssignmentsByEmployee(employeeId, pageable);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/employee/{employeeId}/active")
    @RequireCapability(Capability.EMPLOYEE_PROJECT_VIEW)
    public ResponseEntity<List<EmployeeProjectResponse>> getActiveAssignmentsByEmployee(
            @PathVariable UUID employeeId) {
        List<EmployeeProjectResponse> response = employeeProjectService
                .getActiveAssignmentsByEmployee(employeeId);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/employee/{employeeId}/allocation")
    @RequireCapability(Capability.EMPLOYEE_PROJECT_ASSIGN)
    public ResponseEntity<Double> getTotalAllocation(@PathVariable UUID employeeId) {
        Double allocation = employeeProjectService.getTotalAllocation(employeeId);
        return ResponseEntity.ok(allocation);
    }

    @GetMapping("/project/{projectId}")
    @RequireCapability(Capability.EMPLOYEE_PROJECT_VIEW)
    public ResponseEntity<Page<EmployeeProjectResponse>> getAssignmentsByProject(
            @PathVariable UUID projectId,
            Pageable pageable) {
        Page<EmployeeProjectResponse> response = employeeProjectService
                .getAssignmentsByProject(projectId, pageable);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    @RequireCapability(Capability.EMPLOYEE_PROJECT_DELETE)
    public ResponseEntity<Void> deleteAssignment(@PathVariable UUID id) {
        employeeProjectService.deleteAssignment(id);
        return ResponseEntity.noContent().build();
    }
}
