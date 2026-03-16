package com.construction.erp.billing.controller;

import com.construction.erp.auth.enums.Capability;
import com.construction.erp.billing.dto.InvoiceResponse;
import com.construction.erp.billing.service.InvoiceService;
import com.construction.erp.security.TenantContext;
import com.construction.erp.security.annotation.RequireCapability;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

/**
 * Unified invoice endpoints at /api/invoices for frontend compatibility.
 * Frontend calls /invoices; original InvoiceController uses /owner/invoices and /accountant/invoices.
 */
@RestController
@RequestMapping("/api/invoices")
@RequiredArgsConstructor
public class UnifiedInvoiceController {

    private final InvoiceService invoiceService;

    @GetMapping
    @RequireCapability(Capability.INVOICE_VIEW_SUMMARY)
    public ResponseEntity<List<InvoiceResponse>> getAllInvoices() {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(invoiceService.getAllInvoices(tenantId));
    }

    @PostMapping("/from-billing/{billingId}")
    @RequireCapability(Capability.INVOICE_CREATE)
    public ResponseEntity<InvoiceResponse> createFromBilling(@PathVariable UUID billingId) {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(invoiceService.convertBillingToInvoice(tenantId, billingId));
    }

    @PutMapping("/{invoiceId}/payment")
    @RequireCapability(value = Capability.INVOICE_RECORD_PAYMENT, resourceId = "invoiceId", resourceType = "INVOICE")
    public ResponseEntity<InvoiceResponse> recordPayment(
            @PathVariable UUID invoiceId,
            @RequestParam("amount") BigDecimal amount) {
        UUID tenantId = TenantContext.getCurrentTenant();
        return ResponseEntity.ok(invoiceService.recordPayment(tenantId, invoiceId, amount));
    }
}
