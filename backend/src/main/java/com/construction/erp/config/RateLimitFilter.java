package com.construction.erp.config;

import com.google.common.cache.CacheBuilder;
import com.google.common.cache.CacheLoader;
import com.google.common.cache.LoadingCache;
import com.google.common.util.concurrent.RateLimiter;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.TimeUnit;

/**
 * Rate Limiting Filter
 * Prevents brute force attacks on authentication endpoints.
 * Uses Guava RateLimiter with per-IP limiting.
 *
 * Extends OncePerRequestFilter to guarantee a single execution per request
 * (avoids double-invocation from both servlet auto-registration and
 * Spring Security filter chain).
 *
 * Configurable via application.properties:
 *   app.rate-limit.enabled=true/false   (default true)
 *   app.rate-limit.permits-per-second=20 (default 20)
 */
@Component
@Slf4j
public class RateLimitFilter extends OncePerRequestFilter {

    @Value("${app.rate-limit.enabled:true}")
    private boolean rateLimitEnabled;

    @Value("${app.rate-limit.permits-per-second:20}")
    private double permitsPerSecond;

    // General API rate limiter cache: IP -> RateLimiter (20 req/sec)
    private final LoadingCache<String, RateLimiter> limiters = CacheBuilder.newBuilder()
            .maximumSize(10000)
            .expireAfterAccess(1, TimeUnit.HOURS)
            .build(new CacheLoader<String, RateLimiter>() {
                @Override
                public RateLimiter load(@javax.annotation.Nonnull String key) {
                    return RateLimiter.create(permitsPerSecond);
                }
            });

    // Stricter auth rate limiter: IP -> RateLimiter (5 req/sec for login/register)
    private final LoadingCache<String, RateLimiter> authLimiters = CacheBuilder.newBuilder()
            .maximumSize(10000)
            .expireAfterAccess(1, TimeUnit.HOURS)
            .build(new CacheLoader<String, RateLimiter>() {
                @Override
                public RateLimiter load(@javax.annotation.Nonnull String key) {
                    return RateLimiter.create(5.0);
                }
            });

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain)
            throws ServletException, IOException {

        // Skip rate limiting if disabled via config
        if (!rateLimitEnabled) {
            filterChain.doFilter(request, response);
            return;
        }

        String requestURI = request.getRequestURI();

        // Stricter rate limiting for auth endpoints (5 per second)
        // General rate limiting for all API endpoints (20 per second)
        if (requestURI.startsWith("/api/auth/login") ||
                requestURI.startsWith("/api/auth/register") ||
                requestURI.startsWith("/api/auth/refresh")) {

            String clientIP = getClientIP(request);
            if (clientIP == null || clientIP.isEmpty()) {
                clientIP = "unknown";
            }

            try {
                // Auth endpoints get stricter limit (5 req/sec)
                RateLimiter rateLimiter = authLimiters.get(clientIP);

                if (!rateLimiter.tryAcquire()) {
                    log.warn("Auth rate limit exceeded for IP: {} on endpoint: {}", clientIP, requestURI);
                    response.setStatus(429);
                    response.setContentType("application/json");
                    response.getWriter().write(
                            "{\"error\":\"Too many requests. Please try again later.\",\"code\":\"RATE_LIMIT_EXCEEDED\"}");
                    return;
                }
            } catch (ExecutionException e) {
                log.error("Error getting rate limiter for IP: {}", clientIP, e);
            }
        } else if (requestURI.startsWith("/api/")) {
            // General API rate limiting
            String clientIP = getClientIP(request);
            if (clientIP == null || clientIP.isEmpty()) {
                clientIP = "unknown";
            }

            try {
                RateLimiter rateLimiter = limiters.get(clientIP);

                if (!rateLimiter.tryAcquire()) {
                    log.warn("API rate limit exceeded for IP: {} on endpoint: {}", clientIP, requestURI);
                    response.setStatus(429);
                    response.setContentType("application/json");
                    response.getWriter().write(
                            "{\"error\":\"Too many requests. Please try again later.\",\"code\":\"RATE_LIMIT_EXCEEDED\"}");
                    return;
                }
            } catch (ExecutionException e) {
                log.error("Error getting rate limiter for IP: {}", clientIP, e);
            }
        }

        filterChain.doFilter(request, response);
    }

    /**
     * Get client IP address, considering proxy headers
     */
    private String getClientIP(HttpServletRequest request) {
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
            return xForwardedFor.split(",")[0].trim();
        }

        String xRealIP = request.getHeader("X-Real-IP");
        if (xRealIP != null && !xRealIP.isEmpty()) {
            return xRealIP;
        }

        return request.getRemoteAddr();
    }
}
