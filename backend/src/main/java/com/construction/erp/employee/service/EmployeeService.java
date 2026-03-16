package com.construction.erp.employee.service;

import com.construction.erp.common.exception.ResourceNotFoundException;
import com.construction.erp.common.event.EventPublisher;
import com.construction.erp.employee.dto.EmployeeRequest;
import com.construction.erp.employee.dto.EmployeeResponse;
import com.construction.erp.employee.entity.Employee;
import com.construction.erp.employee.entity.EmployeeStatus;
import com.construction.erp.employee.event.EmployeeCreatedEvent;
import com.construction.erp.employee.event.EmployeeUpdatedEvent;
import com.construction.erp.employee.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Employee Service
 * Handles business logic for employee management
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final EventPublisher eventPublisher;
    private final ModelMapper modelMapper;

    /**
     * Get all employees for a tenant with pagination
     */
    @Cacheable(value = "employees", key = "#tenantId.toString() + '-' + #pageable.pageNumber")
    public Page<EmployeeResponse> getAllEmployees(UUID tenantId, Pageable pageable) {
        log.debug("Fetching employees for tenant: {}, page: {}", tenantId, pageable.getPageNumber());
        return employeeRepository.findByTenantIdAndIsDeletedFalse(tenantId, pageable)
                .map(this::mapToResponse);
    }

    /**
     * Get employee by ID
     */
    @Cacheable(value = "employees", key = "'employee-' + #id.toString()")
    public EmployeeResponse getEmployeeById(UUID id, UUID tenantId) {
        log.debug("Fetching employee: {} for tenant: {}", id, tenantId);
        Employee employee = employeeRepository.findById(id)
                .filter(e -> e.getTenantId().equals(tenantId) && !e.getIsDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));
        return mapToResponse(employee);
    }

    /**
     * Create new employee
     */
    @Transactional
    @CacheEvict(value = "employees", allEntries = true)
    public EmployeeResponse createEmployee(EmployeeRequest request, UUID tenantId) {
        log.info("Creating new employee: {} for tenant: {}", request.getEmail(), tenantId);

        // Check if email already exists
        if (employeeRepository.existsByEmailAndTenantIdAndIsDeletedFalse(request.getEmail(), tenantId)) {
            throw new IllegalArgumentException("Employee with email " + request.getEmail() + " already exists");
        }

        Employee employee = modelMapper.map(request, Employee.class);
        employee.setTenantId(tenantId);

        // Set defaults if not provided
        if (employee.getStatus() == null) {
            employee.setStatus(EmployeeStatus.ACTIVE);
        }

        Employee savedEmployee = employeeRepository.save(employee);
        log.info("Created employee: {} with ID: {}", savedEmployee.getEmail(), savedEmployee.getId());

        // Publish employee created event
        eventPublisher.publishAsync(new EmployeeCreatedEvent(
                tenantId,
                savedEmployee.getId(),
                savedEmployee.getFullName(),
                savedEmployee.getEmail(),
                savedEmployee.getDepartment()));

        return mapToResponse(savedEmployee);
    }

    /**
     * Update employee
     */
    @Transactional
    @CacheEvict(value = "employees", allEntries = true)
    public EmployeeResponse updateEmployee(UUID id, EmployeeRequest request, UUID tenantId) {
        log.info("Updating employee: {} for tenant: {}", id, tenantId);

        Employee employee = employeeRepository.findById(id)
                .filter(e -> e.getTenantId().equals(tenantId) && !e.getIsDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));

        // Check if email is being changed and if it already exists
        if (!employee.getEmail().equals(request.getEmail()) &&
                employeeRepository.existsByEmailAndTenantIdAndIsDeletedFalse(request.getEmail(), tenantId)) {
            throw new IllegalArgumentException("Employee with email " + request.getEmail() + " already exists");
        }

        // Update fields
        modelMapper.map(request, employee);

        Employee updatedEmployee = employeeRepository.save(employee);
        log.info("Updated employee: {}", updatedEmployee.getId());

        // Publish employee updated event
        eventPublisher.publishAsync(new EmployeeUpdatedEvent(
                tenantId,
                updatedEmployee.getId(),
                updatedEmployee.getFullName(),
                "Employee details updated"));

        return mapToResponse(updatedEmployee);
    }

    /**
     * Delete employee (soft delete)
     */
    @Transactional
    @CacheEvict(value = "employees", allEntries = true)
    public void deleteEmployee(UUID id, UUID tenantId) {
        log.info("Deleting employee: {} for tenant: {}", id, tenantId);

        Employee employee = employeeRepository.findById(id)
                .filter(e -> e.getTenantId().equals(tenantId) && !e.getIsDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));

        employee.setIsDeleted(true);
        employeeRepository.save(employee);

        log.info("Deleted employee: {}", id);
    }

    /**
     * Search employees
     */
    public Page<EmployeeResponse> searchEmployees(UUID tenantId, String search, Pageable pageable) {
        log.debug("Searching employees for tenant: {}, search: {}", tenantId, search);
        return employeeRepository.searchEmployees(tenantId, search, pageable)
                .map(this::mapToResponse);
    }

    /**
     * Get employees by status
     */
    public List<EmployeeResponse> getEmployeesByStatus(UUID tenantId, EmployeeStatus status) {
        log.debug("Fetching employees by status: {} for tenant: {}", status, tenantId);
        return employeeRepository.findByTenantIdAndStatusAndIsDeletedFalse(tenantId, status)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Get employees by department
     */
    public List<EmployeeResponse> getEmployeesByDepartment(UUID tenantId, String department) {
        log.debug("Fetching employees by department: {} for tenant: {}", department, tenantId);
        return employeeRepository.findByTenantIdAndDepartmentAndIsDeletedFalse(tenantId, department)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Get employees by position
     */
    public List<EmployeeResponse> getEmployeesByPosition(UUID tenantId, String position) {
        log.debug("Fetching employees by position: {} for tenant: {}", position, tenantId);
        return employeeRepository.findByTenantIdAndPositionAndIsDeletedFalse(tenantId, position)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    /**
     * Get employee statistics
     */
    public EmployeeStatsResponse getEmployeeStats(UUID tenantId) {
        log.debug("Fetching employee statistics for tenant: {}", tenantId);

        long totalEmployees = employeeRepository.countByTenantIdAndIsDeletedFalse(tenantId);
        long activeEmployees = employeeRepository.countByTenantIdAndStatusAndIsDeletedFalse(tenantId,
                EmployeeStatus.ACTIVE);
        long onLeave = employeeRepository.countByTenantIdAndStatusAndIsDeletedFalse(tenantId, EmployeeStatus.ON_LEAVE);
        long terminated = employeeRepository.countByTenantIdAndStatusAndIsDeletedFalse(tenantId,
                EmployeeStatus.TERMINATED);

        return EmployeeStatsResponse.builder()
                .totalEmployees(totalEmployees)
                .activeEmployees(activeEmployees)
                .onLeave(onLeave)
                .terminated(terminated)
                .build();
    }

    /**
     * Map Employee entity to EmployeeResponse DTO
     */
    private EmployeeResponse mapToResponse(Employee employee) {
        EmployeeResponse response = modelMapper.map(employee, EmployeeResponse.class);
        response.setId(employee.getId().toString());
        response.setFullName(employee.getFullName());
        response.setShift(employee.getShift());

        if (employee.getAssignedProjects() != null && !employee.getAssignedProjects().isEmpty()) {
            response.setAssignedProjectsCount(employee.getAssignedProjects().size());
            // Set primary project name (taking the first one)
            response.setProjectName(employee.getAssignedProjects().iterator().next().getName());
        } else {
            response.setAssignedProjectsCount(0);
        }
        return response;
    }

    /**
     * Employee Statistics Response DTO
     */
    @lombok.Data
    @lombok.Builder
    @lombok.NoArgsConstructor
    @lombok.AllArgsConstructor
    public static class EmployeeStatsResponse {
        private long totalEmployees;
        private long activeEmployees;
        private long onLeave;
        private long terminated;
    }
}
