package com.construction.erp.saas.repository;

import com.construction.erp.saas.entity.PlatformPayment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface PlatformPaymentRepository extends JpaRepository<PlatformPayment, UUID> {

    List<PlatformPayment> findByInvoiceIdOrderByPaymentDateDesc(UUID invoiceId);
}
