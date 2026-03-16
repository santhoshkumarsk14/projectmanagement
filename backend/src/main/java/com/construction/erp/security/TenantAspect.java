package com.construction.erp.security;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Before;
import org.aspectj.lang.annotation.Pointcut;
import org.hibernate.Session;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import jakarta.persistence.EntityManager;
import java.util.UUID;

/**
 * Aspect to automatically enable Hibernate 'tenantFilter' on the current
 * session.
 * The filter is enabled for all roles except SUPER_ADMIN.
 */
@Aspect
@Component
@RequiredArgsConstructor
@Slf4j
public class TenantAspect {

    private final EntityManager entityManager;

    @Pointcut("execution(* com.construction.erp..repository..*(..))")
    public void repositoryMethods() {
    }

    @Before("repositoryMethods()")
    public void beforeRepositoryMethod() {
        UUID tenantId = TenantContext.getCurrentTenant();

        if (tenantId != null) {
            // Check if user is Super Admin
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            boolean isSuperAdmin = auth != null && auth.getAuthorities().stream()
                    .anyMatch(a -> a.getAuthority().equals("ROLE_SUPER_ADMIN"));

            if (!isSuperAdmin) {
                log.debug("Enabling tenant filter for tenant: {}", tenantId);
                Session session = entityManager.unwrap(Session.class);
                org.hibernate.Filter filter = session.enableFilter("tenantFilter");
                filter.setParameter("tenantId", tenantId);
            } else {
                log.debug("Super Admin detected, skipping tenant filter");
                // Ensure filter is disabled for Super Admin if it was previously enabled in the
                // same session
                Session session = entityManager.unwrap(Session.class);
                session.disableFilter("tenantFilter");
            }
        }
    }
}
