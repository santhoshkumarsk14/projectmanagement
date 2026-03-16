package com.construction.erp.attendance.controller;

import com.construction.erp.attendance.dto.AttendanceRequest;
import com.construction.erp.attendance.dto.AttendanceResponse;
import com.construction.erp.attendance.service.AttendanceService;
import com.construction.erp.auth.enums.Capability;
import com.construction.erp.security.annotation.RequireCapability;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/attendance")
@RequiredArgsConstructor
public class AttendanceController {

    private final AttendanceService attendanceService;
    private final com.construction.erp.auth.repository.UserRepository userRepository;

    private UUID getUserId(Principal principal) {
        return userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new RuntimeException("User not found"))
                .getId();
    }

    @GetMapping("/project/{projectId}")
    @RequireCapability(Capability.ATTENDANCE_VIEW)
    public ResponseEntity<List<AttendanceResponse>> getProjectAttendance(
            @PathVariable UUID projectId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return ResponseEntity.ok(attendanceService.getProjectAttendance(projectId, startDate, endDate));
    }

    @PostMapping
    @RequireCapability(Capability.ATTENDANCE_CREATE)
    public ResponseEntity<AttendanceResponse> createAttendance(
            Principal principal,
            @jakarta.validation.Valid @RequestBody AttendanceRequest attendanceRequest) {
        return ResponseEntity
                .ok(attendanceService.createAttendance(com.construction.erp.security.TenantContext.getCurrentTenant(),
                        getUserId(principal), attendanceRequest));
    }

    @PutMapping("/{id}/approve")
    @RequireCapability(Capability.ATTENDANCE_APPROVE)
    public ResponseEntity<AttendanceResponse> approveAttendance(
            Principal principal,
            @PathVariable UUID id) {
        return ResponseEntity.ok(attendanceService.approveAttendance(
                com.construction.erp.security.TenantContext.getCurrentTenant(), getUserId(principal), id));
    }

    @PutMapping("/{id}/reject")
    @RequireCapability(Capability.ATTENDANCE_APPROVE)
    public ResponseEntity<Void> rejectAttendance(
            @PathVariable UUID id,
            @RequestBody String reason) {
        attendanceService.rejectAttendance(com.construction.erp.security.TenantContext.getCurrentTenant(), id, reason);
        return ResponseEntity.noContent().build();
    }
}
