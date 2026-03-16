package com.construction.erp.common.exception;

/**
 * Exception for duplicate resource scenarios
 * Use when trying to create a resource that already exists
 */
public class DuplicateResourceException extends RuntimeException {
    
    private final String resource;
    private final String field;
    private final Object value;
    
    public DuplicateResourceException(String message) {
        super(message);
        this.resource = null;
        this.field = null;
        this.value = null;
    }
    
    public DuplicateResourceException(String resource, String field, Object value) {
        super(String.format("%s already exists with %s: %s", resource, field, value));
        this.resource = resource;
        this.field = field;
        this.value = value;
    }
    
    public String getResource() {
        return resource;
    }
    
    public String getField() {
        return field;
    }
    
    public Object getValue() {
        return value;
    }
}
