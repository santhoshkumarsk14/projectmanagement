package com.construction.erp.organization.controller;

import com.construction.erp.auth.enums.Capability;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.organization.entity.TenantAuditLog;
import com.construction.erp.organization.repository.TenantAuditLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Controller for tenant audit logs.
 * Provides paginated access to audit trail data.
 */
@RestController
@RequestMapping("/api/audit-logs")
@RequiredArgsConstructor
@RequireCapability(Capability.AUDIT_LOG_VIEW)
public class AuditLogController {

        private final TenantAuditLogRepository auditLogRepository;

        /**
         * GET /api/audit-logs - Get paginated audit logs
         */
        @GetMapping
        public ResponseEntity<Page<TenantAuditLog>> getAuditLogs(
                        @RequestParam(defaultValue = "0") int page,
                        @RequestParam(defaultValue = "20") int size) {
                PageRequest pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
                java.util.UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
                if (tenantId == null)
                        return ResponseEntity.ok(Page.empty(pageable));
                return ResponseEntity.ok(auditLogRepository.findByTenantId(tenantId, pageable));
        }

        /**
         * GET /api/audit-logs/export - Export audit logs
         */
        @GetMapping("/export")
        public ResponseEntity<byte[]> exportAuditLogs(@RequestParam(defaultValue = "csv") String format) {
                java.util.UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
                // Find all logs for export
                java.util.List<TenantAuditLog> logs;
                if (tenantId == null) {
                        logs = java.util.Collections.emptyList();
                } else {
                        logs = auditLogRepository.findByTenantId(tenantId, Sort.by(Sort.Direction.DESC, "createdAt"));
                }

                StringBuilder csv = new StringBuilder(
                                "ID,Action,Performed By,Old Value,New Value,Timestamp,IP Address\n");
                for (TenantAuditLog log : logs) {
                        String idStr = log.getId() != null ? log.getId().toString() : "";
                        String action = log.getActionType() != null ? log.getActionType().replace("\"", "\"\"") : "";
                        String performedBy = log.getPerformedBy() != null ? log.getPerformedBy().replace("\"", "\"\"")
                                        : "";
                        String oldValue = log.getOldValue() != null
                                        ? log.getOldValue().replace("\"", "\"\"").replace("\n", " ")
                                        : "";
                        String newValue = log.getNewValue() != null
                                        ? log.getNewValue().replace("\"", "\"\"").replace("\n", " ")
                                        : "";
                        String timestamp = log.getTimestamp() != null ? log.getTimestamp().toString() : "";
                        String ip = log.getIpAddress() != null ? log.getIpAddress() : "";

                        csv.append(String.format("\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\",\"%s\"\n",
                                        idStr, action, performedBy, oldValue, newValue, timestamp, ip));
                }

                byte[] output = csv.toString().getBytes();

                org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
                headers.set(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION,
                                "attachment; filename=\"audit-logs.csv\"");
                headers.set(org.springframework.http.HttpHeaders.CONTENT_TYPE, "text/csv");

                return ResponseEntity.ok()
                                .headers(headers)
                                .body(output);
        }
}
