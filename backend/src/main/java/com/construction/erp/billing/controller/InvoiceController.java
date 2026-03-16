package com.construction.erp.billing.controller;

import com.construction.erp.billing.dto.InvoiceResponse;
import com.construction.erp.billing.dto.InvoiceApprovalRequest;
import com.construction.erp.billing.dto.InvoiceRejectionRequest;
import com.construction.erp.billing.service.InvoiceService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import com.construction.erp.auth.enums.Capability;
import com.construction.erp.security.annotation.RequireCapability;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class InvoiceController {

    private final InvoiceService invoiceService;

    /**
     * OWNER ENDPOINTS
     */
    @GetMapping("/owner/invoices")
    @RequireCapability(Capability.INVOICE_VIEW_SUMMARY)
    public ResponseEntity<List<InvoiceResponse>> getOwnerInvoices() {
        return ResponseEntity
                .ok(invoiceService.getAllInvoices(com.construction.erp.security.TenantContext.getCurrentTenant()));
    }

    // OWNER: Approve high-value invoices (state transition GENERATED → APPROVED)
    @PutMapping("/owner/invoices/{id}/approve")
    @RequireCapability(value = Capability.INVOICE_APPROVE, resourceId = "id", resourceType = "INVOICE")
    public ResponseEntity<InvoiceResponse> approveInvoice(
            @PathVariable("id") UUID id,
            @RequestBody InvoiceApprovalRequest request) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        com.construction.erp.auth.security.UserPrincipal principal = (com.construction.erp.auth.security.UserPrincipal) 
                org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return ResponseEntity.ok(
                invoiceService.approveInvoice(tenantId, id, request.getApprovalNotes(), principal.getId()));
    }

    // OWNER: Reject invoice (state transition GENERATED → REJECTED)
    @PutMapping("/owner/invoices/{id}/reject")
    @RequireCapability(value = Capability.INVOICE_APPROVE, resourceId = "id", resourceType = "INVOICE")
    public ResponseEntity<InvoiceResponse> rejectInvoice(
            @PathVariable("id") UUID id,
            @RequestBody InvoiceRejectionRequest request) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        com.construction.erp.auth.security.UserPrincipal principal = (com.construction.erp.auth.security.UserPrincipal) 
                org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return ResponseEntity.ok(
                invoiceService.rejectInvoice(tenantId, id, request.getReason(), principal.getId()));
    }

    /**
     * ACCOUNTANT ENDPOINTS
     */
    @GetMapping("/accountant/invoices")
    @RequireCapability(Capability.INVOICE_CREATE)
    public ResponseEntity<List<InvoiceResponse>> getAccountantInvoices() {
        return ResponseEntity
                .ok(invoiceService.getAllInvoices(com.construction.erp.security.TenantContext.getCurrentTenant()));
    }

    @PostMapping("/accountant/invoices/from-billing/{billingId}")
    @RequireCapability(Capability.INVOICE_CREATE)
    public ResponseEntity<InvoiceResponse> createFromBilling(@PathVariable("billingId") UUID billingId) {
        return ResponseEntity.ok(invoiceService
                .convertBillingToInvoice(com.construction.erp.security.TenantContext.getCurrentTenant(), billingId));
    }

    // ACCOUNTANT: Send invoice to client (APPROVED → SENT)
    @PostMapping("/accountant/invoices/{id}/send")
    @RequireCapability(value = Capability.INVOICE_SEND, resourceId = "id", resourceType = "INVOICE")
    public ResponseEntity<InvoiceResponse> sendInvoice(@PathVariable("id") UUID id) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(invoiceService.sendInvoice(tenantId, id));
    }

    // ACCOUNTANT: Close invoice
    @PostMapping("/accountant/invoices/{id}/close")
    @RequireCapability(value = Capability.INVOICE_CLOSE, resourceId = "id", resourceType = "INVOICE")
    public ResponseEntity<InvoiceResponse> closeInvoice(@PathVariable("id") UUID id) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(invoiceService.closeInvoice(tenantId, id));
    }

    @PutMapping("/accountant/invoices/{id}/payment")
    @RequireCapability(value = Capability.INVOICE_RECORD_PAYMENT, resourceId = "id", resourceType = "INVOICE")
    public ResponseEntity<InvoiceResponse> recordPayment(
            @PathVariable("id") UUID id,
            @RequestParam("amount") BigDecimal amount) {
        return ResponseEntity.ok(invoiceService
                .recordPayment(com.construction.erp.security.TenantContext.getCurrentTenant(), id, amount));
    }
}
