package com.construction.erp.saas.service;

import com.construction.erp.organization.entity.Organization;
import com.construction.erp.organization.repository.OrganizationRepository;
import com.construction.erp.saas.dto.PlatformBillingDTOs.*;
import com.construction.erp.saas.entity.PlatformInvoice;
import com.construction.erp.saas.entity.PlatformInvoiceItem;
import com.construction.erp.saas.entity.PlatformPayment;
import com.construction.erp.saas.enums.BillingPeriod;
import com.construction.erp.saas.enums.PlatformInvoiceStatus;
import com.construction.erp.saas.enums.PlatformInvoiceType;
import com.construction.erp.saas.repository.PlatformInvoiceRepository;
// import com.construction.erp.saas.repository.PlatformPaymentRepository;
import com.construction.erp.notification.service.EmailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Platform-level billing service for SaaS subscription management.
 * Handles invoice generation for new subscriptions, renewals, plan changes,
 * cancellations, payment recording, and invoice delivery.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class PlatformBillingService {

    private final PlatformInvoiceRepository invoiceRepository;
    /**
     * Payment recording functionality - Planned for future release
     * Will track payments received from organizations for their subscriptions
     * Integration with payment gateways (Stripe, PayPal, local banks) pending
     */
    // private final PlatformPaymentRepository paymentRepository;
    private final OrganizationRepository organizationRepository;
    private final EmailService emailService;

    // ── Plan Pricing (RM/month) ──
    private static final Map<String, BigDecimal> PLAN_PRICES = Map.of(
            "FREE", BigDecimal.ZERO,
            "BASIC", new BigDecimal("299.00"),
            "PREMIUM", new BigDecimal("799.00"),
            "ENTERPRISE", new BigDecimal("1999.00")
    );

    private static final BigDecimal DEFAULT_TAX_RATE = new BigDecimal("8.00"); // Malaysia SST 8%

    // ════════════════════════════════════════════════════════════
    // INVOICE GENERATION
    // ════════════════════════════════════════════════════════════

    /**
     * Generate invoice for a NEW subscription
     */
    @Transactional
    public InvoiceDetailResponse generateNewSubscriptionInvoice(UUID organizationId, String planName,
                                                                 BillingPeriod billingPeriod, String issuedBy) {
        Organization org = findOrg(organizationId);
        BigDecimal monthlyPrice = getPlanPrice(planName);

        PlatformInvoice invoice = createBaseInvoice(org, PlatformInvoiceType.NEW_SUBSCRIPTION, planName,
                null, billingPeriod, issuedBy);

        int months = getMonths(billingPeriod);
        BigDecimal totalPrice = monthlyPrice.multiply(BigDecimal.valueOf(months));

        PlatformInvoiceItem item = new PlatformInvoiceItem();
        item.setDescription(String.format("%s Plan — %s (%d month%s)",
                planName, billingPeriod.name(), months, months > 1 ? "s" : ""));
        item.setQuantity(months);
        item.setUnitPrice(monthlyPrice);
        item.setAmount(totalPrice);
        item.setItemType("SUBSCRIPTION");
        invoice.addItem(item);

        // Apply yearly discount (10%)
        if (billingPeriod == BillingPeriod.YEARLY) {
            BigDecimal discount = totalPrice.multiply(new BigDecimal("0.10")).setScale(2, RoundingMode.HALF_UP);
            invoice.setDiscountAmount(discount);

            PlatformInvoiceItem discountItem = new PlatformInvoiceItem();
            discountItem.setDescription("Annual subscription discount (10%)");
            discountItem.setQuantity(1);
            discountItem.setUnitPrice(discount.negate());
            discountItem.setAmount(discount.negate());
            discountItem.setItemType("DISCOUNT");
            invoice.addItem(discountItem);
        }

        invoice.recalculate();
        invoice.setStatus(PlatformInvoiceStatus.ISSUED);

        PlatformInvoice saved = invoiceRepository.save(invoice);
        log.info("Generated NEW_SUBSCRIPTION invoice {} for org {} — RM {}",
                saved.getInvoiceNumber(), org.getName(), saved.getTotalAmount());

        return toDetailResponse(saved);
    }

    /**
     * Generate invoice for subscription RENEWAL
     */
    @Transactional
    public InvoiceDetailResponse generateRenewalInvoice(UUID organizationId, String planName,
                                                         BillingPeriod billingPeriod, String issuedBy) {
        Organization org = findOrg(organizationId);
        BigDecimal monthlyPrice = getPlanPrice(planName);

        PlatformInvoice invoice = createBaseInvoice(org, PlatformInvoiceType.RENEWAL, planName,
                null, billingPeriod, issuedBy);

        int months = getMonths(billingPeriod);
        BigDecimal totalPrice = monthlyPrice.multiply(BigDecimal.valueOf(months));

        PlatformInvoiceItem item = new PlatformInvoiceItem();
        item.setDescription(String.format("%s Plan Renewal — %s", planName, billingPeriod.name()));
        item.setQuantity(months);
        item.setUnitPrice(monthlyPrice);
        item.setAmount(totalPrice);
        item.setItemType("SUBSCRIPTION");
        invoice.addItem(item);

        if (billingPeriod == BillingPeriod.YEARLY) {
            BigDecimal discount = totalPrice.multiply(new BigDecimal("0.10")).setScale(2, RoundingMode.HALF_UP);
            invoice.setDiscountAmount(discount);

            PlatformInvoiceItem discountItem = new PlatformInvoiceItem();
            discountItem.setDescription("Annual renewal discount (10%)");
            discountItem.setQuantity(1);
            discountItem.setUnitPrice(discount.negate());
            discountItem.setAmount(discount.negate());
            discountItem.setItemType("DISCOUNT");
            invoice.addItem(discountItem);
        }

        invoice.recalculate();
        invoice.setStatus(PlatformInvoiceStatus.ISSUED);

        PlatformInvoice saved = invoiceRepository.save(invoice);
        log.info("Generated RENEWAL invoice {} for org {} — RM {}",
                saved.getInvoiceNumber(), org.getName(), saved.getTotalAmount());

        return toDetailResponse(saved);
    }

    /**
     * Generate invoice for PLAN CHANGE (upgrade/downgrade) with proration
     */
    @Transactional
    public InvoiceDetailResponse generatePlanChangeInvoice(UUID organizationId, String newPlan,
                                                            String oldPlan, BillingPeriod billingPeriod,
                                                            String issuedBy) {
        Organization org = findOrg(organizationId);
        BigDecimal newPrice = getPlanPrice(newPlan);
        BigDecimal oldPrice = getPlanPrice(oldPlan);

        PlatformInvoice invoice = createBaseInvoice(org, PlatformInvoiceType.PLAN_CHANGE, newPlan,
                oldPlan, billingPeriod, issuedBy);

        int months = getMonths(billingPeriod);

        // Calculate proration — remaining days in current period
        LocalDate periodStart = invoice.getPeriodStart();
        LocalDate periodEnd = invoice.getPeriodEnd();
        long totalDays = ChronoUnit.DAYS.between(periodStart, periodEnd);
        long remainingDays = ChronoUnit.DAYS.between(LocalDate.now(), periodEnd);
        if (remainingDays < 0) remainingDays = 0;

        BigDecimal dailyRateOld = oldPrice.multiply(BigDecimal.valueOf(months))
                .divide(BigDecimal.valueOf(totalDays > 0 ? totalDays : 1), 4, RoundingMode.HALF_UP);
        BigDecimal dailyRateNew = newPrice.multiply(BigDecimal.valueOf(months))
                .divide(BigDecimal.valueOf(totalDays > 0 ? totalDays : 1), 4, RoundingMode.HALF_UP);

        BigDecimal creditForOld = dailyRateOld.multiply(BigDecimal.valueOf(remainingDays))
                .setScale(2, RoundingMode.HALF_UP);
        BigDecimal chargeForNew = dailyRateNew.multiply(BigDecimal.valueOf(remainingDays))
                .setScale(2, RoundingMode.HALF_UP);

        // Credit for unused old plan
        PlatformInvoiceItem creditItem = new PlatformInvoiceItem();
        creditItem.setDescription(String.format("Credit: Unused %s Plan (%d days remaining)", oldPlan, remainingDays));
        creditItem.setQuantity(1);
        creditItem.setUnitPrice(creditForOld.negate());
        creditItem.setAmount(creditForOld.negate());
        creditItem.setItemType("CREDIT");
        invoice.addItem(creditItem);

        // Charge for new plan
        PlatformInvoiceItem chargeItem = new PlatformInvoiceItem();
        chargeItem.setDescription(String.format("Charge: %s Plan (%d days prorated)", newPlan, remainingDays));
        chargeItem.setQuantity(1);
        chargeItem.setUnitPrice(chargeForNew);
        chargeItem.setAmount(chargeForNew);
        chargeItem.setItemType("SUBSCRIPTION");
        invoice.addItem(chargeItem);

        invoice.recalculate();
        invoice.setStatus(PlatformInvoiceStatus.ISSUED);

        PlatformInvoice saved = invoiceRepository.save(invoice);
        log.info("Generated PLAN_CHANGE invoice {} ({} → {}) for org {} — RM {}",
                saved.getInvoiceNumber(), oldPlan, newPlan, org.getName(), saved.getTotalAmount());

        return toDetailResponse(saved);
    }

    /**
     * Generate CANCELLATION credit note
     */
    @Transactional
    public InvoiceDetailResponse generateCancellationInvoice(UUID organizationId, String currentPlan,
                                                              BillingPeriod billingPeriod, String issuedBy) {
        Organization org = findOrg(organizationId);
        BigDecimal monthlyPrice = getPlanPrice(currentPlan);

        PlatformInvoice invoice = createBaseInvoice(org, PlatformInvoiceType.CANCELLATION, currentPlan,
                null, billingPeriod, issuedBy);

        // Calculate remaining unused days
        LocalDate periodEnd = invoice.getPeriodEnd();
        long remainingDays = ChronoUnit.DAYS.between(LocalDate.now(), periodEnd);
        if (remainingDays < 0) remainingDays = 0;

        int months = getMonths(billingPeriod);
        long totalDays = ChronoUnit.DAYS.between(invoice.getPeriodStart(), periodEnd);
        BigDecimal dailyRate = monthlyPrice.multiply(BigDecimal.valueOf(months))
                .divide(BigDecimal.valueOf(totalDays > 0 ? totalDays : 1), 4, RoundingMode.HALF_UP);
        BigDecimal creditAmount = dailyRate.multiply(BigDecimal.valueOf(remainingDays))
                .setScale(2, RoundingMode.HALF_UP);

        PlatformInvoiceItem item = new PlatformInvoiceItem();
        item.setDescription(String.format("Cancellation Credit: %s Plan (%d unused days)", currentPlan, remainingDays));
        item.setQuantity(1);
        item.setUnitPrice(creditAmount.negate());
        item.setAmount(creditAmount.negate());
        item.setItemType("CREDIT");
        invoice.addItem(item);

        invoice.recalculate();
        invoice.setStatus(PlatformInvoiceStatus.ISSUED);
        invoice.setNotes("Subscription cancelled. Credit note for unused period.");

        PlatformInvoice saved = invoiceRepository.save(invoice);
        log.info("Generated CANCELLATION credit note {} for org {} — RM {}",
                saved.getInvoiceNumber(), org.getName(), saved.getTotalAmount());

        return toDetailResponse(saved);
    }

    /**
     * Create a manual/custom invoice (adjustment, one-off charge etc.)
     */
    @Transactional
    public InvoiceDetailResponse createManualInvoice(CreateManualInvoiceRequest request, String issuedBy) {
        Organization org = findOrg(request.getOrganizationId());

        BillingPeriod period = request.getBillingPeriod() != null ? request.getBillingPeriod() : BillingPeriod.MONTHLY;

        PlatformInvoice invoice = createBaseInvoice(org, request.getInvoiceType(), request.getPlanName(),
                null, period, issuedBy);

        if (request.getPeriodStart() != null) invoice.setPeriodStart(request.getPeriodStart());
        if (request.getPeriodEnd() != null) invoice.setPeriodEnd(request.getPeriodEnd());
        if (request.getDiscountAmount() != null) invoice.setDiscountAmount(request.getDiscountAmount());
        if (request.getNotes() != null) invoice.setNotes(request.getNotes());

        if (request.getItems() != null) {
            for (InvoiceItemRequest itemReq : request.getItems()) {
                PlatformInvoiceItem item = new PlatformInvoiceItem();
                item.setDescription(itemReq.getDescription());
                item.setQuantity(itemReq.getQuantity());
                item.setUnitPrice(itemReq.getUnitPrice());
                item.setAmount(itemReq.getUnitPrice().multiply(BigDecimal.valueOf(itemReq.getQuantity())));
                item.setItemType("CUSTOM");
                invoice.addItem(item);
            }
        }

        invoice.recalculate();
        invoice.setStatus(PlatformInvoiceStatus.DRAFT);

        PlatformInvoice saved = invoiceRepository.save(invoice);
        log.info("Created manual invoice {} for org {}", saved.getInvoiceNumber(), org.getName());

        return toDetailResponse(saved);
    }

    // ════════════════════════════════════════════════════════════
    // PAYMENT MANAGEMENT
    // ════════════════════════════════════════════════════════════

    /**
     * Record a payment against an invoice
     */
    @Transactional
    public InvoiceDetailResponse recordPayment(UUID invoiceId, RecordPaymentRequest request, String recordedBy) {
        PlatformInvoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new IllegalArgumentException("Invoice not found: " + invoiceId));

        if (invoice.getStatus() == PlatformInvoiceStatus.PAID) {
            throw new IllegalStateException("Invoice is already fully paid");
        }
        if (invoice.getStatus() == PlatformInvoiceStatus.CANCELLED ||
            invoice.getStatus() == PlatformInvoiceStatus.VOID) {
            throw new IllegalStateException("Cannot record payment on a " + invoice.getStatus() + " invoice");
        }

        PlatformPayment payment = new PlatformPayment();
        payment.setInvoice(invoice);
        payment.setAmount(request.getAmount());
        payment.setPaymentMethod(request.getPaymentMethod() != null ? request.getPaymentMethod() : "BANK_TRANSFER");
        payment.setPaymentRef(request.getPaymentRef());
        payment.setPaymentDate(LocalDateTime.now());
        payment.setNotes(request.getNotes());
        payment.setTenantId(invoice.getTenantId());
        payment.setId(UUID.randomUUID());
        payment.setVersion(0L);

        invoice.getPayments().add(payment);

        // Check if fully paid
        BigDecimal totalPaid = invoice.getPayments().stream()
                .map(PlatformPayment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        if (totalPaid.compareTo(invoice.getTotalAmount().abs()) >= 0) {
            invoice.setStatus(PlatformInvoiceStatus.PAID);
            invoice.setPaidAt(LocalDateTime.now());
            invoice.setPaymentMethod(request.getPaymentMethod());
            invoice.setPaymentRef(request.getPaymentRef());
            log.info("Invoice {} fully paid — RM {}", invoice.getInvoiceNumber(), totalPaid);
        }

        PlatformInvoice saved = invoiceRepository.save(invoice);
        return toDetailResponse(saved);
    }

    // ════════════════════════════════════════════════════════════
    // STATUS MANAGEMENT
    // ════════════════════════════════════════════════════════════

    @Transactional
    public InvoiceDetailResponse updateInvoiceStatus(UUID invoiceId, UpdateInvoiceStatusRequest request) {
        PlatformInvoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new IllegalArgumentException("Invoice not found"));

        invoice.setStatus(request.getStatus());
        if (request.getAdminNotes() != null) {
            invoice.setAdminNotes(request.getAdminNotes());
        }
        if (request.getStatus() == PlatformInvoiceStatus.PAID && invoice.getPaidAt() == null) {
            invoice.setPaidAt(LocalDateTime.now());
        }

        PlatformInvoice saved = invoiceRepository.save(invoice);
        log.info("Invoice {} status updated to {}", saved.getInvoiceNumber(), request.getStatus());
        return toDetailResponse(saved);
    }

    /**
     * Mark overdue invoices automatically
     */
    @Transactional
    public int markOverdueInvoices() {
        List<PlatformInvoice> overdue = invoiceRepository.findOverdueInvoices(LocalDate.now());
        for (PlatformInvoice inv : overdue) {
            if (inv.getStatus() == PlatformInvoiceStatus.ISSUED || inv.getStatus() == PlatformInvoiceStatus.SENT) {
                inv.setStatus(PlatformInvoiceStatus.OVERDUE);
                invoiceRepository.save(inv);
                log.warn("Invoice {} marked OVERDUE (due: {})", inv.getInvoiceNumber(), inv.getDueDate());
            }
        }
        return overdue.size();
    }

    // ════════════════════════════════════════════════════════════
    // INVOICE DELIVERY
    // ════════════════════════════════════════════════════════════

    /**
     * Send invoice to organization admin via email
     */
    @Transactional
    public void sendInvoiceToOrg(UUID invoiceId) {
        PlatformInvoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new IllegalArgumentException("Invoice not found"));

        String toEmail = invoice.getOrgEmail();
        if (toEmail == null || toEmail.isBlank()) {
            throw new IllegalStateException("No email address for organization on this invoice");
        }

        String subject = String.format("Invoice %s — %s | ConstructionERP",
                invoice.getInvoiceNumber(), invoice.getOrgName());

        String body = buildInvoiceEmailHtml(invoice);

        emailService.sendEmail(toEmail, subject, body);

        if (invoice.getStatus() == PlatformInvoiceStatus.ISSUED) {
            invoice.setStatus(PlatformInvoiceStatus.SENT);
            invoiceRepository.save(invoice);
        }

        log.info("Invoice {} sent to {}", invoice.getInvoiceNumber(), toEmail);
    }

    // ════════════════════════════════════════════════════════════
    // QUERIES & STATISTICS
    // ════════════════════════════════════════════════════════════

    public Page<InvoiceSummaryResponse> getInvoices(PlatformInvoiceStatus status,
                                                     PlatformInvoiceType type,
                                                     UUID orgId,
                                                     int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<PlatformInvoice> invoices = invoiceRepository.findWithFilters(status, type, orgId, pageable);
        return invoices.map(this::toSummaryResponse);
    }

    public InvoiceDetailResponse getInvoiceDetail(UUID invoiceId) {
        PlatformInvoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new IllegalArgumentException("Invoice not found"));
        return toDetailResponse(invoice);
    }

    public InvoiceDetailResponse getInvoiceByNumber(String invoiceNumber) {
        PlatformInvoice invoice = invoiceRepository.findByInvoiceNumber(invoiceNumber)
                .orElseThrow(() -> new IllegalArgumentException("Invoice not found: " + invoiceNumber));
        return toDetailResponse(invoice);
    }

    public List<InvoiceSummaryResponse> getOrgInvoices(UUID organizationId) {
        return invoiceRepository.findByOrganizationIdAndIsDeletedFalse(organizationId)
                .stream()
                .map(this::toSummaryResponse)
                .collect(Collectors.toList());
    }

    public BillingStatsResponse getBillingStats() {
        LocalDateTime monthStart = YearMonth.now().atDay(1).atStartOfDay();
        LocalDateTime monthEnd = YearMonth.now().atEndOfMonth().atTime(23, 59, 59);

        BigDecimal totalRevenue = invoiceRepository.totalRevenue();
        BigDecimal monthlyRevenue = invoiceRepository.sumRevenueByPeriod(monthStart, monthEnd);
        BigDecimal outstanding = invoiceRepository.sumOutstandingAmount();
        long overdueCount = invoiceRepository.countOverdue();
        long invoicesThisMonth = invoiceRepository.countByPeriod(monthStart, monthEnd);
        long totalInvoices = invoiceRepository.count();

        List<Object[]> typeCounts = invoiceRepository.countByInvoiceType();
        List<TypeCountEntry> typeEntries = typeCounts.stream()
                .map(row -> TypeCountEntry.builder()
                        .type(row[0].toString())
                        .count(((Number) row[1]).longValue())
                        .build())
                .collect(Collectors.toList());

        return BillingStatsResponse.builder()
                .totalRevenue(totalRevenue)
                .monthlyRevenue(monthlyRevenue)
                .outstandingAmount(outstanding)
                .overdueCount(overdueCount)
                .invoicesThisMonth(invoicesThisMonth)
                .totalInvoices(totalInvoices)
                .invoicesByType(typeEntries)
                .build();
    }

    /**
     * Monthly revenue trend for the last N months.
     */
    public List<MonthlyRevenueEntry> getRevenueTrend(int months) {
        String[] MON = {"Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"};
        LocalDateTime since = YearMonth.now().minusMonths(months - 1).atDay(1).atStartOfDay();
        List<Object[]> rows = invoiceRepository.monthlyRevenueSince(since);

        // Build a map of year-month → revenue from DB results
        java.util.Map<String, BigDecimal> map = new java.util.LinkedHashMap<>();
        for (Object[] row : rows) {
            int yr = ((Number) row[0]).intValue();
            int mo = ((Number) row[1]).intValue();
            map.put(yr + "-" + mo, (BigDecimal) row[2]);
        }

        // Fill all months in the range (so months with 0 revenue still appear)
        List<MonthlyRevenueEntry> result = new java.util.ArrayList<>();
        YearMonth cursor = YearMonth.now().minusMonths(months - 1);
        for (int i = 0; i < months; i++) {
            String key = cursor.getYear() + "-" + cursor.getMonthValue();
            result.add(MonthlyRevenueEntry.builder()
                    .year(cursor.getYear())
                    .month(cursor.getMonthValue())
                    .label(MON[cursor.getMonthValue() - 1])
                    .revenue(map.getOrDefault(key, BigDecimal.ZERO))
                    .build());
            cursor = cursor.plusMonths(1);
        }
        return result;
    }

    // ════════════════════════════════════════════════════════════
    // PRIVATE HELPERS
    // ════════════════════════════════════════════════════════════

    private Organization findOrg(UUID orgId) {
        return organizationRepository.findById(orgId)
                .orElseThrow(() -> new IllegalArgumentException("Organization not found: " + orgId));
    }

    private BigDecimal getPlanPrice(String planName) {
        if (planName == null) return BigDecimal.ZERO;
        return PLAN_PRICES.getOrDefault(planName.toUpperCase(), BigDecimal.ZERO);
    }

    private int getMonths(BillingPeriod period) {
        return switch (period) {
            case MONTHLY -> 1;
            case QUARTERLY -> 3;
            case YEARLY -> 12;
        };
    }

    private String generateInvoiceNumber() {
        Long maxSeq = invoiceRepository.getMaxInvoiceSequence();
        long next = (maxSeq != null ? maxSeq : 0) + 1;
        return String.format("INV-%s-%04d",
                YearMonth.now().toString().replace("-", ""),
                next);
    }

    private PlatformInvoice createBaseInvoice(Organization org, PlatformInvoiceType type,
                                               String planName, String previousPlan,
                                               BillingPeriod billingPeriod, String issuedBy) {
        PlatformInvoice invoice = new PlatformInvoice();
        invoice.setId(UUID.randomUUID());
        invoice.setVersion(0L);
        invoice.setTenantId(org.getTenantId() != null ? org.getTenantId() : org.getId());
        invoice.setInvoiceNumber(generateInvoiceNumber());
        invoice.setOrganizationId(org.getId());
        invoice.setInvoiceType(type);
        invoice.setStatus(PlatformInvoiceStatus.DRAFT);
        invoice.setPlanName(planName);
        invoice.setPreviousPlan(previousPlan);
        invoice.setBillingPeriod(billingPeriod);
        invoice.setTaxRate(DEFAULT_TAX_RATE);
        invoice.setDiscountAmount(BigDecimal.ZERO);
        invoice.setIssuedBy(issuedBy);

        // Period defaults
        LocalDate today = LocalDate.now();
        int months = getMonths(billingPeriod);
        invoice.setPeriodStart(today);
        invoice.setPeriodEnd(today.plusMonths(months));
        invoice.setDueDate(today.plusDays(30));

        // Snapshot org info
        invoice.setOrgName(org.getName());
        invoice.setOrgEmail(org.getEmail());
        invoice.setOrgAddress(org.getAddress());
        invoice.setOrgCountry(org.getCountry() != null ? org.getCountry().name() : null);
        invoice.setOrgSsmNumber(org.getBusinessRegistrationNumber());

        return invoice;
    }

    private String buildInvoiceEmailHtml(PlatformInvoice invoice) {
        StringBuilder sb = new StringBuilder();
        sb.append("<html><body style='font-family:Arial,sans-serif;color:#333;max-width:700px;margin:auto;'>");
        sb.append("<div style='background:#1976d2;color:white;padding:24px;border-radius:8px 8px 0 0;'>");
        sb.append("<h1 style='margin:0;font-size:24px;'>ConstructionERP</h1>");
        sb.append("<p style='margin:4px 0 0;opacity:0.9;'>Platform Invoice</p></div>");

        sb.append("<div style='padding:24px;border:1px solid #e0e0e0;border-top:none;border-radius:0 0 8px 8px;'>");

        // Invoice header
        sb.append("<table style='width:100%;margin-bottom:24px;'><tr>");
        sb.append("<td><strong>Invoice #:</strong> ").append(invoice.getInvoiceNumber()).append("<br/>");
        sb.append("<strong>Date:</strong> ").append(invoice.getCreatedAt() != null ?
                invoice.getCreatedAt().toLocalDate() : LocalDate.now()).append("<br/>");
        sb.append("<strong>Due Date:</strong> ").append(invoice.getDueDate()).append("</td>");
        sb.append("<td style='text-align:right;'><strong>").append(invoice.getOrgName()).append("</strong><br/>");
        if (invoice.getOrgAddress() != null) sb.append(invoice.getOrgAddress()).append("<br/>");
        if (invoice.getOrgSsmNumber() != null) sb.append("SSM: ").append(invoice.getOrgSsmNumber());
        sb.append("</td></tr></table>");

        // Type badge
        sb.append("<p style='display:inline-block;background:#e3f2fd;color:#1565c0;padding:4px 12px;border-radius:12px;font-size:13px;'>");
        sb.append(invoice.getInvoiceType().name().replace("_", " ")).append("</p>");

        // Items table
        sb.append("<table style='width:100%;border-collapse:collapse;margin:16px 0;'>");
        sb.append("<tr style='background:#f5f5f5;'>");
        sb.append("<th style='padding:10px;text-align:left;border-bottom:2px solid #ddd;'>Description</th>");
        sb.append("<th style='padding:10px;text-align:center;border-bottom:2px solid #ddd;'>Qty</th>");
        sb.append("<th style='padding:10px;text-align:right;border-bottom:2px solid #ddd;'>Unit Price</th>");
        sb.append("<th style='padding:10px;text-align:right;border-bottom:2px solid #ddd;'>Amount</th></tr>");

        if (invoice.getItems() != null) {
            for (PlatformInvoiceItem item : invoice.getItems()) {
                sb.append("<tr>");
                sb.append("<td style='padding:10px;border-bottom:1px solid #eee;'>").append(item.getDescription()).append("</td>");
                sb.append("<td style='padding:10px;text-align:center;border-bottom:1px solid #eee;'>").append(item.getQuantity()).append("</td>");
                sb.append("<td style='padding:10px;text-align:right;border-bottom:1px solid #eee;'>RM ").append(item.getUnitPrice()).append("</td>");
                sb.append("<td style='padding:10px;text-align:right;border-bottom:1px solid #eee;'>RM ").append(item.getAmount()).append("</td>");
                sb.append("</tr>");
            }
        }
        sb.append("</table>");

        // Totals
        sb.append("<table style='width:300px;margin-left:auto;'>");
        sb.append("<tr><td style='padding:6px;'>Subtotal</td><td style='padding:6px;text-align:right;'>RM ").append(invoice.getSubtotal()).append("</td></tr>");
        if (invoice.getDiscountAmount() != null && invoice.getDiscountAmount().compareTo(BigDecimal.ZERO) > 0) {
            sb.append("<tr><td style='padding:6px;'>Discount</td><td style='padding:6px;text-align:right;color:#4caf50;'>-RM ").append(invoice.getDiscountAmount()).append("</td></tr>");
        }
        sb.append("<tr><td style='padding:6px;'>SST (").append(invoice.getTaxRate()).append("%)</td><td style='padding:6px;text-align:right;'>RM ").append(invoice.getTaxAmount()).append("</td></tr>");
        sb.append("<tr style='font-weight:bold;font-size:18px;border-top:2px solid #333;'>");
        sb.append("<td style='padding:10px;'>Total</td><td style='padding:10px;text-align:right;'>RM ").append(invoice.getTotalAmount()).append("</td></tr>");
        sb.append("</table>");

        // Payment info
        sb.append("<div style='background:#f5f5f5;padding:16px;border-radius:8px;margin-top:24px;'>");
        sb.append("<h3 style='margin:0 0 8px;'>Payment Information</h3>");
        sb.append("<p style='margin:4px 0;'>Bank: <strong>Maybank</strong></p>");
        sb.append("<p style='margin:4px 0;'>Account: <strong>5123-4567-8901</strong></p>");
        sb.append("<p style='margin:4px 0;'>Reference: <strong>").append(invoice.getInvoiceNumber()).append("</strong></p>");
        sb.append("</div>");

        if (invoice.getNotes() != null && !invoice.getNotes().isBlank()) {
            sb.append("<p style='margin-top:16px;color:#666;font-size:13px;'><em>Note: ").append(invoice.getNotes()).append("</em></p>");
        }

        sb.append("<p style='margin-top:24px;font-size:12px;color:#999;text-align:center;'>This is a computer-generated invoice.</p>");
        sb.append("</div></body></html>");

        return sb.toString();
    }

    // ── DTO Mappers ──

    private InvoiceSummaryResponse toSummaryResponse(PlatformInvoice invoice) {
        return InvoiceSummaryResponse.builder()
                .id(invoice.getId())
                .invoiceNumber(invoice.getInvoiceNumber())
                .orgName(invoice.getOrgName())
                .orgEmail(invoice.getOrgEmail())
                .invoiceType(invoice.getInvoiceType())
                .status(invoice.getStatus())
                .planName(invoice.getPlanName())
                .billingPeriod(invoice.getBillingPeriod())
                .totalAmount(invoice.getTotalAmount())
                .dueDate(invoice.getDueDate())
                .paidAt(invoice.getPaidAt())
                .createdAt(invoice.getCreatedAt())
                .build();
    }

    private InvoiceDetailResponse toDetailResponse(PlatformInvoice invoice) {
        List<InvoiceItemResponse> items = invoice.getItems() != null ?
                invoice.getItems().stream().map(item ->
                        InvoiceItemResponse.builder()
                                .id(item.getId())
                                .description(item.getDescription())
                                .quantity(item.getQuantity())
                                .unitPrice(item.getUnitPrice())
                                .amount(item.getAmount())
                                .itemType(item.getItemType())
                                .build()
                ).collect(Collectors.toList()) : List.of();

        List<PaymentResponse> payments = invoice.getPayments() != null ?
                invoice.getPayments().stream().map(p ->
                        PaymentResponse.builder()
                                .id(p.getId())
                                .amount(p.getAmount())
                                .paymentMethod(p.getPaymentMethod())
                                .paymentRef(p.getPaymentRef())
                                .paymentDate(p.getPaymentDate())
                                .notes(p.getNotes())
                                .build()
                ).collect(Collectors.toList()) : List.of();

        return InvoiceDetailResponse.builder()
                .id(invoice.getId())
                .invoiceNumber(invoice.getInvoiceNumber())
                .organizationId(invoice.getOrganizationId())
                .invoiceType(invoice.getInvoiceType())
                .status(invoice.getStatus())
                .planName(invoice.getPlanName())
                .previousPlan(invoice.getPreviousPlan())
                .billingPeriod(invoice.getBillingPeriod())
                .periodStart(invoice.getPeriodStart())
                .periodEnd(invoice.getPeriodEnd())
                .subtotal(invoice.getSubtotal())
                .taxRate(invoice.getTaxRate())
                .taxAmount(invoice.getTaxAmount())
                .discountAmount(invoice.getDiscountAmount())
                .totalAmount(invoice.getTotalAmount())
                .paymentMethod(invoice.getPaymentMethod())
                .paymentRef(invoice.getPaymentRef())
                .paidAt(invoice.getPaidAt())
                .dueDate(invoice.getDueDate())
                .orgName(invoice.getOrgName())
                .orgEmail(invoice.getOrgEmail())
                .orgAddress(invoice.getOrgAddress())
                .orgCountry(invoice.getOrgCountry())
                .orgSsmNumber(invoice.getOrgSsmNumber())
                .notes(invoice.getNotes())
                .adminNotes(invoice.getAdminNotes())
                .issuedBy(invoice.getIssuedBy())
                .createdAt(invoice.getCreatedAt())
                .updatedAt(invoice.getUpdatedAt())
                .items(items)
                .payments(payments)
                .build();
    }
}
