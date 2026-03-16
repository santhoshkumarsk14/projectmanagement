package com.construction.erp.billing.service;

import com.construction.erp.billing.dto.InvoiceResponse;
import com.construction.erp.billing.entity.Billing;
import com.construction.erp.billing.entity.Invoice;
import com.construction.erp.billing.enums.BillingStatus;
import com.construction.erp.billing.enums.InvoiceStatus;
import com.construction.erp.billing.repository.BillingRepository;
import com.construction.erp.billing.repository.InvoiceRepository;
import com.construction.erp.common.exception.BusinessValidationException;
import com.construction.erp.common.exception.ResourceNotFoundException;
import com.construction.erp.common.validation.StateTransitionValidator;
import com.construction.erp.notification.entity.NotificationPriority;
import com.construction.erp.notification.entity.NotificationType;
import com.construction.erp.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final BillingRepository billingRepository;
    private final NotificationService notificationService;
    private final StateTransitionValidator stateTransitionValidator;
    private final ModelMapper modelMapper;

    @Transactional
    public InvoiceResponse convertBillingToInvoice(UUID tenantId, UUID billingId) {
        Billing billing = billingRepository.findById(billingId)
                .filter(b -> b.getTenantId().equals(tenantId))
                .orElseThrow(() -> new ResourceNotFoundException("Billing", "id", billingId));

        if (billing.getStatus() == BillingStatus.INVOICED) {
            throw new BusinessValidationException("This billing record has already been invoiced.", "status", billing.getStatus());
        }

        String invoiceNo = "INV-" + LocalDate.now().getYear() + "-"
                + UUID.randomUUID().toString().substring(0, 4).toUpperCase();

        Invoice invoice = Invoice.builder()
                .invoiceNo(invoiceNo)
                .billing(billing)
                .client(billing.getProject().getContract().getClient())
                .invoiceDate(LocalDate.now())
                .dueDate(LocalDate.now().plusDays(30)) // Default 30 day terms
                .totalAmount(billing.getGrandTotal())
                .amountPaid(BigDecimal.ZERO)
                .status(InvoiceStatus.GENERATED)
                .build();
        invoice.setTenantId(tenantId);

        billing.setStatus(BillingStatus.INVOICED);
        billingRepository.save(billing);

        return mapToResponse(invoiceRepository.save(invoice));
    }

    public List<InvoiceResponse> getAllInvoices(UUID tenantId) {
        return invoiceRepository.findByTenantId(tenantId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public InvoiceResponse recordPayment(UUID tenantId, UUID invoiceId, BigDecimal amount) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .filter(i -> i.getTenantId().equals(tenantId))
                .orElseThrow(() -> new ResourceNotFoundException("Invoice", "id", invoiceId));

        invoice.setAmountPaid(invoice.getAmountPaid().add(amount));

        if (invoice.getAmountPaid().compareTo(invoice.getTotalAmount()) >= 0) {
            invoice.setStatus(InvoiceStatus.PAID);
        } else if (invoice.getAmountPaid().compareTo(BigDecimal.ZERO) > 0) {
            // Can add PARTIAL if needed, but InvoiceStatus doesn't have it.
            // Let's stick to SENT for now or add PARTIAL to InvoiceStatus.
        }

        return mapToResponse(invoiceRepository.save(invoice));
    }

    @Transactional
    public InvoiceResponse updateInvoiceStatus(UUID tenantId, UUID invoiceId, InvoiceStatus newStatus) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .filter(i -> i.getTenantId().equals(tenantId))
                .orElseThrow(() -> new ResourceNotFoundException("Invoice", "id", invoiceId));

        if (invoice.getStatus() != newStatus) {
            validateInvoiceStateTransition(invoice.getStatus(), newStatus);
            invoice.setStatus(newStatus);
        }

        return mapToResponse(invoiceRepository.save(invoice));
    }

    /**
     * WORKFLOW: Approve Invoice (GENERATED → APPROVED)
     * Only ORGANIZATION_OWNER can approve high-value invoices
     */
    @Transactional
    public InvoiceResponse approveInvoice(UUID tenantId, UUID invoiceId, String approvalNotes, UUID approverId) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .filter(i -> i.getTenantId().equals(tenantId))
                .orElseThrow(() -> new ResourceNotFoundException("Invoice", "id", invoiceId));

        validateInvoiceStateTransition(invoice.getStatus(), InvoiceStatus.APPROVED);

        invoice.setStatus(InvoiceStatus.APPROVED);
        invoice.setApprovedById(approverId);
        invoice.setApprovalNotes(approvalNotes);

        Invoice saved = invoiceRepository.save(invoice);

        // Notify accountant that invoice can now be sent to client
        notificationService.sendNotification(
                tenantId,
                "ACCOUNTANT",
                "Invoice Approved",
                "Invoice " + invoice.getInvoiceNo() + " has been approved and can be sent to client.",
                NotificationType.TASK,
                NotificationPriority.HIGH);

        return mapToResponse(saved);
    }

    /**
     * WORKFLOW: Reject Invoice (GENERATED → REJECTED)
     * Only ORGANIZATION_OWNER can reject invoices
     */
    @Transactional
    public InvoiceResponse rejectInvoice(UUID tenantId, UUID invoiceId, String reason, UUID rejectedById) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .filter(i -> i.getTenantId().equals(tenantId))
                .orElseThrow(() -> new ResourceNotFoundException("Invoice", "id", invoiceId));

        validateInvoiceStateTransition(invoice.getStatus(), InvoiceStatus.REJECTED);

        invoice.setStatus(InvoiceStatus.REJECTED);
        invoice.setRejectedById(rejectedById);
        invoice.setRejectionReason(reason);

        Invoice saved = invoiceRepository.save(invoice);

        // Notify accountant about rejection
        notificationService.sendNotification(
                tenantId,
                "ACCOUNTANT",
                "Invoice Rejected",
                "Invoice " + invoice.getInvoiceNo() + " has been rejected. Reason: " + reason,
                NotificationType.TASK,
                NotificationPriority.HIGH);

        return mapToResponse(saved);
    }

    /**
     * WORKFLOW: Send Invoice (APPROVED → SENT)
     * Only ACCOUNTANT can send invoices to clients
     */
    @Transactional
    public InvoiceResponse sendInvoice(UUID tenantId, UUID invoiceId) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .filter(i -> i.getTenantId().equals(tenantId))
                .orElseThrow(() -> new ResourceNotFoundException("Invoice", "id", invoiceId));

        validateInvoiceStateTransition(invoice.getStatus(), InvoiceStatus.SENT);

        invoice.setStatus(InvoiceStatus.SENT);
        Invoice saved = invoiceRepository.save(invoice);

        // Notify client about new invoice
        notificationService.sendNotification(
                tenantId,
                "CLIENT_USER",
                "Invoice Sent",
                "Invoice " + invoice.getInvoiceNo() + " has been sent to you for payment.",
                NotificationType.TASK,
                NotificationPriority.HIGH);

        return mapToResponse(saved);
    }

    /**
     * WORKFLOW: Close Invoice
     * Only ACCOUNTANT can close invoices (from any state)
     */
    @Transactional
    public InvoiceResponse closeInvoice(UUID tenantId, UUID invoiceId) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .filter(i -> i.getTenantId().equals(tenantId))
                .orElseThrow(() -> new ResourceNotFoundException("Invoice", "id", invoiceId));

        validateInvoiceStateTransition(invoice.getStatus(), InvoiceStatus.CLOSED);

        invoice.setStatus(InvoiceStatus.CLOSED);
        return mapToResponse(invoiceRepository.save(invoice));
    }

    /**
     * CLIENT: Record payment for invoice
     * Moves invoice from SENT → PAID
     */
    @Transactional
    public InvoiceResponse recordClientPayment(UUID tenantId, UUID invoiceId, java.math.BigDecimal amount) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .filter(i -> i.getTenantId().equals(tenantId))
                .orElseThrow(() -> new ResourceNotFoundException("Invoice", "id", invoiceId));

        if (invoice.getStatus() != InvoiceStatus.SENT) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.CONFLICT,
                    "Can only record payment for SENT invoices");
        }

        invoice.setAmountPaid(invoice.getAmountPaid().add(amount));

        // If fully paid, update status
        if (invoice.getAmountPaid().compareTo(invoice.getTotalAmount()) >= 0) {
            invoice.setStatus(InvoiceStatus.PAID);
        }

        Invoice saved = invoiceRepository.save(invoice);

        // Notify accountant about payment
        notificationService.sendNotification(
                tenantId,
                "ACCOUNTANT",
                "Payment Received",
                "Payment of " + amount + " received for invoice " + invoice.getInvoiceNo(),
                NotificationType.INFO,
                NotificationPriority.MEDIUM);

        return mapToResponse(saved);
    }

    /**
     * Delegate to the shared StateTransitionValidator (single source of truth).
     * @see StateTransitionValidator#validateInvoiceTransition
     */
    private void validateInvoiceStateTransition(InvoiceStatus current, InvoiceStatus next) {
        stateTransitionValidator.validateInvoiceTransition(current, next);
    }

    /**
     * Get invoices by client ID
     * CLIENT_USER views their invoices
     */
    public List<InvoiceResponse> getInvoicesByClient(UUID tenantId, UUID clientId) {
        return invoiceRepository.findByTenantId(tenantId).stream()
                .filter(inv -> inv.getClient() != null && inv.getClient().getId().equals(clientId))
                .map(this::mapToResponse)
                .collect(java.util.stream.Collectors.toList());
    }

    /**
     * Get invoice by ID
     */
    public InvoiceResponse getInvoiceById(UUID tenantId, UUID invoiceId) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .filter(i -> i.getTenantId().equals(tenantId))
                .orElseThrow(() -> new ResourceNotFoundException("Invoice", "id", invoiceId));
        return mapToResponse(invoice);
    }

    private InvoiceResponse mapToResponse(Invoice invoice) {
        InvoiceResponse response = modelMapper.map(invoice, InvoiceResponse.class);
        response.setClientName(invoice.getClient().getClientName());
        response.setBillingId(invoice.getBilling().getId());
        return response;
    }
}
