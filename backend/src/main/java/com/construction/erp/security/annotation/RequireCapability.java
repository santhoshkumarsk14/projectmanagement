package com.construction.erp.security.annotation;

import com.construction.erp.auth.enums.Capability;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/**
 * Enforces Capability-Based Authorization for API endpoints.
 * Processed by GovernanceAspect to validate Capabilities, Ownership, and
 * States.
 */
@Target({ElementType.METHOD, ElementType.TYPE})
@Retention(RetentionPolicy.RUNTIME)
public @interface RequireCapability {

    /**
     * The specific capability required to execute this method.
     */
    Capability value();

    /**
     * The name of the method parameter representing the resource ID.
     * Used to lookup the entity for ownership/tenant validation.
     * Leave empty for non-resource-specific operations (e.g., CREATE).
     */
    String resourceId() default "";

    /**
     * The type of the resource being accessed.
     * Used by GovernanceEngine to know which Repository to query.
     */
    String resourceType() default "";
}
