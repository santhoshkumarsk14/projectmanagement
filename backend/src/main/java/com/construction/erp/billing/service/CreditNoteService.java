package com.construction.erp.billing.service;

import com.construction.erp.billing.dto.CreditNoteRequest;
import com.construction.erp.billing.dto.CreditNoteResponse;
import com.construction.erp.billing.entity.CreditNote;
import com.construction.erp.billing.entity.Invoice;
import com.construction.erp.billing.repository.CreditNoteRepository;
import com.construction.erp.billing.repository.InvoiceRepository;
import com.construction.erp.common.exception.ResourceNotFoundException;
import com.construction.erp.audit.service.AuditService;
import com.construction.erp.audit.enums.AuditActionType;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CreditNoteService {

    private final CreditNoteRepository creditNoteRepository;
    private final InvoiceRepository invoiceRepository;
    private final AuditService auditService;
    private final ModelMapper modelMapper;

    @Transactional
    public CreditNoteResponse createCreditNote(UUID tenantId, UUID userId, CreditNoteRequest request) {
        Invoice invoice = invoiceRepository.findById(request.getInvoiceId())
                .filter(i -> i.getTenantId().equals(tenantId))
                .orElseThrow(() -> new ResourceNotFoundException("Invoice", "id", request.getInvoiceId()));

        CreditNote creditNote = CreditNote.builder()
                .invoice(invoice)
                .reason(request.getReason())
                .amount(request.getAmount())
                .issuedBy(userId.toString()) // Or fetch username
                .issuedAt(LocalDateTime.now())
                .build();
        creditNote.setTenantId(tenantId);

        CreditNote saved = creditNoteRepository.save(creditNote);

        // Audit log
        auditService.logChange("CreditNote", saved.getId().toString(), AuditActionType.CREATE, null, saved,
                userId.toString());
        auditService.logChange("Invoice", invoice.getId().toString(), AuditActionType.UPDATE, invoice.getTotalAmount(),
                invoice.getTotalAmount().subtract(request.getAmount()), userId.toString());

        return modelMapper.map(saved, CreditNoteResponse.class);
    }

    public List<CreditNoteResponse> getCreditNotesByInvoice(UUID invoiceId) {
        return creditNoteRepository.findByInvoiceId(invoiceId).stream()
                .map(cn -> modelMapper.map(cn, CreditNoteResponse.class))
                .collect(Collectors.toList());
    }
}
