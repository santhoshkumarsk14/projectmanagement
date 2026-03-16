package com.construction.erp.billing.repository;

import com.construction.erp.billing.entity.BillingDetail;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface BillingDetailRepository extends JpaRepository<BillingDetail, UUID> {
    List<BillingDetail> findByBillingId(UUID billingId);
}
