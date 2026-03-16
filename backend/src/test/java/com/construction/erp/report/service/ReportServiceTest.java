package com.construction.erp.report.service;

import com.construction.erp.billing.entity.Billing;
import com.construction.erp.billing.entity.Invoice;
import com.construction.erp.billing.repository.BillingRepository;
import com.construction.erp.billing.repository.InvoiceRepository;
import com.construction.erp.project.repository.ProjectRepository;
import com.construction.erp.report.dto.ProfitabilityTrendResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Collections;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
public class ReportServiceTest {

    @Mock
    private InvoiceRepository invoiceRepository;

    @Mock
    private BillingRepository billingRepository;

    @Mock
    private ProjectRepository projectRepository;

    @InjectMocks
    private ReportService reportService;

    private UUID tenantId;

    @BeforeEach
    void setUp() {
        tenantId = UUID.randomUUID();
    }

    @Test
    void testGetProfitabilityTrend_Success() {
        // Mock Invoices
        Invoice invoice = new Invoice();
        invoice.setTotalAmount(new BigDecimal("10000"));

        // Mock Billings
        Billing billing = new Billing();
        billing.setGrandTotal(new BigDecimal("8000"));

        when(invoiceRepository.findByTenantIdAndInvoiceDateBetween(eq(tenantId), any(), any()))
                .thenReturn(Collections.singletonList(invoice));
        when(billingRepository.findByTenantIdAndBillingDateBetween(eq(tenantId), any(), any()))
                .thenReturn(Collections.singletonList(billing));

        List<ProfitabilityTrendResponse> trends = reportService.getProfitabilityTrend(tenantId, null);

        assertNotNull(trends);
        assertEquals(6, trends.size());

        // Check latest month (index 5)
        ProfitabilityTrendResponse latest = trends.get(5);
        assertEquals(new BigDecimal("10000"), latest.getRevenue());
        assertEquals(new BigDecimal("8000"), latest.getCost());
        assertEquals(new BigDecimal("2000"), latest.getProfit());
        assertEquals(20.0, latest.getMargin());
    }
}
