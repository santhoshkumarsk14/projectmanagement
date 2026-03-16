package com.construction.erp.auth.controller;

import com.construction.erp.auth.dto.AccountActivationRequest;
import com.construction.erp.auth.dto.AuthResponse;
import com.construction.erp.auth.dto.LoginRequest;
import com.construction.erp.auth.dto.RefreshTokenRequest;
import com.construction.erp.auth.dto.RegisterRequest;
import com.construction.erp.auth.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Authentication Controller
 * Endpoints: /api/auth/*
 */
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    /**
     * POST /api/auth/register
     * Register new user with organization creation
     * Restricted to SUPER_ADMIN as per SaaS multi-tenant model
     */
    @PostMapping("/register")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }

    /**
     * POST /api/auth/activate-account
     * Activate new tenant account
     */
    @PostMapping("/activate-account")
    public ResponseEntity<Map<String, String>> activateAccount(@Valid @RequestBody AccountActivationRequest request) {
        return ResponseEntity.ok(authService.activateAccount(request));
    }

    /**
     * POST /api/auth/login
     * User login
     */
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    /**
     * POST /api/auth/refresh
     * Refresh access token using refresh token
     */
    @PostMapping("/refresh")
    public ResponseEntity<AuthResponse> refreshToken(@Valid @RequestBody RefreshTokenRequest request) {
        return ResponseEntity.ok(authService.refreshToken(request.getRefreshToken()));
    }

    /**
     * GET /api/auth/health
     * Health check endpoint
     */
    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        return ResponseEntity.ok(Map.of("status", "OK", "service", "Construction ERP Auth"));
    }

    /**
     * GET /api/auth/me
     * Get current user profile
     */
    @GetMapping("/me")
    public ResponseEntity<AuthResponse> me(java.security.Principal principal) {
        if (principal == null || principal.getName() == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(authService.getCurrentUser(principal.getName()));
    }
}
