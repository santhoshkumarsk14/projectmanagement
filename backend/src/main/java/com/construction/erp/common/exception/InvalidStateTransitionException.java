package com.construction.erp.common.exception;

/**
 * Exception for invalid state transitions
 * Use when attempting an invalid state machine transition
 * (e.g., COMPLETED -> DRAFT, CLOSED -> IN_PROGRESS)
 */
public class InvalidStateTransitionException extends RuntimeException {
    
    private final String fromState;
    private final String toState;
    private final String resource;
    
    public InvalidStateTransitionException(String message) {
        super(message);
        this.fromState = null;
        this.toState = null;
        this.resource = null;
    }
    
    public InvalidStateTransitionException(String resource, String fromState, String toState) {
        super(String.format("Invalid %s state transition from %s to %s", resource, fromState, toState));
        this.resource = resource;
        this.fromState = fromState;
        this.toState = toState;
    }
    
    public String getFromState() {
        return fromState;
    }
    
    public String getToState() {
        return toState;
    }
    
    public String getResource() {
        return resource;
    }
}
