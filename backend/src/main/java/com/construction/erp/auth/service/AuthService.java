package com.construction.erp.auth.service;

import com.construction.erp.auth.dto.AuthResponse;
import com.construction.erp.auth.dto.LoginRequest;
import com.construction.erp.auth.dto.RegisterRequest;
import com.construction.erp.auth.dto.UserResponse;
import com.construction.erp.audit.annotation.Auditable;
import com.construction.erp.audit.enums.AuditActionType;
import com.construction.erp.auth.entity.Role;
import com.construction.erp.auth.entity.User;
import com.construction.erp.auth.enums.UserRole;
import com.construction.erp.auth.repository.RoleRepository;
import com.construction.erp.auth.repository.UserRepository;
import com.construction.erp.auth.security.CustomUserDetailsService;
import com.construction.erp.auth.security.JwtTokenProvider;
import com.construction.erp.auth.security.TokenHashUtil;
import com.construction.erp.auth.dto.AccountActivationRequest;
import com.construction.erp.auth.entity.ActivationToken;
import com.construction.erp.auth.enums.UserStatus;
import com.construction.erp.auth.repository.ActivationTokenRepository;
import com.construction.erp.organization.entity.TenantAuditLog;
import com.construction.erp.organization.enums.TenantStatus;
import com.construction.erp.organization.repository.TenantAuditLogRepository;
import com.construction.erp.common.exception.ResourceNotFoundException;
import com.construction.erp.common.exception.UnauthorizedException;
import com.construction.erp.organization.entity.Organization;
import com.construction.erp.organization.enums.Country;
import com.construction.erp.organization.repository.OrganizationRepository;
import com.construction.erp.auth.enums.Capability;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Authentication Service
 * Handles user registration, login, token refresh
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

        private final UserRepository userRepository;
        private final OrganizationRepository organizationRepository;
        private final RoleRepository roleRepository;
        private final PasswordEncoder passwordEncoder;
        private final JwtTokenProvider jwtTokenProvider;
        private final AuthenticationManager authenticationManager;
        private final CustomUserDetailsService customUserDetailsService;
        private final ActivationTokenRepository activationTokenRepository;
        private final TenantAuditLogRepository tenantAuditLogRepository;
        private final RoleCapabilityService roleCapabilityService;

        /**
         * Register New User with Organization Creation
         */
        @Transactional
        @Auditable(action = AuditActionType.CREATE, entity = "User")
        public AuthResponse register(RegisterRequest request) {
                // Check if email already exists
                if (userRepository.existsByEmail(request.getEmail())) {
                        throw new IllegalArgumentException("Email already registered");
                }

                // Create Organization for ORG_ADMIN users
                Organization organization = null;
                UUID tenantId;

                if (request.getRole() == UserRole.ORG_ADMIN) {
                        if (request.getOrganizationName() == null || request.getOrganizationName().isBlank()) {
                                throw new IllegalArgumentException(
                                                "Organization name required for ORG_ADMIN registration");
                        }

                        // Generate UUID for the organization manually to set it as both ID and tenantId
                        // This establishes the Organization as its own Tenant
                        UUID orgId = UUID.randomUUID();

                        organization = Organization.builder()
                                        .name(request.getOrganizationName())
                                        .country(request.getCountry() != null
                                                        ? Country.valueOf(request.getCountry().toUpperCase())
                                                        : Country.SINGAPORE)
                                        .isActive(true)
                                        .build();

                        organization.setId(orgId);
                        organization.setTenantId(orgId);

                        organization = organizationRepository.save(organization);
                        tenantId = organization.getId();

                        log.info("Created new organization: {} with ID: {}", organization.getName(), tenantId);
                } else {
                        // For non-ORG_ADMIN users, tenantId should be provided (handled separately)
                        // For now, create a default tenant
                        tenantId = UUID.randomUUID();
                }

                // Create User
                User user = User.builder()
                                .email(request.getEmail())
                                .password(passwordEncoder.encode(request.getPassword()))
                                .firstName(request.getFirstName())
                                .lastName(request.getLastName())
                                .phone(request.getPhone())
                                .enabled(true)
                                .emailVerified(false)
                                .build();

                user.setTenantId(tenantId);

                // Assign initial role — only ORG_ADMIN allowed for self-registration
                // All other roles must be assigned by tenant admins post-creation
                UserRole requestedRole = request.getRole();
                if (requestedRole != UserRole.ORG_ADMIN) {
                        log.warn("Registration attempted with non-ORG_ADMIN role: {}. " +
                                        "Only ORG_ADMIN is allowed for tenant registration.", requestedRole);
                        throw new IllegalArgumentException(
                                        "Only ORG_ADMIN role is allowed for registration. " +
                                        "Other users must be created by tenant administrators.");
                }
                Role role = roleRepository.findByNameAndIsSystemRoleTrue(requestedRole.name())
                                .orElseThrow(() -> new ResourceNotFoundException("Role", "name",
                                                requestedRole.name()));
                user.getRoles().add(role);

                user = userRepository.save(user);

                log.info("Registered new user: {} with role: {}", user.getEmail(), role.getName());

                // Generate tokens
                UserDetails userDetails = customUserDetailsService.loadUserByUsername(user.getEmail());
                String roleNames = user.getRoles().stream()
                                .map(Role::getName)
                                .collect(Collectors.joining(","));

                String accessToken = jwtTokenProvider.generateAccessToken(
                                userDetails, user.getId(), user.getTenantId(), roleNames);
                String refreshToken = jwtTokenProvider.generateRefreshToken(userDetails);

                // Save hashed refresh token (never store raw tokens)
                user.setRefreshToken(TokenHashUtil.hashToken(refreshToken));
                user.setRefreshTokenExpiry(System.currentTimeMillis() + 604800000L); // 7 days
                userRepository.save(user);

                return AuthResponse.builder()
                                .accessToken(accessToken)
                                .refreshToken(refreshToken)
                                .tokenType("Bearer")
                                .expiresIn(3600000L)
                                .user(mapToUserResponse(user))
                                .build();
        }

        /**
         * User Login
         */
        @Transactional
        @Auditable(action = AuditActionType.LOGIN, entity = "User")
        public AuthResponse login(LoginRequest request) {
                // Authenticate
                Authentication authentication = authenticationManager.authenticate(
                                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));

                UserDetails userDetails = (UserDetails) authentication.getPrincipal();
                User user = customUserDetailsService.getUserByUsername(request.getEmail());

                // Generate tokens
                String roleNames = user.getRoles().stream()
                                .map(Role::getName)
                                .collect(Collectors.joining(","));

                String accessToken = jwtTokenProvider.generateAccessToken(
                                userDetails, user.getId(), user.getTenantId(), roleNames);
                String refreshToken = jwtTokenProvider.generateRefreshToken(userDetails);

                // Save hashed refresh token (never store raw tokens)
                user.setRefreshToken(TokenHashUtil.hashToken(refreshToken));
                user.setRefreshTokenExpiry(System.currentTimeMillis() + 604800000L);
                userRepository.save(user);

                log.info("User logged in: {}", user.getEmail());

                return AuthResponse.builder()
                                .accessToken(accessToken)
                                .refreshToken(refreshToken)
                                .tokenType("Bearer")
                                .expiresIn(3600000L)
                                .user(mapToUserResponse(user))
                                .build();
        }

        /**
         * Refresh Access Token
         */
        @Transactional
        @Auditable(action = AuditActionType.UPDATE, entity = "User") // Added Auditable annotation for refreshToken
        public AuthResponse refreshToken(String refreshToken) {
                // Hash the incoming token to match the stored hash
                String hashedToken = TokenHashUtil.hashToken(refreshToken);
                User user = userRepository.findByRefreshToken(hashedToken)
                                .orElseThrow(() -> new UnauthorizedException("Invalid refresh token"));

                // Check if refresh token is expired
                if (user.getRefreshTokenExpiry() < System.currentTimeMillis()) {
                        throw new UnauthorizedException("Refresh token expired");
                }

                UserDetails userDetails = customUserDetailsService.loadUserByUsername(user.getEmail());

                // Generate new access token
                String roleNames = user.getRoles().stream()
                                .map(Role::getName)
                                .collect(Collectors.joining(","));

                String newAccessToken = jwtTokenProvider.generateAccessToken(
                                userDetails, user.getId(), user.getTenantId(), roleNames);

                return AuthResponse.builder()
                                .accessToken(newAccessToken)
                                .refreshToken(refreshToken)
                                .tokenType("Bearer")
                                .expiresIn(3600000L)
                                .user(mapToUserResponse(user))
                                .build();
        }

        /**
         * Get Current Authenticated User
         */
        @Transactional(readOnly = true)
        @Auditable(action = AuditActionType.READ, entity = "User")
        public AuthResponse getCurrentUser(String email) {
                User user = customUserDetailsService.getUserByUsername(email);

                // We don't need to generate new tokens, just return the user profile
                return AuthResponse.builder()
                                .user(mapToUserResponse(user))
                                .build();
        }

        /**
         * Activate Account using token
         */
        @Transactional
        @Auditable(action = AuditActionType.UPDATE, entity = "User")
        public java.util.Map<String, String> activateAccount(AccountActivationRequest request) {
                ActivationToken token = activationTokenRepository.findByToken(request.getToken())
                                .orElseThrow(() -> new IllegalArgumentException("Invalid or expired token"));

                if (token.getIsUsed() || token.getExpiresAt().isBefore(java.time.LocalDateTime.now())) {
                        throw new IllegalArgumentException("Invalid or expired token");
                }

                User user = token.getUser();
                user.setPassword(passwordEncoder.encode(request.getNewPassword()));
                user.setStatus(UserStatus.ACTIVE);
                user.setEmailVerified(true);
                userRepository.save(user);

                Organization org = organizationRepository.findById(user.getTenantId())
                                .orElseThrow(() -> new ResourceNotFoundException("Organization", "id",
                                                user.getTenantId().toString()));

                org.setStatus(org.getTrialEndsAt() != null ? TenantStatus.TRIAL : TenantStatus.ACTIVE);
                organizationRepository.save(org);

                token.setIsUsed(true);
                activationTokenRepository.save(token);

                TenantAuditLog auditLog = TenantAuditLog.builder()
                                .performedBy(user.getEmail())
                                .actionType("ACTIVATED")
                                .newValue("Tenant activated")
                                .timestamp(java.time.LocalDateTime.now())
                                .build();
                auditLog.setId(java.util.UUID.randomUUID());
                auditLog.setTenantId(org.getId());
                auditLog.setVersion(0L);
                tenantAuditLogRepository.save(auditLog);

                return java.util.Map.of("message", "Account activated successfully");
        }

        /**
         * Map User entity to UserResponse DTO
         */
        private UserResponse mapToUserResponse(User user) {
                Set<String> capabilities = user.getRoles().stream()
                                .map(role -> UserRole.valueOf(role.getName()))
                                .flatMap(userRole -> roleCapabilityService.getCapabilitiesForRole(userRole).stream())
                                .map(Capability::name)
                                .collect(Collectors.toSet());

                return UserResponse.builder()
                                .id(user.getId())
                                .email(user.getEmail())
                                .firstName(user.getFirstName())
                                .lastName(user.getLastName())
                                .phone(user.getPhone())
                                .roles(user.getRoles().stream().map(Role::getName).collect(Collectors.toSet()))
                                .permissions(user.getRoles().stream()
                                                .filter(r -> r.getPermissions() != null)
                                                .flatMap(r -> r.getPermissions().stream())
                                                .map(com.construction.erp.auth.entity.Permission::getName)
                                                .collect(Collectors.toSet()))
                                .capabilities(capabilities)
                                .tenantId(user.getTenantId())
                                .isActive(user.getEnabled())
                                .emailVerified(user.getEmailVerified())
                                .build();
        }
}
