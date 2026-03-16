package com.construction.erp.security;

import com.construction.erp.organization.entity.Organization;
import com.construction.erp.organization.enums.TenantStatus;
import com.construction.erp.organization.repository.OrganizationRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import java.util.UUID;

/**
 * Intercepts requests to enforce Tenant lifecycle states (e.g. SUSPENDED)
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class TenantLifecycleInterceptor implements HandlerInterceptor {

    private final OrganizationRepository organizationRepository;

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler)
            throws Exception {
        UUID tenantId = TenantContext.getCurrentTenant();

        // Exclude platform and auth routes that don't need tenant validation
        String path = request.getRequestURI();
        if (path.startsWith("/api/platform") || path.startsWith("/api/auth")) {
            return true;
        }

        if (tenantId != null) {
            Organization org = organizationRepository.findById(tenantId).orElse(null);
            if (org != null) {
                TenantStatus status = org.getStatus();

                if (status == TenantStatus.SUSPENDED || status == TenantStatus.TERMINATED) {
                    log.warn("Blocked request for Tenant {} due to status {}", tenantId, status);
                    response.sendError(HttpServletResponse.SC_FORBIDDEN, "Tenant account is " + status.name());
                    return false;
                }

                if (status == TenantStatus.PENDING_ACTIVATION) {
                    log.warn("Blocked request for Tenant {} due to status PENDING_ACTIVATION", tenantId);
                    response.sendError(HttpServletResponse.SC_FORBIDDEN, "Tenant account is not yet activated.");
                    return false;
                }

                // If GRACE_PERIOD, we can let it pass here but perhaps block billing endpoints
                // specifically
                // handled at the service level.
            }
        }

        return true;
    }
}
