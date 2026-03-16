package com.construction.erp.saas.dto;

import com.construction.erp.saas.enums.BillingPeriod;
import com.construction.erp.saas.enums.PlatformInvoiceStatus;
import com.construction.erp.saas.enums.PlatformInvoiceType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public class PlatformBillingDTOs {

    // ──────────────── RESPONSE DTOs ────────────────

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class InvoiceSummaryResponse {
        private UUID id;
        private String invoiceNumber;
        private String orgName;
        private String orgEmail;
        private PlatformInvoiceType invoiceType;
        private PlatformInvoiceStatus status;
        private String planName;
        private BillingPeriod billingPeriod;
        private BigDecimal totalAmount;
        private LocalDate dueDate;
        private LocalDateTime paidAt;
        private LocalDateTime createdAt;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class InvoiceDetailResponse {
        private UUID id;
        private String invoiceNumber;
        private UUID organizationId;
        private PlatformInvoiceType invoiceType;
        private PlatformInvoiceStatus status;
        private String planName;
        private String previousPlan;
        private BillingPeriod billingPeriod;
        private LocalDate periodStart;
        private LocalDate periodEnd;
        private BigDecimal subtotal;
        private BigDecimal taxRate;
        private BigDecimal taxAmount;
        private BigDecimal discountAmount;
        private BigDecimal totalAmount;
        private String paymentMethod;
        private String paymentRef;
        private LocalDateTime paidAt;
        private LocalDate dueDate;

        // Organization snapshot
        private String orgName;
        private String orgEmail;
        private String orgAddress;
        private String orgCountry;
        private String orgSsmNumber;

        private String notes;
        private String adminNotes;
        private String issuedBy;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;

        private List<InvoiceItemResponse> items;
        private List<PaymentResponse> payments;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class InvoiceItemResponse {
        private UUID id;
        private String description;
        private int quantity;
        private BigDecimal unitPrice;
        private BigDecimal amount;
        private String itemType;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class PaymentResponse {
        private UUID id;
        private BigDecimal amount;
        private String paymentMethod;
        private String paymentRef;
        private LocalDateTime paymentDate;
        private String notes;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class BillingStatsResponse {
        private BigDecimal totalRevenue;
        private BigDecimal monthlyRevenue;
        private BigDecimal outstandingAmount;
        private long overdueCount;
        private long invoicesThisMonth;
        private long totalInvoices;
        private List<TypeCountEntry> invoicesByType;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class TypeCountEntry {
        private String type;
        private long count;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class MonthlyRevenueEntry {
        private int year;
        private int month;
        private String label;       // e.g. "Jan", "Feb"
        private BigDecimal revenue;
    }

    // ──────────────── REQUEST DTOs ────────────────

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class RecordPaymentRequest {
        private BigDecimal amount;
        private String paymentMethod;
        private String paymentRef;
        private String notes;
    }

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class CreateManualInvoiceRequest {
        private UUID organizationId;
        private PlatformInvoiceType invoiceType;
        private String planName;
        private BillingPeriod billingPeriod;
        private LocalDate periodStart;
        private LocalDate periodEnd;
        private BigDecimal discountAmount;
        private String notes;
        private List<InvoiceItemRequest> items;
    }

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class InvoiceItemRequest {
        private String description;
        private int quantity;
        private BigDecimal unitPrice;
    }

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class UpdateInvoiceStatusRequest {
        private PlatformInvoiceStatus status;
        private String adminNotes;
    }

    @Data @NoArgsConstructor @AllArgsConstructor
    public static class GenerateInvoiceRequest {
        private UUID organizationId;
        private String planName;
        private String previousPlan;
        private BillingPeriod billingPeriod;
        private PlatformInvoiceType invoiceType;
    }
}
