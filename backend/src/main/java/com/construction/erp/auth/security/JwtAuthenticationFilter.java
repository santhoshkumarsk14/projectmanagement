package com.construction.erp.auth.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.slf4j.MDC;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.UUID;

import com.construction.erp.security.TenantContext;

/**
 * JWT Authentication Filter
 * Intercepts requests, validates JWT tokens, and populates MDC for structured logging.
 *
 * MDC keys set:
 * - correlationId : unique per-request UUID for distributed tracing
 * - tenantId      : tenant context extracted from JWT
 * - userId        : authenticated user's ID
 * - userEmail     : authenticated user's email
 */
@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private static final String MDC_CORRELATION_ID = "correlationId";
    private static final String MDC_TENANT_ID = "tenantId";
    private static final String MDC_USER_ID = "userId";
    private static final String MDC_USER_EMAIL = "userEmail";

    private final JwtTokenProvider jwtTokenProvider;
    private final CustomUserDetailsService customUserDetailsService;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {

        // Generate correlation ID for every request (enables distributed tracing)
        String correlationId = request.getHeader("X-Correlation-ID");
        if (!StringUtils.hasText(correlationId)) {
            correlationId = UUID.randomUUID().toString();
        }
        MDC.put(MDC_CORRELATION_ID, correlationId);
        response.setHeader("X-Correlation-ID", correlationId);

        try {
            String jwt = getJwtFromRequest(request);

            if (StringUtils.hasText(jwt)) {
                UUID tenantId = jwtTokenProvider.extractTenantId(jwt);
                if (tenantId != null) {
                    TenantContext.setCurrentTenant(tenantId);
                    MDC.put(MDC_TENANT_ID, tenantId.toString());
                }

                if (SecurityContextHolder.getContext().getAuthentication() == null) {
                    String username = jwtTokenProvider.extractUsername(jwt);

                    if (username != null) {
                        UserDetails userDetails = customUserDetailsService.loadUserByUsername(username);

                        if (jwtTokenProvider.validateToken(jwt, userDetails)) {
                            UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                                    userDetails, null, userDetails.getAuthorities());

                            authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                            SecurityContextHolder.getContext().setAuthentication(authentication);

                            // Populate MDC with authenticated user info
                            MDC.put(MDC_USER_EMAIL, username);
                            if (userDetails instanceof UserPrincipal principal) {
                                MDC.put(MDC_USER_ID, principal.getId().toString());
                            }
                        }
                    }
                }
            }
        } catch (Exception ex) {
            logger.error("Could not set user authentication in security context", ex);
        }

        try {
            filterChain.doFilter(request, response);
        } finally {
            TenantContext.clear();
            MDC.clear();
        }
    }

    /**
     * Extract JWT from Authorization Header
     */
    private String getJwtFromRequest(HttpServletRequest request) {
        String bearerToken = request.getHeader("Authorization");
        if (StringUtils.hasText(bearerToken) && bearerToken.startsWith("Bearer ")) {
            return bearerToken.substring(7);
        }
        return null;
    }
}
