package com.construction.erp.saas.repository;

import com.construction.erp.saas.entity.PlatformInvoice;
import com.construction.erp.saas.enums.PlatformInvoiceStatus;
import com.construction.erp.saas.enums.PlatformInvoiceType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface PlatformInvoiceRepository extends JpaRepository<PlatformInvoice, UUID> {

    Optional<PlatformInvoice> findByInvoiceNumber(String invoiceNumber);

    Page<PlatformInvoice> findByIsDeletedFalseOrderByCreatedAtDesc(Pageable pageable);

    Page<PlatformInvoice> findByStatusAndIsDeletedFalseOrderByCreatedAtDesc(PlatformInvoiceStatus status, Pageable pageable);

    Page<PlatformInvoice> findByOrganizationIdAndIsDeletedFalseOrderByCreatedAtDesc(UUID organizationId, Pageable pageable);

    List<PlatformInvoice> findByOrganizationIdAndIsDeletedFalse(UUID organizationId);

    List<PlatformInvoice> findByStatusAndIsDeletedFalse(PlatformInvoiceStatus status);

    @Query("SELECT pi FROM PlatformInvoice pi WHERE pi.status = 'ISSUED' AND pi.dueDate < :today AND pi.isDeleted = false")
    List<PlatformInvoice> findOverdueInvoices(@Param("today") LocalDate today);

    @Query("SELECT COALESCE(SUM(pi.totalAmount), 0) FROM PlatformInvoice pi " +
           "WHERE pi.status = 'PAID' AND pi.paidAt BETWEEN :start AND :end AND pi.isDeleted = false")
    BigDecimal sumRevenueByPeriod(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    @Query("SELECT COALESCE(SUM(pi.totalAmount), 0) FROM PlatformInvoice pi " +
           "WHERE pi.status IN ('ISSUED','SENT','OVERDUE') AND pi.isDeleted = false")
    BigDecimal sumOutstandingAmount();

    @Query("SELECT COUNT(pi) FROM PlatformInvoice pi " +
           "WHERE pi.status = 'OVERDUE' AND pi.isDeleted = false")
    long countOverdue();

    @Query("SELECT COUNT(pi) FROM PlatformInvoice pi " +
           "WHERE pi.createdAt BETWEEN :start AND :end AND pi.isDeleted = false")
    long countByPeriod(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    @Query("SELECT pi.invoiceType, COUNT(pi) FROM PlatformInvoice pi " +
           "WHERE pi.isDeleted = false GROUP BY pi.invoiceType")
    List<Object[]> countByInvoiceType();

    @Query("SELECT COALESCE(SUM(pi.totalAmount), 0) FROM PlatformInvoice pi " +
           "WHERE pi.status = 'PAID' AND pi.isDeleted = false")
    BigDecimal totalRevenue();

    @Query("SELECT pi FROM PlatformInvoice pi WHERE pi.isDeleted = false " +
           "AND (:status IS NULL OR pi.status = :status) " +
           "AND (:type IS NULL OR pi.invoiceType = :type) " +
           "AND (:orgId IS NULL OR pi.organizationId = :orgId) " +
           "ORDER BY pi.createdAt DESC")
    Page<PlatformInvoice> findWithFilters(
            @Param("status") PlatformInvoiceStatus status,
            @Param("type") PlatformInvoiceType type,
            @Param("orgId") UUID orgId,
            Pageable pageable);

    @Query(value = "SELECT MAX(CAST(SUBSTRING(invoice_number, 5) AS UNSIGNED)) FROM platform_invoices",
           nativeQuery = true)
    Long getMaxInvoiceSequence();

    @Query(value = "SELECT YEAR(paid_at) as yr, MONTH(paid_at) as mo, COALESCE(SUM(total_amount), 0) as revenue " +
           "FROM platform_invoices WHERE status = 'PAID' AND is_deleted = false AND paid_at >= :since " +
           "GROUP BY YEAR(paid_at), MONTH(paid_at) ORDER BY yr, mo",
           nativeQuery = true)
    List<Object[]> monthlyRevenueSince(@Param("since") LocalDateTime since);
}
