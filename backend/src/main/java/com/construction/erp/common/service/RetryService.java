package com.construction.erp.common.service;

import com.construction.erp.common.exception.OperationFailedException;
import io.github.resilience4j.retry.annotation.Retry;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.function.Supplier;

/**
 * Retry Service
 * Implements retry pattern with exponential backoff
 * Automatically retries failed operations with configurable policies
 */
@Service
@Slf4j
public class RetryService {

    /**
     * Execute operation with retry logic
     * Retries up to 3 times with exponential backoff
     */
    @Retry(name = "default", fallbackMethod = "defaultFallback")
    public <T> T executeWithRetry(Supplier<T> operation, String operationName) {
        log.info("Executing operation with retry: {}", operationName);
        try {
            return operation.get();
        } catch (Exception e) {
            log.error("Operation failed: {}. Will retry...", operationName, e);
            throw e;
        }
    }

    /**
     * Fallback method when all retries are exhausted
     */
    public <T> T defaultFallback(Supplier<T> operation, String operationName, Exception e) {
        log.error("All retry attempts exhausted for operation: {}. Error: {}", operationName, e.getMessage());
        throw new OperationFailedException(operationName, "Operation failed after retries", e);
    }

    /**
     * Execute database operation with retry
     * Uses specific retry configuration for database operations
     */
    @Retry(name = "database", fallbackMethod = "databaseFallback")
    public <T> T executeDatabaseOperation(Supplier<T> operation, String operationName) {
        log.debug("Executing database operation with retry: {}", operationName);
        try {
            return operation.get();
        } catch (Exception e) {
            log.warn("Database operation failed: {}. Retrying...", operationName);
            throw e;
        }
    }

    /**
     * Fallback for database operations
     */
    public <T> T databaseFallback(Supplier<T> operation, String operationName, Exception e) {
        log.error("Database operation failed after retries: {}. Error: {}", operationName, e.getMessage());
        throw new OperationFailedException(operationName, "Database operation failed after retries", e);
    }

    /**
     * Execute API call with retry
     * Uses specific retry configuration for API calls
     */
    @Retry(name = "api", fallbackMethod = "apiFallback")
    public <T> T executeApiCall(Supplier<T> operation, String apiName) {
        log.info("Executing API call with retry: {}", apiName);
        try {
            return operation.get();
        } catch (Exception e) {
            log.warn("API call failed: {}. Retrying...", apiName);
            throw e;
        }
    }

    /**
     * Fallback for API calls
     */
    public <T> T apiFallback(Supplier<T> operation, String apiName, Exception e) {
        log.error("API call failed after retries: {}. Error: {}", apiName, e.getMessage());
        return null; // Return null or cached data
    }

    /**
     * Execute void operation with retry
     */
    @Retry(name = "default")
    public void executeVoidWithRetry(Runnable operation, String operationName) {
        log.info("Executing void operation with retry: {}", operationName);
        try {
            operation.run();
        } catch (Exception e) {
            log.error("Void operation failed: {}. Will retry...", operationName, e);
            throw e;
        }
    }
}
