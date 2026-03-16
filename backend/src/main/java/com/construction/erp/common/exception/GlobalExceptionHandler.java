package com.construction.erp.common.exception;

import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

/**
 * Global Exception Handler for unified error responses.
 * 
 * SECURITY HARDENING:
 * - Never exposes stack traces or internal details to clients
 * - Generates correlation IDs for incident response
 * - Uses structured logging instead of printStackTrace()
 * - Handles AccessDeniedException and ResponseStatusException explicitly
 * - Returns generic messages for unexpected errors
 */
@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

        @ExceptionHandler(ResourceNotFoundException.class)
        public ResponseEntity<ErrorResponse> handleResourceNotFound(
                        ResourceNotFoundException ex, WebRequest request) {
                ErrorResponse error = new ErrorResponse(
                                LocalDateTime.now(),
                                HttpStatus.NOT_FOUND.value(),
                                "Not Found",
                                ex.getMessage(),
                                sanitizePath(request));
                return new ResponseEntity<>(error, HttpStatus.NOT_FOUND);
        }

        @ExceptionHandler(StorageException.class)
        public ResponseEntity<ErrorResponse> handleStorageException(
                        StorageException ex, WebRequest request) {
                String correlationId = UUID.randomUUID().toString();
                log.error("Storage error [correlationId={}]: {}", correlationId, ex.getMessage(), ex);
                ErrorResponse error = new ErrorResponse(
                                LocalDateTime.now(),
                                HttpStatus.INTERNAL_SERVER_ERROR.value(),
                                "Storage Error",
                                "File operation failed. Reference: " + correlationId,
                                sanitizePath(request));
                return new ResponseEntity<>(error, HttpStatus.INTERNAL_SERVER_ERROR);
        }

        @ExceptionHandler({BadCredentialsException.class, UsernameNotFoundException.class})
        public ResponseEntity<ErrorResponse> handleBadCredentials(
                        RuntimeException ex, WebRequest request) {
                // SECURITY: Generic message to prevent user enumeration
                ErrorResponse error = new ErrorResponse(
                                LocalDateTime.now(),
                                HttpStatus.UNAUTHORIZED.value(),
                                "Unauthorized",
                                "Invalid email or password",
                                sanitizePath(request));
                return new ResponseEntity<>(error, HttpStatus.UNAUTHORIZED);
        }

        @ExceptionHandler(UnauthorizedException.class)
        public ResponseEntity<ErrorResponse> handleUnauthorized(
                        UnauthorizedException ex, WebRequest request) {
                ErrorResponse error = new ErrorResponse(
                                LocalDateTime.now(),
                                HttpStatus.UNAUTHORIZED.value(),
                                "Unauthorized",
                                "Authentication required",
                                sanitizePath(request));
                return new ResponseEntity<>(error, HttpStatus.UNAUTHORIZED);
        }

        @ExceptionHandler(AccessDeniedException.class)
        public ResponseEntity<ErrorResponse> handleAccessDenied(
                        AccessDeniedException ex, WebRequest request) {
                ErrorResponse error = new ErrorResponse(
                                LocalDateTime.now(),
                                HttpStatus.FORBIDDEN.value(),
                                "Forbidden",
                                "You do not have permission to perform this action",
                                sanitizePath(request));
                return new ResponseEntity<>(error, HttpStatus.FORBIDDEN);
        }

        @ExceptionHandler(ResponseStatusException.class)
        public ResponseEntity<ErrorResponse> handleResponseStatus(
                        ResponseStatusException ex, WebRequest request) {
                HttpStatus status = HttpStatus.valueOf(ex.getStatusCode().value());
                ErrorResponse error = new ErrorResponse(
                                LocalDateTime.now(),
                                status.value(),
                                status.getReasonPhrase(),
                                ex.getReason() != null ? ex.getReason() : status.getReasonPhrase(),
                                sanitizePath(request));
                return new ResponseEntity<>(error, status);
        }

        @ExceptionHandler(IllegalArgumentException.class)
        public ResponseEntity<ErrorResponse> handleIllegalArgument(
                        IllegalArgumentException ex, WebRequest request) {
                ErrorResponse error = new ErrorResponse(
                                LocalDateTime.now(),
                                HttpStatus.BAD_REQUEST.value(),
                                "Bad Request",
                                ex.getMessage(),
                                sanitizePath(request));
                return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }

        @ExceptionHandler(IllegalStateException.class)
        public ResponseEntity<ErrorResponse> handleIllegalState(
                        IllegalStateException ex, WebRequest request) {
                ErrorResponse error = new ErrorResponse(
                                LocalDateTime.now(),
                                HttpStatus.CONFLICT.value(),
                                "Conflict",
                                ex.getMessage(),
                                sanitizePath(request));
                return new ResponseEntity<>(error, HttpStatus.CONFLICT);
        }

        @ExceptionHandler(MethodArgumentNotValidException.class)
        public ResponseEntity<ErrorResponse> handleValidationErrors(
                        MethodArgumentNotValidException ex, WebRequest request) {
                Map<String, String> validationErrors = new HashMap<>();
                ex.getBindingResult().getAllErrors().forEach((fieldError) -> {
                        String fieldName = ((FieldError) fieldError).getField();
                        String errorMessage = fieldError.getDefaultMessage();
                        validationErrors.put(fieldName, errorMessage);
                });

                ErrorResponse error = new ErrorResponse(
                                LocalDateTime.now(),
                                HttpStatus.BAD_REQUEST.value(),
                                "Validation Failed",
                                "One or more fields have invalid values",
                                sanitizePath(request),
                                validationErrors);
                return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }

        @ExceptionHandler(org.springframework.dao.OptimisticLockingFailureException.class)
        public ResponseEntity<ErrorResponse> handleOptimisticLock(
                        org.springframework.dao.OptimisticLockingFailureException ex, WebRequest request) {
                ErrorResponse error = new ErrorResponse(
                                LocalDateTime.now(),
                                HttpStatus.CONFLICT.value(),
                                "Conflict",
                                "This record was modified by another user. Please refresh and try again.",
                                sanitizePath(request));
                return new ResponseEntity<>(error, HttpStatus.CONFLICT);
        }

        @ExceptionHandler(BusinessValidationException.class)
        public ResponseEntity<ErrorResponse> handleBusinessValidation(
                        BusinessValidationException ex, WebRequest request) {
                ErrorResponse error = new ErrorResponse(
                                LocalDateTime.now(),
                                HttpStatus.BAD_REQUEST.value(),
                                "Business Validation Failed",
                                ex.getMessage(),
                                sanitizePath(request));
                return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
        }

        @ExceptionHandler(DuplicateResourceException.class)
        public ResponseEntity<ErrorResponse> handleDuplicateResource(
                        DuplicateResourceException ex, WebRequest request) {
                ErrorResponse error = new ErrorResponse(
                                LocalDateTime.now(),
                                HttpStatus.CONFLICT.value(),
                                "Duplicate Resource",
                                ex.getMessage(),
                                sanitizePath(request));
                return new ResponseEntity<>(error, HttpStatus.CONFLICT);
        }

        @ExceptionHandler(InvalidStateTransitionException.class)
        public ResponseEntity<ErrorResponse> handleInvalidStateTransition(
                        InvalidStateTransitionException ex, WebRequest request) {
                ErrorResponse error = new ErrorResponse(
                                LocalDateTime.now(),
                                HttpStatus.CONFLICT.value(),
                                "Invalid State Transition",
                                ex.getMessage(),
                                sanitizePath(request));
                return new ResponseEntity<>(error, HttpStatus.CONFLICT);
        }

        @ExceptionHandler(OperationFailedException.class)
        public ResponseEntity<ErrorResponse> handleOperationFailed(
                        OperationFailedException ex, WebRequest request) {
                String correlationId = UUID.randomUUID().toString();
                log.error("Operation failed [correlationId={}]: {}", correlationId, ex.getMessage(), ex);
                ErrorResponse error = new ErrorResponse(
                                LocalDateTime.now(),
                                HttpStatus.INTERNAL_SERVER_ERROR.value(),
                                "Operation Failed",
                                ex.getMessage() + ". Reference: " + correlationId,
                                sanitizePath(request));
                return new ResponseEntity<>(error, HttpStatus.INTERNAL_SERVER_ERROR);
        }

        @ExceptionHandler(Exception.class)
        public ResponseEntity<ErrorResponse> handleGlobalException(
                        Exception ex, WebRequest request) {
                // Generate correlation ID for incident tracking
                String correlationId = UUID.randomUUID().toString();
                log.error("Unhandled exception [correlationId={}]: {}", correlationId, ex.getMessage(), ex);

                // SECURITY: Never expose internal error details to client
                ErrorResponse error = new ErrorResponse(
                                LocalDateTime.now(),
                                HttpStatus.INTERNAL_SERVER_ERROR.value(),
                                "Internal Server Error",
                                "An unexpected error occurred. Reference: " + correlationId,
                                sanitizePath(request));
                return new ResponseEntity<>(error, HttpStatus.INTERNAL_SERVER_ERROR);
        }

        private String sanitizePath(WebRequest request) {
                return request.getDescription(false).replace("uri=", "");
        }
}
