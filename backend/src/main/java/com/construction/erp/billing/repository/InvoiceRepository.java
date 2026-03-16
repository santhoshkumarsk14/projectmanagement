package com.construction.erp.billing.repository;

import com.construction.erp.billing.entity.Invoice;
import com.construction.erp.billing.enums.InvoiceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, UUID> {
        List<Invoice> findByTenantId(UUID tenantId);

        List<Invoice> findByTenantIdAndIsDeletedFalse(UUID tenantId);

        List<Invoice> findByClientId(UUID clientId);

        List<Invoice> findByStatusIn(List<InvoiceStatus> statuses);

        @org.springframework.data.jpa.repository.Query("SELECT SUM(i.amountPaid) FROM Invoice i WHERE i.tenantId = :tenantId AND i.isDeleted = false")
        java.math.BigDecimal sumPaidAmountByTenantId(UUID tenantId);

        @org.springframework.data.jpa.repository.Query("SELECT SUM(i.totalAmount - i.amountPaid) FROM Invoice i WHERE i.tenantId = :tenantId AND i.isDeleted = false")
        java.math.BigDecimal sumReceivablesByTenantId(UUID tenantId);

        @org.springframework.data.jpa.repository.Query("SELECT SUM(i.amountPaid) FROM Invoice i WHERE i.tenantId = :tenantId AND i.isDeleted = false")
        java.math.BigDecimal getTotalPaidAmount(UUID tenantId);

        @org.springframework.data.jpa.repository.Query("SELECT SUM(i.amountPaid) FROM Invoice i WHERE i.billing.project.id = :projectId AND i.isDeleted = false")
        java.math.BigDecimal getTotalPaidAmountByProjectId(UUID projectId);

        // For aging report
        List<Invoice> findByStatusNotAndDueDateBefore(InvoiceStatus status, java.time.LocalDate date);

        @org.springframework.data.jpa.repository.Query("SELECT i FROM Invoice i WHERE i.billing.project.id = :projectId AND i.isDeleted = false")
        List<Invoice> findByProjectId(@org.springframework.data.repository.query.Param("projectId") UUID projectId);

        @org.springframework.data.jpa.repository.Query("SELECT i FROM Invoice i WHERE i.billing.project.id = :projectId AND i.invoiceDate BETWEEN :start AND :end AND i.isDeleted = false")
        List<Invoice> findByProjectIdAndInvoiceDateBetween(UUID projectId, java.time.LocalDate start,
                        java.time.LocalDate end);

        List<Invoice> findByTenantIdAndInvoiceDateBetween(UUID tenantId, java.time.LocalDate start,
                        java.time.LocalDate end);
}
