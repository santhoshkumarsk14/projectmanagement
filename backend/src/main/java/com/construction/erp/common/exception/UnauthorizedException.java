package com.construction.erp.common.exception;

/**
 * Exception for unauthorized access scenarios
 */
public class UnauthorizedException extends RuntimeException {
    public UnauthorizedException(String message) {
        super(message);
    }
}
