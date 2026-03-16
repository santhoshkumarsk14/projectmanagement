package com.construction.erp.employee.controller;

import com.construction.erp.auth.enums.Capability;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.employee.entity.LeaveRequest;
import com.construction.erp.employee.entity.OvertimeRequest;
import com.construction.erp.employee.service.EmployeeRequestService;
import com.construction.erp.worker.enums.LeaveStatus;
import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/employee/requests")
@RequiredArgsConstructor
public class EmployeeRequestController {

    private final EmployeeRequestService requestService;
    private final com.construction.erp.auth.repository.UserRepository userRepository;

    /* ─── OVERTIME ─── */
    @GetMapping("/overtime")
    @RequireCapability(Capability.EMPLOYEE_REQUEST_VIEW)
    public ResponseEntity<List<OvertimeRequest>> getOvertimeRequests() {
        return ResponseEntity
                .ok(requestService.getOvertimeRequests(com.construction.erp.security.TenantContext.getCurrentTenant()));
    }

    @PostMapping("/overtime")
    @RequireCapability(Capability.EMPLOYEE_REQUEST_CREATE)
    public ResponseEntity<OvertimeRequest> createOvertimeRequest(@RequestBody Map<String, Object> payload) {
        UUID employeeId = UUID.fromString((String) payload.get("employeeId"));
        UUID projectId = UUID.fromString((String) payload.get("projectId"));
        Double hours = Double.valueOf(payload.get("hours").toString());
        LocalDate date = LocalDate.parse((String) payload.get("requestDate"));
        String reason = (String) payload.get("reason");
        Boolean urgent = (Boolean) payload.get("urgent");

        return ResponseEntity
                .ok(requestService.createOvertimeRequest(com.construction.erp.security.TenantContext.getCurrentTenant(),
                        employeeId, projectId, hours, date, reason, urgent));
    }

    @PutMapping("/overtime/{id}/status")
    @RequireCapability(Capability.EMPLOYEE_REQUEST_APPROVE)
    public ResponseEntity<OvertimeRequest> updateOvertimeStatus(
            @PathVariable UUID id,
            @RequestParam OvertimeRequest.RequestStatus status,
            java.security.Principal principal) {
        UUID userId = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new RuntimeException("User not found"))
                .getId();
        return ResponseEntity.ok(requestService.updateOvertimeStatus(id, status, userId));
    }

    /* ─── LEAVE ─── */
    @GetMapping("/leave")
    @RequireCapability(Capability.EMPLOYEE_REQUEST_VIEW)
    public ResponseEntity<List<LeaveRequest>> getLeaveRequests() {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(requestService.getLeaveRequests(tenantId));
    }

    @PostMapping("/leave")
    @RequireCapability(Capability.EMPLOYEE_REQUEST_CREATE)
    public ResponseEntity<LeaveRequest> createLeaveRequest(@RequestBody Map<String, Object> payload) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        UUID employeeId = UUID.fromString((String) payload.get("employeeId"));
        LocalDate start = LocalDate.parse((String) payload.get("startDate"));
        LocalDate end = LocalDate.parse((String) payload.get("endDate"));
        String type = (String) payload.get("leaveType");
        String reason = (String) payload.get("reason");
        Boolean urgent = (Boolean) payload.get("urgent");

        return ResponseEntity
                .ok(requestService.createLeaveRequest(tenantId, employeeId, start, end, type, reason, urgent));
    }

    @PutMapping("/leave/{id}/status")
    @RequireCapability(Capability.EMPLOYEE_REQUEST_APPROVE)
    public ResponseEntity<LeaveRequest> updateLeaveStatus(
            @PathVariable UUID id,
            @RequestParam LeaveStatus status,
            java.security.Principal principal) {
        UUID userId = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new RuntimeException("User not found"))
                .getId();
        return ResponseEntity.ok(requestService.updateLeaveStatus(id, status, userId));
    }
}
