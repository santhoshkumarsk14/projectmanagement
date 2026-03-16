package com.construction.erp.common.exception;

/**
 * Exception for business validation rule violations.
 * Use this when business rules are not met (e.g., budget exceeded, invalid dates).
 */
public class BusinessValidationException extends RuntimeException {
    
    private final String field;
    private final Object rejectedValue;
    
    public BusinessValidationException(String message) {
        super(message);
        this.field = null;
        this.rejectedValue = null;
    }
    
    public BusinessValidationException(String message, String field, Object rejectedValue) {
        super(String.format("%s. Field: %s, Value: %s", message, field, rejectedValue));
        this.field = field;
        this.rejectedValue = rejectedValue;
    }
    
    public String getField() {
        return field;
    }
    
    public Object getRejectedValue() {
        return rejectedValue;
    }
}

