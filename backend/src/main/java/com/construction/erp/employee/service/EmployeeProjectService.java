package com.construction.erp.employee.service;

import com.construction.erp.common.exception.ResourceNotFoundException;
import com.construction.erp.common.exception.UnauthorizedException;
import com.construction.erp.employee.dto.EmployeeProjectRequest;
import com.construction.erp.employee.dto.EmployeeProjectResponse;
import com.construction.erp.employee.entity.Employee;
import com.construction.erp.employee.entity.EmployeeProject;
import com.construction.erp.employee.repository.EmployeeProjectRepository;
import com.construction.erp.employee.repository.EmployeeRepository;
import com.construction.erp.project.entity.Project;
import com.construction.erp.project.repository.ProjectRepository;
import com.construction.erp.security.TenantContext;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmployeeProjectService {

    private final EmployeeProjectRepository employeeProjectRepository;
    private final EmployeeRepository employeeRepository;
    private final ProjectRepository projectRepository;

    @Transactional
    public EmployeeProjectResponse assignEmployeeToProject(EmployeeProjectRequest request) {
        UUID tenantId = TenantContext.getCurrentTenant();
        log.info("Assigning employee {} to project {} for tenant {}",
                request.getEmployeeId(), request.getProjectId(), tenantId);

        Employee employee = employeeRepository.findByIdAndTenantId(request.getEmployeeId(), tenantId)
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        Project project = projectRepository.findByIdAndTenantId(request.getProjectId(), tenantId)
                .orElseThrow(() -> new RuntimeException("Project not found"));

        EmployeeProject assignment = EmployeeProject.builder()
                .employee(employee)
                .project(project)
                .roleInProject(request.getRoleInProject())
                .allocationPercentage(request.getAllocationPercentage())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .status(request.getStatus())
                .notes(request.getNotes())
                .tenantId(tenantId)
                .build();

        assignment = employeeProjectRepository.save(assignment);
        log.info("Employee assigned to project successfully with ID: {}", assignment.getId());

        return mapToResponse(assignment);
    }

    @Transactional
    public EmployeeProjectResponse updateAssignment(UUID id, EmployeeProjectRequest request) {
        UUID tenantId = TenantContext.getCurrentTenant();
        log.info("Updating assignment {} for tenant {}", id, tenantId);

        EmployeeProject assignment = employeeProjectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Assignment", "id", id));

        if (!assignment.getTenantId().equals(tenantId)) {
            throw new UnauthorizedException("Unauthorized access to assignment");
        }

        assignment.setRoleInProject(request.getRoleInProject());
        assignment.setAllocationPercentage(request.getAllocationPercentage());
        assignment.setStartDate(request.getStartDate());
        assignment.setEndDate(request.getEndDate());
        assignment.setStatus(request.getStatus());
        assignment.setNotes(request.getNotes());

        assignment = employeeProjectRepository.save(assignment);
        log.info("Assignment updated successfully");

        return mapToResponse(assignment);
    }

    @Transactional(readOnly = true)
    public EmployeeProjectResponse getAssignmentById(UUID id) {
        UUID tenantId = TenantContext.getCurrentTenant();
        EmployeeProject assignment = employeeProjectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Assignment", "id", id));

        if (!assignment.getTenantId().equals(tenantId)) {
            throw new UnauthorizedException("Unauthorized access to assignment");
        }

        return mapToResponse(assignment);
    }

    @Transactional(readOnly = true)
    public Page<EmployeeProjectResponse> getAssignmentsByEmployee(UUID employeeId, Pageable pageable) {
        UUID tenantId = TenantContext.getCurrentTenant();
        Page<EmployeeProject> assignments = employeeProjectRepository
                .findByEmployeeIdAndTenantId(employeeId, tenantId, pageable);
        return assignments.map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public Page<EmployeeProjectResponse> getAssignmentsByProject(UUID projectId, Pageable pageable) {
        UUID tenantId = TenantContext.getCurrentTenant();
        Page<EmployeeProject> assignments = employeeProjectRepository
                .findByProjectIdAndTenantId(projectId, tenantId, pageable);
        return assignments.map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public List<EmployeeProjectResponse> getActiveAssignmentsByEmployee(UUID employeeId) {
        UUID tenantId = TenantContext.getCurrentTenant();
        List<EmployeeProject> assignments = employeeProjectRepository
                .findActiveAssignmentsByEmployee(employeeId, tenantId);
        return assignments.stream().map(this::mapToResponse).toList();
    }

    @Transactional(readOnly = true)
    public Double getTotalAllocation(UUID employeeId) {
        UUID tenantId = TenantContext.getCurrentTenant();
        return employeeProjectRepository.getTotalAllocationByEmployee(employeeId, tenantId);
    }

    @Transactional
    public void deleteAssignment(UUID id) {
        UUID tenantId = TenantContext.getCurrentTenant();
        log.info("Deleting assignment {} for tenant {}", id, tenantId);

        EmployeeProject assignment = employeeProjectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Assignment", "id", id));

        if (!assignment.getTenantId().equals(tenantId)) {
            throw new UnauthorizedException("Unauthorized access to assignment");
        }

        employeeProjectRepository.delete(assignment);
        log.info("Assignment deleted successfully");
    }

    private EmployeeProjectResponse mapToResponse(EmployeeProject assignment) {
        return EmployeeProjectResponse.builder()
                .id(assignment.getId())
                .employeeId(assignment.getEmployee().getId())
                .employeeName(assignment.getEmployee().getFirstName() + " " + assignment.getEmployee().getLastName())
                .projectId(assignment.getProject().getId())
                .projectName(assignment.getProject().getName())
                .roleInProject(assignment.getRoleInProject())
                .allocationPercentage(assignment.getAllocationPercentage())
                .startDate(assignment.getStartDate())
                .endDate(assignment.getEndDate())
                .status(assignment.getStatus())
                .notes(assignment.getNotes())
                .createdAt(assignment.getCreatedAt())
                .updatedAt(assignment.getUpdatedAt())
                .build();
    }
}
