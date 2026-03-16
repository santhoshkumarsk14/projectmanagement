package com.construction.erp.saas.controller;

import com.construction.erp.auth.enums.Capability;
import com.construction.erp.saas.dto.PlatformBillingDTOs.*;
import com.construction.erp.saas.enums.BillingPeriod;
import com.construction.erp.saas.enums.PlatformInvoiceStatus;
import com.construction.erp.saas.enums.PlatformInvoiceType;
import com.construction.erp.saas.service.PlatformBillingService;
import com.construction.erp.security.annotation.RequireCapability;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * REST Controller for platform-level billing and invoice management.
 * All endpoints require PLATFORM_ADMIN_ACCESS capability.
 */
@RestController
@RequestMapping("/api/platform/billing")
@RequiredArgsConstructor
@RequireCapability(Capability.PLATFORM_ADMIN_ACCESS)
public class PlatformBillingController {

    private final PlatformBillingService billingService;

    // ──────────────── STATISTICS ────────────────

    /**
     * GET /api/platform/billing/stats
     * Get billing statistics (revenue, outstanding, overdue etc.)
     */
    @GetMapping("/stats")
    public ResponseEntity<BillingStatsResponse> getBillingStats() {
        return ResponseEntity.ok(billingService.getBillingStats());
    }

    /**
     * GET /api/platform/billing/revenue-trend?months=6
     * Get monthly revenue trend for chart display
     */
    @GetMapping("/revenue-trend")
    public ResponseEntity<List<MonthlyRevenueEntry>> getRevenueTrend(
            @RequestParam(defaultValue = "6") int months) {
        return ResponseEntity.ok(billingService.getRevenueTrend(months));
    }

    // ──────────────── INVOICE LISTING ────────────────

    /**
     * GET /api/platform/billing/invoices
     * List all invoices with optional filters and pagination
     */
    @GetMapping("/invoices")
    public ResponseEntity<Page<InvoiceSummaryResponse>> getInvoices(
            @RequestParam(required = false) PlatformInvoiceStatus status,
            @RequestParam(required = false) PlatformInvoiceType type,
            @RequestParam(required = false) UUID orgId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(billingService.getInvoices(status, type, orgId, page, size));
    }

    /**
     * GET /api/platform/billing/invoices/{id}
     * Get full invoice detail
     */
    @GetMapping("/invoices/{id}")
    public ResponseEntity<InvoiceDetailResponse> getInvoiceDetail(@PathVariable UUID id) {
        return ResponseEntity.ok(billingService.getInvoiceDetail(id));
    }

    /**
     * GET /api/platform/billing/invoices/by-number/{invoiceNumber}
     * Lookup invoice by number
     */
    @GetMapping("/invoices/by-number/{invoiceNumber}")
    public ResponseEntity<InvoiceDetailResponse> getInvoiceByNumber(@PathVariable String invoiceNumber) {
        return ResponseEntity.ok(billingService.getInvoiceByNumber(invoiceNumber));
    }

    /**
     * GET /api/platform/billing/invoices/org/{orgId}
     * Get all invoices for a specific organization
     */
    @GetMapping("/invoices/org/{orgId}")
    public ResponseEntity<List<InvoiceSummaryResponse>> getOrgInvoices(@PathVariable UUID orgId) {
        return ResponseEntity.ok(billingService.getOrgInvoices(orgId));
    }

    // ──────────────── INVOICE GENERATION ────────────────

    /**
     * POST /api/platform/billing/invoices/generate
     * Generate an invoice (new subscription, renewal, plan change, cancellation)
     */
    @PostMapping("/invoices/generate")
    public ResponseEntity<InvoiceDetailResponse> generateInvoice(
            @RequestBody GenerateInvoiceRequest request,
            Principal principal) {
        String issuedBy = principal != null ? principal.getName() : "system";
        BillingPeriod period = request.getBillingPeriod() != null ? request.getBillingPeriod() : BillingPeriod.MONTHLY;

        InvoiceDetailResponse response = switch (request.getInvoiceType()) {
            case NEW_SUBSCRIPTION -> billingService.generateNewSubscriptionInvoice(
                    request.getOrganizationId(), request.getPlanName(), period, issuedBy);
            case RENEWAL -> billingService.generateRenewalInvoice(
                    request.getOrganizationId(), request.getPlanName(), period, issuedBy);
            case PLAN_CHANGE -> billingService.generatePlanChangeInvoice(
                    request.getOrganizationId(), request.getPlanName(), request.getPreviousPlan(), period, issuedBy);
            case CANCELLATION -> billingService.generateCancellationInvoice(
                    request.getOrganizationId(), request.getPlanName(), period, issuedBy);
            default -> billingService.createManualInvoice(
                    new CreateManualInvoiceRequest(
                            request.getOrganizationId(), request.getInvoiceType(),
                            request.getPlanName(), period, null, null, null, null, null),
                    issuedBy);
        };

        return ResponseEntity.ok(response);
    }

    /**
     * POST /api/platform/billing/invoices/manual
     * Create a manual/custom invoice
     */
    @PostMapping("/invoices/manual")
    public ResponseEntity<InvoiceDetailResponse> createManualInvoice(
            @RequestBody CreateManualInvoiceRequest request,
            Principal principal) {
        String issuedBy = principal != null ? principal.getName() : "system";
        return ResponseEntity.ok(billingService.createManualInvoice(request, issuedBy));
    }

    // ──────────────── PAYMENT ────────────────

    /**
     * POST /api/platform/billing/invoices/{id}/payments
     * Record a payment against an invoice
     */
    @PostMapping("/invoices/{id}/payments")
    public ResponseEntity<InvoiceDetailResponse> recordPayment(
            @PathVariable UUID id,
            @RequestBody RecordPaymentRequest request,
            Principal principal) {
        String recordedBy = principal != null ? principal.getName() : "system";
        return ResponseEntity.ok(billingService.recordPayment(id, request, recordedBy));
    }

    // ──────────────── STATUS UPDATES ────────────────

    /**
     * PUT /api/platform/billing/invoices/{id}/status
     * Update invoice status
     */
    @PutMapping("/invoices/{id}/status")
    public ResponseEntity<InvoiceDetailResponse> updateInvoiceStatus(
            @PathVariable UUID id,
            @RequestBody UpdateInvoiceStatusRequest request) {
        return ResponseEntity.ok(billingService.updateInvoiceStatus(id, request));
    }

    /**
     * POST /api/platform/billing/invoices/{id}/send
     * Send invoice to organization admin via email
     */
    @PostMapping("/invoices/{id}/send")
    public ResponseEntity<Map<String, String>> sendInvoice(@PathVariable UUID id) {
        billingService.sendInvoiceToOrg(id);
        return ResponseEntity.ok(Map.of("message", "Invoice sent successfully"));
    }

    /**
     * POST /api/platform/billing/mark-overdue
     * Mark all overdue invoices (admin utility)
     */
    @PostMapping("/mark-overdue")
    public ResponseEntity<Map<String, Object>> markOverdueInvoices() {
        int count = billingService.markOverdueInvoices();
        return ResponseEntity.ok(Map.of("markedOverdue", count));
    }
}
