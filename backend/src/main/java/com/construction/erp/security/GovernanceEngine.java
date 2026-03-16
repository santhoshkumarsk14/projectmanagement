package com.construction.erp.security;

import com.construction.erp.audit.entity.AuditLog;
import com.construction.erp.audit.enums.AuditActionType;
import com.construction.erp.audit.repository.AuditRepository;
import com.construction.erp.auth.enums.Capability;
import com.construction.erp.auth.service.CapabilityCacheService;
import com.construction.erp.budget.entity.Budget;
import com.construction.erp.budget.repository.BudgetRepository;
import com.construction.erp.budget.entity.BudgetModificationRequest;
import com.construction.erp.budget.repository.BudgetModificationRepository;
import com.construction.erp.billing.entity.Invoice;
import com.construction.erp.billing.repository.InvoiceRepository;
import com.construction.erp.project.entity.Project;
import com.construction.erp.project.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Set;
import java.util.UUID;

/**
 * The single source of truth for authorization decisions.
 * Enforces Capability, Tenant Match, Ownership, and State Transitions.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class GovernanceEngine {

    private final CapabilityCacheService capabilityCacheService;
    private final ProjectRepository projectRepository;
    private final BudgetRepository budgetRepository;
    private final BudgetModificationRepository budgetModificationRepository;
    private final InvoiceRepository invoiceRepository;
    private final AuditRepository auditRepository; // Legacy audit repository being reused for logs

    /**
     * Enforce capabilities and ownership.
     */
    public void enforce(Capability requiredCapability, UUID resourceId, String resourceType) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not authenticated");
        }

        com.construction.erp.auth.security.UserPrincipal principal = (com.construction.erp.auth.security.UserPrincipal) auth
                .getPrincipal();
        UUID userId = principal.getId();
        UUID tenantId = principal.getTenantId();

        // 1. Capability Check - Is the capability assigned to the user?
        validateCapability(requiredCapability, userId);

        // If this is a resource-level capability, enforce ownership & tenant
        // constraints
        if (resourceId != null && resourceType != null && !resourceType.isBlank()) {
            enforceResource(requiredCapability, resourceId, resourceType, userId, tenantId, principal.getUsername());
        } else {
            // General capability check passed. Log generic audit.
            logAudit(requiredCapability.getValue(), "PLATFORM", null, principal.getUsername(), tenantId);
        }
    }

    private void validateCapability(Capability requiredCapability, UUID userId) {
        Set<Capability> capabilities = capabilityCacheService.getUserCapabilities(userId);
        if (!capabilities.contains(requiredCapability)) {
            log.warn("Access Denied: User {} lacks capability {}", userId, requiredCapability.getValue());
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Missing capability: " + requiredCapability.getValue());
        }
    }

    private void enforceResource(Capability capability, UUID resourceId, String resourceType, UUID userId,
            UUID tenantId, String email) {
        log.debug("Enforcing resource {} of type {} for capability {}", resourceId, resourceType, capability);

        if ("PROJECT".equalsIgnoreCase(resourceType)) {
            Project project = projectRepository.findById(resourceId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found"));

            // 2. Tenant Isolation
            if (!project.getTenantId().equals(tenantId)) {
                log.warn("Tenant mismatch for project {}", resourceId);
                // Return 404 to hide the existence of the resource
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found");
            }

            // 3. Ownership / Role Context Enforcements
            enforceProjectOwnership(project, capability, userId);

            // 4. Log the action
            logAudit(capability.getValue(), "PROJECT", resourceId, email, tenantId);
        } else if ("BUDGET".equalsIgnoreCase(resourceType)) {
            Budget budget = budgetRepository.findById(resourceId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Budget not found"));

            if (!budget.getTenantId().equals(tenantId)) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Budget not found");
            }

            enforceBudgetOwnership(budget, capability, userId);
            logAudit(capability.getValue(), "BUDGET", resourceId, email, tenantId);
        } else if ("BUDGET_REQUEST".equalsIgnoreCase(resourceType)) {
            BudgetModificationRequest request = budgetModificationRepository.findById(resourceId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Budget request not found"));

            if (!request.getTenantId().equals(tenantId)) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Budget request not found");
            }

            // We could enforce ownership here, e.g., only PM of the assigned project can
            // view internal
            logAudit(capability.getValue(), "BUDGET_REQUEST", resourceId, email, tenantId);
        } else if ("INVOICE".equalsIgnoreCase(resourceType)) {
            Invoice invoice = invoiceRepository.findById(resourceId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Invoice not found"));

            if (!invoice.getTenantId().equals(tenantId)) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Invoice not found");
            }

            logAudit(capability.getValue(), "INVOICE", resourceId, email, tenantId);
        } else {
            // DEFAULT-DENY: Unrecognized resource types are blocked.
            // If a new resource type is added to the system, it MUST be registered
            // here with proper tenant isolation and ownership checks.
            log.error("ACCESS DENIED: Unhandled resource type '{}' for capability '{}' by user '{}'. " +
                    "This resource type must be added to GovernanceEngine.enforceResource() " +
                    "with proper tenant isolation checks before it can be accessed.",
                    resourceType, capability.getValue(), email);
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Access denied: resource type not configured for governance enforcement");
        }
    }

    private void enforceProjectOwnership(Project project, Capability capability, UUID userId) {
        // Specific capability constraints for PM/Supervisor access where they MUST own
        // the project
        boolean requiresOwnership = capability == Capability.PROJECT_VIEW_OPERATIONAL ||
                capability == Capability.TASK_CREATE ||
                capability == Capability.BUDGET_REQUEST_CREATE;

        if (requiresOwnership) {
            boolean isAssignedPm = userId.equals(project.getAssignedPmId());
            boolean isSupervisor = userId.equals(project.getSupervisorId());

            if (!isAssignedPm && !isSupervisor) {
                log.warn("User {} is not the assigned PM or Supervisor for Project {}", userId, project.getId());
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found");
            }
        }
    }

    private void enforceBudgetOwnership(Budget budget, Capability capability, UUID userId) {
        // Ex: Only the PM assigned to the budget's project can view internal budget
        if (capability == Capability.BUDGET_VIEW_INTERNAL) {
            Project p = projectRepository.findById(budget.getProjectId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found"));

            if (!userId.equals(p.getAssignedPmId())) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Budget not found");
            }
        }
    }

    private void logAudit(String capabilityValue, String entityType, UUID entityId, String email, UUID tenantId) {
        AuditLog logEntry = AuditLog.builder()
                .entityName(entityType)
                .entityId(entityId != null ? entityId : UUID.randomUUID()) // For non-entity events
                .capabilityUsed(capabilityValue)
                .actionType(AuditActionType.UPDATE) // Broad default, could refine based on capability
                .changedBy(email)
                .build();

        logEntry.setTenantId(tenantId);
        auditRepository.save(logEntry);
    }
}
