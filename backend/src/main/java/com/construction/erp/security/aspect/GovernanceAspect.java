package com.construction.erp.security.aspect;

import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.security.GovernanceEngine;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.reflect.MethodSignature;
import org.springframework.stereotype.Component;
import org.springframework.expression.ExpressionParser;
import org.springframework.expression.spel.standard.SpelExpressionParser;
import org.springframework.expression.spel.support.StandardEvaluationContext;

import java.util.UUID;

/**
 * Aspect handling the @RequireCapability annotation.
 * Delegates actual enforcement to GovernanceEngine.
 */
@Aspect
@Component
@RequiredArgsConstructor
@Slf4j
public class GovernanceAspect {

    private final GovernanceEngine governanceEngine;
    private final ExpressionParser parser = new SpelExpressionParser();

    @Around("@annotation(requireCapability)")
    public Object enforceCapability(ProceedingJoinPoint joinPoint, RequireCapability requireCapability)
            throws Throwable {

        MethodSignature signature = (MethodSignature) joinPoint.getSignature();
        Object[] args = joinPoint.getArgs();
        String[] parameterNames = signature.getParameterNames();

        UUID resourceId = null;

        // Extract resourceId if mapped in the annotation
        if (!requireCapability.resourceId().isEmpty()) {
            StandardEvaluationContext context = new StandardEvaluationContext();
            for (int i = 0; i < parameterNames.length; i++) {
                context.setVariable(parameterNames[i], args[i]);
            }
            try {
                Object value = parser.parseExpression("#" + requireCapability.resourceId()).getValue(context);
                if (value instanceof UUID) {
                    resourceId = (UUID) value;
                } else if (value instanceof String) {
                    resourceId = UUID.fromString((String) value);
                } else if (value != null) {
                    log.warn("Extracted resourceId is not a UUID or String. Type: {}", value.getClass());
                }
            } catch (Exception e) {
                log.error("Failed to extract resourceId using SpEL: {}", requireCapability.resourceId(), e);
            }
        }

        // Delegate to GovernanceEngine
        governanceEngine.enforce(
                requireCapability.value(),
                resourceId,
                requireCapability.resourceType());

        // If no exception was thrown by enforce(), proceed with the method
        return joinPoint.proceed();
    }
}
