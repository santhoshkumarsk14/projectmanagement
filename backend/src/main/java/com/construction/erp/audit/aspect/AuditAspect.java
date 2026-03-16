package com.construction.erp.audit.aspect;

import com.construction.erp.audit.annotation.Auditable;
import com.construction.erp.audit.service.AuditService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.AfterReturning;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.lang.reflect.Method;
import java.util.UUID;

/**
 * Aspect for automated audit logging.
 * Intercepts methods annotated with @Auditable.
 */
@Aspect
@Component
@RequiredArgsConstructor
@Slf4j
public class AuditAspect {

    private final AuditService auditService;

    @AfterReturning(pointcut = "@annotation(auditable)", returning = "result")
    public void auditLog(JoinPoint joinPoint, Auditable auditable, Object result) {
        try {
            String currentUser = getCurrentUserEmail();
            String entityName = auditable.entity().isEmpty() ? getEntityName(joinPoint) : auditable.entity();
            String entityId = getEntityId(result, joinPoint);

            log.info("Audit Log Triggered: {} on {} by {}", auditable.action(), entityName, currentUser);

            auditService.logChange(
                    entityName,
                    entityId,
                    auditable.action(),
                    null, // Old value comparison requires more complex logic (session snapshot)
                    result,
                    currentUser);
        } catch (Exception e) {
            log.error("Failed to process audit log for method: {}", joinPoint.getSignature().getName(), e);
        }
    }

    private String getCurrentUserEmail() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated()) {
            return auth.getName();
        }
        return "SYSTEM";
    }

    private String getEntityName(JoinPoint joinPoint) {
        return joinPoint.getTarget().getClass().getSimpleName().replace("Service", "");
    }

    private String getEntityId(Object result, JoinPoint joinPoint) {
        if (result != null) {
            try {
                // Try to get ID from result if it's an entity or DTO with getId()
                Method getId = result.getClass().getMethod("getId");
                Object id = getId.invoke(result);
                return id != null ? id.toString() : "UNKNOWN";
            } catch (Exception ignored) {
            }
        }

        // Fallback: search in arguments for UUID or String "id"
        Object[] args = joinPoint.getArgs();
        for (Object arg : args) {
            if (arg instanceof UUID)
                return arg.toString();
        }

        return "UNKNOWN";
    }
}
