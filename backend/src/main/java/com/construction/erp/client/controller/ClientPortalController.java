package com.construction.erp.client.controller;

import com.construction.erp.auth.enums.Capability;
import com.construction.erp.billing.dto.InvoiceResponse;
import com.construction.erp.billing.service.InvoiceService;
import com.construction.erp.milestone.dto.MilestoneResponse;
import com.construction.erp.milestone.service.MilestoneService;
import com.construction.erp.project.dto.ProjectResponse;
import com.construction.erp.project.service.ProjectService;
import com.construction.erp.security.annotation.RequireCapability;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

/**
 * CLIENT_USER Portal Controller
 * External visibility - clients view their projects, milestones, invoices
 */
@RestController
@RequestMapping("/api/client")
@RequiredArgsConstructor
public class ClientPortalController {

    private final ProjectService projectService;
    private final MilestoneService milestoneService;
    private final InvoiceService invoiceService;

    /**
     * Get all projects for client
     * Client sees only their contracted projects
     */
    @GetMapping("/projects")
    @RequireCapability(Capability.PROJECT_VIEW_EXTERNAL)
    public ResponseEntity<List<ProjectResponse>> getClientProjects() {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        com.construction.erp.auth.security.UserPrincipal principal = (com.construction.erp.auth.security.UserPrincipal) 
                org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        
        // Get projects for client's organization
        return ResponseEntity.ok(projectService.getProjectsByClient(tenantId, principal.getId()));
    }

    /**
     * Get specific project details
     */
    @GetMapping("/projects/{id}")
    @RequireCapability(value = Capability.PROJECT_VIEW_EXTERNAL, resourceId = "id", resourceType = "PROJECT")
    public ResponseEntity<ProjectResponse> getProjectById(@PathVariable("id") UUID id) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(projectService.getProjectById(tenantId, id));
    }

    /**
     * Get milestones for a project
     */
    @GetMapping("/projects/{projectId}/milestones")
    @RequireCapability(value = Capability.MILESTONE_VIEW, resourceId = "projectId", resourceType = "PROJECT")
    public ResponseEntity<List<MilestoneResponse>> getProjectMilestones(@PathVariable("projectId") UUID projectId) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(milestoneService.getMilestonesByProject(tenantId, projectId));
    }

    /**
     * Get all invoices for client (already implemented in InvoiceController)
     * Redirected here for clarity
     */
    @GetMapping("/invoices")
    @RequireCapability(Capability.INVOICE_VIEW_SUMMARY)
    public ResponseEntity<List<InvoiceResponse>> getClientInvoices() {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        com.construction.erp.auth.security.UserPrincipal principal = (com.construction.erp.auth.security.UserPrincipal) 
                org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        
        return ResponseEntity.ok(invoiceService.getInvoicesByClient(tenantId, principal.getId()));
    }

    /**
     * Get invoice details
     */
    @GetMapping("/invoices/{id}")
    @RequireCapability(value = Capability.INVOICE_VIEW_SUMMARY, resourceId = "id", resourceType = "INVOICE")
    public ResponseEntity<InvoiceResponse> getInvoiceById(@PathVariable("id") UUID id) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        return ResponseEntity.ok(invoiceService.getInvoiceById(tenantId, id));
    }

    /**
     * Record payment for invoice (already in InvoiceController)
     * Payment endpoint: POST /api/client/invoices/{id}/payment
     */

    /**
     * Get project progress reports
     */
    @GetMapping("/projects/{projectId}/progress")
    @RequireCapability(value = Capability.PROJECT_VIEW_EXTERNAL, resourceId = "projectId", resourceType = "PROJECT")
    public ResponseEntity<com.construction.erp.client.dto.ProjectProgressResponse> getProjectProgress(
            @PathVariable("projectId") UUID projectId) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        
        ProjectResponse project = projectService.getProjectById(tenantId, projectId);
        List<MilestoneResponse> milestones = milestoneService.getMilestonesByProject(tenantId, projectId);
        
        // Calculate overall progress
        int totalMilestones = milestones.size();
        long completedMilestones = milestones.stream()
                .filter(m -> "COMPLETED".equals(m.getStatus().name()))
                .count();
        
        int overallProgress = totalMilestones > 0 
                ? (int) ((completedMilestones * 100) / totalMilestones) 
                : 0;
        
        return ResponseEntity.ok(com.construction.erp.client.dto.ProjectProgressResponse.builder()
                .projectId(projectId)
                .projectName(project.getName())
                .status(project.getStatus().name())
                .totalMilestones(totalMilestones)
                .completedMilestones((int) completedMilestones)
                .overallProgress(overallProgress)
                .milestones(milestones)
                .build());
    }

    /**
     * Get financial summary for client's projects
     */
    @GetMapping("/financial-summary")
    @RequireCapability(Capability.INVOICE_VIEW_SUMMARY)
    public ResponseEntity<com.construction.erp.client.dto.ClientFinancialSummary> getFinancialSummary() {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        com.construction.erp.auth.security.UserPrincipal principal = (com.construction.erp.auth.security.UserPrincipal) 
                org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        
        List<InvoiceResponse> invoices = invoiceService.getInvoicesByClient(tenantId, principal.getId());
        
        BigDecimal totalInvoiced = invoices.stream()
                .map(InvoiceResponse::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        BigDecimal totalPaid = invoices.stream()
                .map(InvoiceResponse::getAmountPaid)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        BigDecimal outstanding = totalInvoiced.subtract(totalPaid);
        
        return ResponseEntity.ok(com.construction.erp.client.dto.ClientFinancialSummary.builder()
                .totalInvoiced(totalInvoiced)
                .totalPaid(totalPaid)
                .outstandingBalance(outstanding)
                .invoiceCount(invoices.size())
                .build());
    }
}
