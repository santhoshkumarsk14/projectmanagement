package com.construction.erp.employee.service;

import com.construction.erp.auth.entity.User;
import com.construction.erp.auth.repository.UserRepository;
import com.construction.erp.common.exception.ResourceNotFoundException;
import com.construction.erp.employee.entity.Employee;
import com.construction.erp.employee.entity.LeaveApproval;
import com.construction.erp.employee.entity.LeaveRequest;
import com.construction.erp.employee.entity.LeaveType;
import com.construction.erp.employee.entity.OvertimeRequest;
import com.construction.erp.employee.repository.EmployeeRepository;
import com.construction.erp.employee.repository.LeaveRequestRepository;
import com.construction.erp.employee.repository.LeaveTypeRepository;
import com.construction.erp.employee.repository.OvertimeRequestRepository;
import com.construction.erp.project.entity.Project;
import com.construction.erp.project.repository.ProjectRepository;
import com.construction.erp.worker.enums.LeaveStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class EmployeeRequestService {

    private final OvertimeRequestRepository otRepository;
    private final LeaveRequestRepository leaveRepository;
    private final LeaveTypeRepository leaveTypeRepository;
    private final EmployeeRepository employeeRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final LeaveWorkflowService workflowService;

    /* ─── OVERTIME ─── */
    public List<OvertimeRequest> getOvertimeRequests(UUID tenantId) {
        return otRepository.findByTenantIdAndIsDeletedFalse(tenantId);
    }

    public List<OvertimeRequest> getOvertimeByProject(UUID projectId) {
        return otRepository.findByProjectIdAndIsDeletedFalse(projectId);
    }

    @Transactional
    public OvertimeRequest createOvertimeRequest(UUID tenantId, UUID employeeId, UUID projectId, Double hours,
            LocalDate date, String reason, Boolean urgent) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found"));

        OvertimeRequest request = OvertimeRequest.builder()
                .employee(employee)
                .project(project)
                .hours(hours)
                .requestDate(date)
                .reason(reason)
                .urgent(urgent)
                .status(OvertimeRequest.RequestStatus.PENDING)
                .build();
        request.setTenantId(tenantId);

        return otRepository.save(request);
    }

    @Transactional
    public OvertimeRequest updateOvertimeStatus(UUID id, OvertimeRequest.RequestStatus status, UUID approverId) {
        OvertimeRequest request = otRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Overtime Request not found"));
        request.setStatus(status);
        if (status == OvertimeRequest.RequestStatus.APPROVED) {
            request.setApprovedBy(approverId);
            request.setApprovedDate(LocalDate.now());
        }
        return otRepository.save(request);
    }

    /* ─── LEAVE ─── */
    public List<LeaveRequest> getLeaveRequests(UUID tenantId) {
        return leaveRepository.findByTenantIdAndIsDeletedFalse(tenantId);
    }

    @Transactional
    public LeaveRequest createLeaveRequest(UUID tenantId, UUID employeeId, LocalDate start, LocalDate end, String type,
            String reason, Boolean urgent) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));

        long days = java.time.temporal.ChronoUnit.DAYS.between(start, end) + 1;

        LeaveType leaveType = leaveTypeRepository.findByNameAndTenantIdAndIsDeletedFalse(type, tenantId)
                .orElseThrow(() -> new ResourceNotFoundException("Leave Type", "name", type));

        LeaveRequest request = LeaveRequest.builder()
                .employee(employee)
                .startDate(start)
                .endDate(end)
                .days((int) days)
                .leaveType(leaveType)
                .reason(reason)
                .urgent(urgent)
                .status(LeaveStatus.PENDING)
                .build();
        request.setTenantId(tenantId);

        workflowService.submitRequest(request);
        return request;
    }

    @Transactional
    public LeaveRequest updateLeaveStatus(UUID id, LeaveStatus status, UUID approverId) {
        LeaveRequest request = leaveRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Leave Request", "id", id));

        User approver = userRepository.findById(approverId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", approverId));

        request.setStatus(status);

        LeaveApproval approval = LeaveApproval.builder()
                .leaveRequest(request)
                .approver(approver)
                .status(status)
                .level(1)
                .actionDate(java.time.LocalDateTime.now())
                .build();

        workflowService.processApproval(approval);
        return request;
    }
}
