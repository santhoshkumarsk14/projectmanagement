package com.construction.erp.common.exception;

/**
 * Exception for operation failures that are recoverable or expected
 * Use for external service failures, file operations, etc.
 */
public class OperationFailedException extends RuntimeException {
    
    private final String operation;
    
    public OperationFailedException(String message) {
        super(message);
        this.operation = null;
    }
    
    public OperationFailedException(String operation, String message) {
        super(String.format("Operation '%s' failed: %s", operation, message));
        this.operation = operation;
    }
    
    public OperationFailedException(String operation, String message, Throwable cause) {
        super(String.format("Operation '%s' failed: %s", operation, message), cause);
        this.operation = operation;
    }
    
    public String getOperation() {
        return operation;
    }
}
