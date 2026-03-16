package com.construction.erp.report.controller;

import com.construction.erp.auth.enums.Capability;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.report.dto.*;
import com.construction.erp.report.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    @GetMapping("/summary/project")
    @RequireCapability(Capability.PROJECT_VIEW_OPERATIONAL)
    public ResponseEntity<Map<String, Object>> getProjectSummary() {
        return ResponseEntity.ok(reportService
                .getProjectPerformanceSummary(com.construction.erp.security.TenantContext.getCurrentTenant()));
    }

    @GetMapping("/summary/financial")
    @RequireCapability(Capability.REPORT_VIEW_FINANCIAL)
    public ResponseEntity<Map<String, Object>> getFinancialSummary() {
        return ResponseEntity
                .ok(reportService.getFinancialSummary(com.construction.erp.security.TenantContext.getCurrentTenant()));
    }

    @GetMapping("/attendance")
    @RequireCapability(Capability.REPORT_VIEW_ATTENDANCE)
    public ResponseEntity<List<WorkerAttendanceReportResponse>> getAttendanceReport(
            @RequestParam(required = false) UUID projectId,
            @RequestParam(required = false) UUID workerId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        return ResponseEntity
                .ok(reportService.getWorkerAttendanceReport(
                        com.construction.erp.security.TenantContext.getCurrentTenant(), projectId, workerId, start,
                        end));
    }

    @GetMapping("/ot-summary")
    @RequireCapability(Capability.REPORT_VIEW_ATTENDANCE)
    public ResponseEntity<List<OTSummaryReportResponse>> getOTReport(
            @RequestParam(required = false) UUID projectId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        return ResponseEntity.ok(reportService.getOTSummaryReport(
                com.construction.erp.security.TenantContext.getCurrentTenant(), projectId, start, end));
    }

    @GetMapping("/labour-cost")
    @RequireCapability(Capability.REPORT_VIEW_FINANCIAL)
    public ResponseEntity<List<ProjectLabourCostReportResponse>> getLabourCostReport(
            @RequestParam UUID projectId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        return ResponseEntity.ok(reportService.getLabourCostReport(
                com.construction.erp.security.TenantContext.getCurrentTenant(), projectId, start, end));
    }

    @GetMapping("/billing-summary")
    @RequireCapability(Capability.REPORT_VIEW_FINANCIAL)
    public ResponseEntity<List<ClientBillingSummaryResponse>> getBillingSummary(
            @RequestParam UUID clientId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        return ResponseEntity.ok(reportService.getClientBillingSummary(
                com.construction.erp.security.TenantContext.getCurrentTenant(), clientId, start, end));
    }

    @GetMapping("/invoice-aging")
    @RequireCapability(Capability.REPORT_VIEW_FINANCIAL)
    public ResponseEntity<List<InvoiceAgingReportResponse>> getInvoiceAging() {
        return ResponseEntity.ok(
                reportService.getInvoiceAgingReport(com.construction.erp.security.TenantContext.getCurrentTenant()));
    }

    @GetMapping("/headcount")
    @RequireCapability(Capability.REPORT_VIEW_HR)
    public ResponseEntity<List<HeadcountReportResponse>> getHeadcountReport() {
        return ResponseEntity
                .ok(reportService.getHeadcountReport(com.construction.erp.security.TenantContext.getCurrentTenant()));
    }

    @GetMapping("/document-expiry")
    @RequireCapability(Capability.REPORT_VIEW_HR)
    public ResponseEntity<List<DocumentExpiryReportResponse>> getDocExpiryReport() {
        return ResponseEntity.ok(
                reportService.getDocumentExpiryReport(com.construction.erp.security.TenantContext.getCurrentTenant()));
    }

    @GetMapping("/profitability-trend")
    @RequireCapability(Capability.REPORT_VIEW_PROFITABILITY)
    public ResponseEntity<List<ProfitabilityTrendResponse>> getTrend(
            @RequestParam(required = false) UUID projectId) {
        return ResponseEntity.ok(reportService
                .getProfitabilityTrend(com.construction.erp.security.TenantContext.getCurrentTenant(), projectId));
    }
}
