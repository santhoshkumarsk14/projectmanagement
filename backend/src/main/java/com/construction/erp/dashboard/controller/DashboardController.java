package com.construction.erp.dashboard.controller;

import com.construction.erp.auth.security.JwtTokenProvider;
import com.construction.erp.dashboard.dto.ActivityResponse;
import com.construction.erp.dashboard.dto.AlertResponse;
import com.construction.erp.dashboard.dto.DashboardResponse;
import com.construction.erp.dashboard.dto.DashboardStatsResponse;
import com.construction.erp.dashboard.service.DashboardService;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.auth.enums.Capability;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * Dashboard Controller - REST endpoints for dashboard data
 * All endpoints are secured with JWT authentication
 */
@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

        private final DashboardService dashboardService;
        private final JwtTokenProvider jwtTokenProvider;

        @GetMapping("/stats")
        @RequireCapability(Capability.DASHBOARD_VIEW)
        public ResponseEntity<DashboardStatsResponse> getDashboardStats(
                        @RequestHeader("Authorization") String authHeader) {

                String token = authHeader.replace("Bearer ", "");
                UUID userId = jwtTokenProvider.extractUserId(token);

                DashboardStatsResponse stats = dashboardService.getDashboardStats(
                                com.construction.erp.security.TenantContext.getCurrentTenant(),
                                userId != null ? userId.toString() : null);

                return ResponseEntity.ok(stats);
        }

        @GetMapping("/activity")
        @RequireCapability(Capability.DASHBOARD_VIEW)
        public ResponseEntity<List<ActivityResponse>> getRecentActivity(
                        @RequestParam(defaultValue = "10") int limit) {

                List<ActivityResponse> activity = dashboardService.getRecentActivity(
                                com.construction.erp.security.TenantContext.getCurrentTenant(), limit);

                return ResponseEntity.ok(activity);
        }

        @GetMapping("/alerts")
        @RequireCapability(Capability.DASHBOARD_VIEW)
        public ResponseEntity<List<AlertResponse>> getAlerts(
                        @RequestHeader("Authorization") String authHeader) {

                String token = authHeader.replace("Bearer ", "");
                UUID userId = jwtTokenProvider.extractUserId(token);

                List<AlertResponse> alerts = dashboardService.generateAlerts(
                                com.construction.erp.security.TenantContext.getCurrentTenant(),
                                userId != null ? userId.toString() : null);

                return ResponseEntity.ok(alerts);
        }

        @GetMapping
        @RequireCapability(Capability.DASHBOARD_VIEW)
        public ResponseEntity<DashboardResponse> getDashboard(
                        @RequestHeader("Authorization") String authHeader) {

                String token = authHeader.replace("Bearer ", "");
                UUID userId = jwtTokenProvider.extractUserId(token);
                UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();

                DashboardStatsResponse stats = dashboardService.getDashboardStats(tenantId,
                                userId != null ? userId.toString() : null);
                List<ActivityResponse> activity = dashboardService.getRecentActivity(tenantId, 10);
                List<AlertResponse> alerts = dashboardService.generateAlerts(tenantId,
                                userId != null ? userId.toString() : null);

                DashboardResponse response = DashboardResponse.builder()
                                .stats(stats)
                                .recentActivity(activity)
                                .alerts(alerts)
                                .unreadNotificationCount(
                                                stats.getUnreadNotifications() != null
                                                                ? stats.getUnreadNotifications().longValue()
                                                                : 0L)
                                .tenantId(tenantId.toString())
                                .build();

                return ResponseEntity.ok(response);
        }
}
