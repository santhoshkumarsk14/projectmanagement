package com.construction.erp.site.controller;

import com.construction.erp.auth.enums.Capability;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.site.dto.DailyLogRequest;
import com.construction.erp.site.dto.DailyLogResponse;
import com.construction.erp.site.dto.LogsSummaryResponse;
import com.construction.erp.site.dto.SiteTaskRequest;
import com.construction.erp.site.dto.SiteTaskResponse;
import com.construction.erp.site.dto.WeatherResponse;
import com.construction.erp.site.service.SiteService;
import com.construction.erp.site.service.SiteTaskService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

/**
 * REST Controller for Site Management (DailyLogs and Tasks)
 */
@RestController
@RequestMapping("/api/site")
@RequiredArgsConstructor
public class SiteController {

    private final SiteService siteService;
    private final SiteTaskService siteTaskService;

    // ==================== Daily Logs ====================

    @PostMapping("/logs")
    @RequireCapability(Capability.SITE_CREATE)
    public ResponseEntity<DailyLogResponse> createDailyLog(@Valid @RequestBody DailyLogRequest dailyLogRequest) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(siteService.createDailyLog(dailyLogRequest, tenantId));
    }

    @GetMapping("/logs/{id}")
    @RequireCapability(Capability.SITE_VIEW)
    public ResponseEntity<DailyLogResponse> getDailyLogById(@PathVariable UUID id) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(siteService.getDailyLogById(id, tenantId));
    }

    @GetMapping("/logs")
    @RequireCapability(Capability.SITE_VIEW)
    public ResponseEntity<List<DailyLogResponse>> getAllDailyLogs() {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(siteService.getAllDailyLogs(tenantId));
    }

    @GetMapping("/logs/project/{projectId}")
    @RequireCapability(Capability.SITE_VIEW)
    public ResponseEntity<List<DailyLogResponse>> getDailyLogsByProject(@PathVariable UUID projectId) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(siteService.getDailyLogsByProject(projectId, tenantId));
    }

    @GetMapping("/logs/date/{date}")
    @RequireCapability(Capability.SITE_VIEW)
    public ResponseEntity<List<DailyLogResponse>> getDailyLogsByDate(@PathVariable LocalDate date) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(siteService.getDailyLogsByDate(date, tenantId));
    }

    @GetMapping("/logs/date-range")
    @RequireCapability(Capability.SITE_VIEW)
    public ResponseEntity<List<DailyLogResponse>> getDailyLogsByDateRange(
            @RequestParam LocalDate startDate,
            @RequestParam LocalDate endDate) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(siteService.getDailyLogsByDateRange(startDate, endDate, tenantId));
    }

    @PutMapping("/logs/{id}")
    @RequireCapability(Capability.SITE_UPDATE)
    public ResponseEntity<DailyLogResponse> updateDailyLog(
            @PathVariable UUID id,
            @Valid @RequestBody DailyLogRequest dailyLogRequest) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(siteService.updateDailyLog(id, dailyLogRequest, tenantId));
    }

    @DeleteMapping("/logs/{id}")
    @RequireCapability(Capability.SITE_DELETE)
    public ResponseEntity<Void> deleteDailyLog(@PathVariable UUID id) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        siteService.deleteDailyLog(id, tenantId);
        return ResponseEntity.noContent().build();
    }

    // ==================== Site Tasks ====================

    @PostMapping("/tasks")
    @RequireCapability(Capability.SITE_CREATE)
    public ResponseEntity<SiteTaskResponse> createSiteTask(@Valid @RequestBody SiteTaskRequest siteTaskRequest) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(siteTaskService.createSiteTask(siteTaskRequest, tenantId));
    }

    @GetMapping("/tasks/{id}")
    @RequireCapability(Capability.SITE_VIEW)
    public ResponseEntity<SiteTaskResponse> getSiteTaskById(@PathVariable UUID id) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(siteTaskService.getSiteTaskById(id, tenantId));
    }

    @GetMapping("/tasks")
    @RequireCapability(Capability.SITE_VIEW)
    public ResponseEntity<List<SiteTaskResponse>> getAllSiteTasks() {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(siteTaskService.getAllSiteTasks(tenantId));
    }

    @GetMapping("/tasks/project/{projectId}")
    @RequireCapability(Capability.SITE_VIEW)
    public ResponseEntity<List<SiteTaskResponse>> getSiteTasksByProject(@PathVariable UUID projectId) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(siteTaskService.getSiteTasksByProject(projectId, tenantId));
    }

    @PutMapping("/tasks/{id}")
    @RequireCapability(Capability.SITE_UPDATE)
    public ResponseEntity<SiteTaskResponse> updateSiteTask(
            @PathVariable UUID id,
            @Valid @RequestBody SiteTaskRequest siteTaskRequest) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(siteTaskService.updateSiteTask(id, siteTaskRequest, tenantId));
    }

    @PutMapping("/tasks/{id}/status")
    @RequireCapability(Capability.SITE_UPDATE)
    public ResponseEntity<SiteTaskResponse> updateSiteTaskStatus(
            @PathVariable UUID id,
            @RequestParam String status) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(siteTaskService.updateTaskStatus(id,
                com.construction.erp.site.entity.TaskStatus.valueOf(status), tenantId));
    }

    @DeleteMapping("/tasks/{id}")
    @RequireCapability(Capability.SITE_DELETE)
    public ResponseEntity<Void> deleteSiteTask(@PathVariable UUID id) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        siteTaskService.deleteSiteTask(id, tenantId);
        return ResponseEntity.noContent().build();
    }

    // ==================== Weather ====================

    @GetMapping("/sites/{siteId}/weather")
    @RequireCapability(Capability.SITE_VIEW)
    public ResponseEntity<WeatherResponse> getSiteWeather(@PathVariable UUID siteId) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(siteService.getWeather(siteId, tenantId));
    }

    // ==================== Logs Summary ====================

    @GetMapping("/sites/{siteId}/logs/summary")
    @RequireCapability(Capability.SITE_VIEW)
    public ResponseEntity<LogsSummaryResponse> getLogsSummary(
            @PathVariable UUID siteId,
            @RequestParam(required = false) LocalDate date) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        LocalDate summaryDate = date != null ? date : LocalDate.now();
        return ResponseEntity.ok(siteService.getLogsSummary(siteId, summaryDate, tenantId));
    }
}
