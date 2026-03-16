package com.construction.erp.security;

import com.construction.erp.audit.repository.AuditRepository;
import com.construction.erp.auth.enums.Capability;
import com.construction.erp.auth.security.UserPrincipal;
import com.construction.erp.auth.service.CapabilityCacheService;
import com.construction.erp.billing.repository.InvoiceRepository;
import com.construction.erp.budget.entity.Budget;
import com.construction.erp.budget.repository.BudgetModificationRepository;
import com.construction.erp.budget.repository.BudgetRepository;
import com.construction.erp.project.entity.Project;
import com.construction.erp.project.repository.ProjectRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.server.ResponseStatusException;

import java.util.Collections;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class GovernanceEngineTest {

    @Mock
    private CapabilityCacheService capabilityCacheService;
    @Mock
    private ProjectRepository projectRepository;
    @Mock
    private BudgetRepository budgetRepository;
    @Mock
    private BudgetModificationRepository budgetModificationRepository;
    @Mock
    private InvoiceRepository invoiceRepository;
    @Mock
    private AuditRepository auditRepository;

    @InjectMocks
    private GovernanceEngine governanceEngine;

    private final UUID userId = UUID.randomUUID();
    private final UUID tenantId = UUID.randomUUID();
    private final UUID projectId = UUID.randomUUID();

    @BeforeEach
    void setUp() {
        com.construction.erp.auth.entity.User mockUser = com.construction.erp.auth.entity.User.builder()
                .email("test@test.com")
                .password("password")
                .enabled(true)
                .build();
        mockUser.setId(userId);
        mockUser.setTenantId(tenantId);
        UserPrincipal principal = new UserPrincipal(mockUser, Collections.emptyList());
        UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(principal, null,
                principal.getAuthorities());
        SecurityContextHolder.getContext().setAuthentication(auth);
    }

    @Test
    void enforce_MissingCapability_ThrowsForbidden() {
        when(capabilityCacheService.getUserCapabilities(userId)).thenReturn(Set.of());

        ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                () -> governanceEngine.enforce(Capability.PROJECT_CREATE, null, null));

        assertEquals(HttpStatus.FORBIDDEN, exception.getStatusCode());
    }

    @Test
    void enforce_HasCapabilityNoResource_Passes() {
        when(capabilityCacheService.getUserCapabilities(userId)).thenReturn(Set.of(Capability.TENANT_CREATE));

        governanceEngine.enforce(Capability.TENANT_CREATE, null, null);

        verify(auditRepository, times(1)).save(any());
    }

    @Test
    void enforce_ProjectTenantMismatch_ThrowsNotFound() {
        when(capabilityCacheService.getUserCapabilities(userId)).thenReturn(Set.of(Capability.PROJECT_VIEW_STRATEGIC));

        Project project = new Project();
        project.setId(projectId);
        project.setTenantId(UUID.randomUUID()); // Different Tenant
        when(projectRepository.findById(projectId)).thenReturn(Optional.of(project));

        ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                () -> governanceEngine.enforce(Capability.PROJECT_VIEW_STRATEGIC, projectId, "PROJECT"));

        assertEquals(HttpStatus.NOT_FOUND, exception.getStatusCode());
        assertEquals("Project not found", exception.getReason());
    }

    @Test
    void enforce_ProjectOwnershipMismatchForOperational_ThrowsNotFound() {
        when(capabilityCacheService.getUserCapabilities(userId))
                .thenReturn(Set.of(Capability.PROJECT_VIEW_OPERATIONAL));

        Project project = new Project();
        project.setId(projectId);
        project.setTenantId(tenantId);
        project.setAssignedPmId(UUID.randomUUID()); // Someone else
        project.setSupervisorId(UUID.randomUUID()); // Someone else
        when(projectRepository.findById(projectId)).thenReturn(Optional.of(project));

        ResponseStatusException exception = assertThrows(ResponseStatusException.class,
                () -> governanceEngine.enforce(Capability.PROJECT_VIEW_OPERATIONAL, projectId, "PROJECT"));

        assertEquals(HttpStatus.NOT_FOUND, exception.getStatusCode());
    }

    @Test
    void enforce_ProjectOwnershipMatch_Passes() {
        when(capabilityCacheService.getUserCapabilities(userId))
                .thenReturn(Set.of(Capability.PROJECT_VIEW_OPERATIONAL));

        Project project = new Project();
        project.setId(projectId);
        project.setTenantId(tenantId);
        project.setAssignedPmId(userId); // Match
        when(projectRepository.findById(projectId)).thenReturn(Optional.of(project));

        governanceEngine.enforce(Capability.PROJECT_VIEW_OPERATIONAL, projectId, "PROJECT");

        verify(auditRepository, times(1)).save(any());
    }

    @Test
    void enforce_BudgetInternalView_OwnershipMatch_Passes() {
        when(capabilityCacheService.getUserCapabilities(userId)).thenReturn(Set.of(Capability.BUDGET_VIEW_INTERNAL));

        UUID budgetId = UUID.randomUUID();
        Budget budget = new Budget();
        budget.setId(budgetId);
        budget.setTenantId(tenantId);
        budget.setProjectId(projectId);

        Project project = new Project();
        project.setId(projectId);
        project.setTenantId(tenantId);
        project.setAssignedPmId(userId); // Owning PM

        when(budgetRepository.findById(budgetId)).thenReturn(Optional.of(budget));
        when(projectRepository.findById(projectId)).thenReturn(Optional.of(project));

        governanceEngine.enforce(Capability.BUDGET_VIEW_INTERNAL, budgetId, "BUDGET");

        verify(auditRepository, times(1)).save(any());
    }
}
