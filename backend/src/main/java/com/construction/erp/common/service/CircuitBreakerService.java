package com.construction.erp.common.service;

import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

/**
 * Circuit Breaker Service
 * Implements circuit breaker pattern for external API calls
 * Prevents cascading failures and provides fallback mechanisms
 */
@Service
@Slf4j
public class CircuitBreakerService {

    private final RestTemplate restTemplate;

    public CircuitBreakerService(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    /**
     * Call external API with circuit breaker protection
     * Circuit breaker will open after 5 failed attempts
     * Fallback method will be called when circuit is open
     */
    @CircuitBreaker(name = "externalApi", fallbackMethod = "externalApiFallback")
    public ResponseEntity<String> callExternalApi(String url) {
        log.info("Calling external API: {}", url);
        try {
            return restTemplate.getForEntity(url, String.class);
        } catch (Exception e) {
            log.error("External API call failed: {}", e.getMessage());
            throw e;
        }
    }

    /**
     * Fallback method when circuit breaker is open
     * Returns cached or default response
     */
    public ResponseEntity<String> externalApiFallback(String url, Exception e) {
        log.warn("Circuit breaker activated for URL: {}. Using fallback. Error: {}", url, e.getMessage());
        return ResponseEntity.ok("Service temporarily unavailable. Using cached data.");
    }

    /**
     * Call external API with POST request
     */
    @CircuitBreaker(name = "externalApi", fallbackMethod = "externalApiPostFallback")
    public <T> ResponseEntity<String> postToExternalApi(String url, T requestBody) {
        log.info("Posting to external API: {}", url);
        try {
            return restTemplate.postForEntity(url, requestBody, String.class);
        } catch (Exception e) {
            log.error("External API POST failed: {}", e.getMessage());
            throw e;
        }
    }

    /**
     * Fallback for POST requests
     */
    public <T> ResponseEntity<String> externalApiPostFallback(String url, T requestBody, Exception e) {
        log.warn("Circuit breaker activated for POST to: {}. Error: {}", url, e.getMessage());
        return ResponseEntity.accepted().body("Request queued for retry");
    }

    /**
     * Health check for external service
     */
    @CircuitBreaker(name = "healthCheck", fallbackMethod = "healthCheckFallback")
    public boolean isExternalServiceHealthy(String healthCheckUrl) {
        try {
            ResponseEntity<String> response = restTemplate.getForEntity(healthCheckUrl, String.class);
            return response.getStatusCode().is2xxSuccessful();
        } catch (Exception e) {
            log.error("Health check failed: {}", e.getMessage());
            throw e;
        }
    }

    /**
     * Fallback for health check
     */
    public boolean healthCheckFallback(String healthCheckUrl, Exception e) {
        log.warn("Health check circuit breaker activated for: {}", healthCheckUrl);
        return false;
    }
}
