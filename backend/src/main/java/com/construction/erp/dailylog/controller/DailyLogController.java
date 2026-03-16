package com.construction.erp.dailylog.controller;

import com.construction.erp.auth.enums.Capability;
import com.construction.erp.auth.security.JwtTokenProvider;
import com.construction.erp.dailylog.dto.DailyLogRequest;
import com.construction.erp.dailylog.dto.DailyLogResponse;
import com.construction.erp.dailylog.service.DailyLogService;
import com.construction.erp.security.annotation.RequireCapability;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/daily-logs")
@RequiredArgsConstructor
public class DailyLogController {

    private final DailyLogService dailyLogService;
    private final JwtTokenProvider jwtTokenProvider;

    private UUID getTenantId(HttpServletRequest request) {
        String token = request.getHeader("Authorization").substring(7);
        return jwtTokenProvider.extractTenantId(token);
    }

    /**
     * Upload/Create Daily Log - SITE_SUPERVISOR only
     */
    @PostMapping
    @RequireCapability(Capability.DAILY_LOG_UPLOAD)
    public ResponseEntity<DailyLogResponse> createDailyLog(
            @RequestBody DailyLogRequest request,
            Authentication authentication,
            HttpServletRequest httpRequest) {
        UUID tenantId = getTenantId(httpRequest);
        UUID supervisorId = UUID.fromString(authentication.getName());
        DailyLogResponse dailyLog = dailyLogService.createDailyLog(
                tenantId, 
                request.getProjectId(), 
                supervisorId, 
                request
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(dailyLog);
    }

    /**
     * Update Daily Log - SITE_SUPERVISOR who created it
     */
    @PutMapping("/{dailyLogId}")
    @RequireCapability(Capability.DAILY_LOG_UPLOAD)
    public ResponseEntity<DailyLogResponse> updateDailyLog(
            @PathVariable UUID dailyLogId,
            @RequestBody DailyLogRequest request,
            HttpServletRequest httpRequest) {
        UUID tenantId = getTenantId(httpRequest);
        DailyLogResponse dailyLog = dailyLogService.updateDailyLog(tenantId, dailyLogId, request);
        return ResponseEntity.ok(dailyLog);
    }

    /**
     * View Daily Log by ID - ADMIN, PROJECT_MANAGER, SITE_SUPERVISOR
     */
    @GetMapping("/{dailyLogId}")
    @RequireCapability(Capability.DAILY_LOG_VIEW)
    public ResponseEntity<DailyLogResponse> getDailyLog(
            @PathVariable UUID dailyLogId,
            HttpServletRequest httpRequest) {
        UUID tenantId = getTenantId(httpRequest);
        DailyLogResponse dailyLog = dailyLogService.getDailyLogById(tenantId, dailyLogId);
        return ResponseEntity.ok(dailyLog);
    }

    /**
     * View Daily Logs by Project - ADMIN, PROJECT_MANAGER, SITE_SUPERVISOR
     */
    @GetMapping("/project/{projectId}")
    @RequireCapability(Capability.DAILY_LOG_VIEW)
    public ResponseEntity<List<DailyLogResponse>> getDailyLogsByProject(
            @PathVariable UUID projectId,
            HttpServletRequest httpRequest) {
        UUID tenantId = getTenantId(httpRequest);
        List<DailyLogResponse> dailyLogs = dailyLogService.getDailyLogsByProject(tenantId, projectId);
        return ResponseEntity.ok(dailyLogs);
    }

    /**
     * View My Daily Logs - SITE_SUPERVISOR
     */
    @GetMapping("/my-logs")
    @RequireCapability(Capability.DAILY_LOG_UPLOAD)
    public ResponseEntity<List<DailyLogResponse>> getMyDailyLogs(
            Authentication authentication,
            HttpServletRequest httpRequest) {
        UUID tenantId = getTenantId(httpRequest);
        UUID supervisorId = UUID.fromString(authentication.getName());
        List<DailyLogResponse> dailyLogs = dailyLogService.getDailyLogsBySupervisor(tenantId, supervisorId);
        return ResponseEntity.ok(dailyLogs);
    }

    /**
     * Delete Daily Log - SITE_SUPERVISOR who created it
     */
    @DeleteMapping("/{dailyLogId}")
    @RequireCapability(Capability.DAILY_LOG_UPLOAD)
    public ResponseEntity<Void> deleteDailyLog(
            @PathVariable UUID dailyLogId,
            HttpServletRequest httpRequest) {
        UUID tenantId = getTenantId(httpRequest);
        dailyLogService.deleteDailyLog(tenantId, dailyLogId);
        return ResponseEntity.noContent().build();
    }
}
