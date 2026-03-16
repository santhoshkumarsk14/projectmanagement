package com.construction.erp.saas.service;

import com.construction.erp.auth.entity.ActivationToken;
import com.construction.erp.auth.entity.Role;
import com.construction.erp.auth.entity.User;
import com.construction.erp.auth.enums.UserStatus;
import com.construction.erp.auth.repository.ActivationTokenRepository;
import com.construction.erp.auth.repository.RoleRepository;
import com.construction.erp.auth.repository.UserRepository;
import com.construction.erp.organization.entity.Organization;
import com.construction.erp.organization.entity.TenantAuditLog;
import com.construction.erp.organization.enums.TenantStatus;
import com.construction.erp.organization.repository.OrganizationRepository;
import com.construction.erp.organization.repository.TenantAuditLogRepository;
import com.construction.erp.common.service.EmailService;
import com.construction.erp.saas.dto.CompanyOnboardingRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Service for Super Admin to manage the SaaS platform
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class SaaSAdminService {

        private final OrganizationRepository organizationRepository;
        private final UserRepository userRepository;
        private final RoleRepository roleRepository;
        private final PasswordEncoder passwordEncoder;
        private final ActivationTokenRepository activationTokenRepository;
        private final TenantAuditLogRepository tenantAuditLogRepository;
        private final EmailService emailService;
        private final PlatformBillingService platformBillingService;
        private final jakarta.persistence.EntityManager entityManager;

        /**
         * Onboard a new company
         * Puts tenant in PENDING_ACTIVATION and creates an Activation Token
         */
        @Transactional
        public Map<String, Object> onboardCompany(CompanyOnboardingRequest request, String performedByEmail) {
                log.info("Onboarding new company: {}", request.getOrganizationName());

                if (organizationRepository.existsByName(request.getOrganizationName())) {
                        throw new IllegalArgumentException("Organization already exists");
                }
                if (userRepository.existsByEmail(request.getAdminEmail())) {
                        throw new IllegalArgumentException("Email already registered");
                }

                UUID orgId = UUID.randomUUID();

                LocalDateTime trialEnd = request.getTrialDays() != null && request.getTrialDays() > 0
                                ? LocalDateTime.now().plusDays(request.getTrialDays())
                                : null;

                Organization organization = Organization.builder()
                                .name(request.getOrganizationName())
                                .country(request.getCountry())
                                .address(request.getAddress())
                                .isActive(true)
                                .status(TenantStatus.PENDING_ACTIVATION)
                                .subscriptionPlan(request.getSubscriptionPlan() != null ? request.getSubscriptionPlan()
                                                : "BASIC")
                                .trialEndsAt(trialEnd)
                                .subscriptionStatus("PENDING")
                                .onboardingDate(LocalDateTime.now())
                                .build();

                organization.setId(orgId);
                organization.setTenantId(orgId);
                organization.setVersion(0L); // Initialize version for optimistic locking
                organization = organizationRepository.save(organization);

                User adminUser = User.builder()
                                .email(request.getAdminEmail())
                                .password(passwordEncoder.encode(UUID.randomUUID().toString())) // Secure dummy password
                                .firstName(request.getAdminFirstName())
                                .lastName(request.getAdminLastName())
                                .enabled(true)
                                .emailVerified(false)
                                .status(UserStatus.INVITED)
                                .build();

                adminUser.setTenantId(orgId);

                Role orgAdminRole = roleRepository.findByNameAndIsSystemRoleTrue("ORG_ADMIN")
                                .orElseThrow(() -> new RuntimeException("ORG_ADMIN role not found."));
                adminUser.getRoles().add(orgAdminRole);

                adminUser = userRepository.save(adminUser);

                // Generate Activation Token
                UUID tokenId = UUID.randomUUID();
                String secureTokenStr = UUID.randomUUID().toString() + "-" + UUID.randomUUID().toString();
                ActivationToken token = ActivationToken.builder()
                                .user(adminUser)
                                .token(secureTokenStr)
                                .expiresAt(LocalDateTime.now().plusHours(24))
                                .isUsed(false)
                                .build();
                token.setId(tokenId);
                token.setTenantId(orgId);
                token.setVersion(0L);
                activationTokenRepository.save(token);

                // Audit Log
                TenantAuditLog auditLog = TenantAuditLog.builder()
                                .performedBy(performedByEmail)
                                .actionType("CREATED")
                                .newValue(String.format("Created organization %s with admin %s (Plan: %s)",
                                                request.getOrganizationName(), request.getAdminEmail(),
                                                request.getSubscriptionPlan()))
                                .timestamp(LocalDateTime.now())
                                .build();
                auditLog.setId(UUID.randomUUID());
                auditLog.setTenantId(orgId);
                auditLog.setVersion(0L);
                tenantAuditLogRepository.save(auditLog);

                log.info("Company onboarded (PENDING ACTIVATION). Org ID: {}, Admin ID: {}. Activation token generated.",
                                orgId,
                                adminUser.getId());

                // Send activation email
                emailService.sendActivationEmail(request.getAdminEmail(), request.getOrganizationName(),
                                secureTokenStr);

                Map<String, Object> response = new HashMap<>();
                response.put("organizationId", orgId);
                response.put("adminId", adminUser.getId());
                response.put("activationToken", secureTokenStr); // For debug/testing purposes
                response.put("message", "Activation email sent to company admin.");
                return response;
        }

        public Map<String, Object> getPlatformInsights() {
                log.info("Fetching platform insights for Super Admin");

                // Disable tenant filter for Organization queries
                org.hibernate.Session session = entityManager.unwrap(org.hibernate.Session.class);
                session.disableFilter("tenantFilter");

                Map<String, Object> insights = new HashMap<>();

                List<Organization> organizations = organizationRepository.findAll();
                insights.put("totalCompanies", organizations.size());

                long activeCount = organizations.stream()
                                .filter(o -> o.getStatus() == TenantStatus.ACTIVE)
                                .count();
                long trialCount = organizations.stream()
                                .filter(o -> o.getStatus() == TenantStatus.TRIAL)
                                .count();
                long suspendedCount = organizations.stream()
                                .filter(o -> o.getStatus() == TenantStatus.SUSPENDED)
                                .count();
                long pendingCount = organizations.stream()
                                .filter(o -> o.getStatus() == TenantStatus.PENDING_ACTIVATION)
                                .count();

                insights.put("activeCompanies", activeCount + trialCount);
                insights.put("activeCount", activeCount);
                insights.put("trialCount", trialCount);
                insights.put("suspendedCount", suspendedCount);
                insights.put("pendingActivationCount", pendingCount);

                insights.put("totalUsers", userRepository.count());

                // Plan distribution
                Map<String, Long> planDistribution = new HashMap<>();
                organizations.forEach(org -> {
                        String plan = org.getSubscriptionPlan() != null ? org.getSubscriptionPlan() : "NONE";
                        planDistribution.put(plan, planDistribution.getOrDefault(plan, 0L) + 1);
                });
                insights.put("planDistribution", planDistribution);

                // Trials expiring within 7 days
                LocalDateTime sevenDaysLater = LocalDateTime.now().plusDays(7);
                List<Map<String, Object>> expiringTrials = organizations.stream()
                                .filter(o -> o.getStatus() == TenantStatus.TRIAL
                                                && o.getTrialEndsAt() != null
                                                && o.getTrialEndsAt().isBefore(sevenDaysLater))
                                .map(o -> {
                                        Map<String, Object> m = new HashMap<>();
                                        m.put("id", o.getId());
                                        m.put("name", o.getName());
                                        m.put("trialEndsAt", o.getTrialEndsAt());
                                        long daysLeft = java.time.Duration.between(LocalDateTime.now(), o.getTrialEndsAt()).toDays();
                                        m.put("daysLeft", Math.max(daysLeft, 0));
                                        return m;
                                })
                                .toList();
                insights.put("expiringTrials", expiringTrials);

                // Subscriptions ending this month
                LocalDateTime monthStart = LocalDateTime.now().withDayOfMonth(1).withHour(0).withMinute(0);
                LocalDateTime monthEnd = monthStart.plusMonths(1);
                List<Map<String, Object>> endingSubs = organizations.stream()
                                .filter(o -> o.getSubscriptionEndDate() != null
                                                && o.getSubscriptionEndDate().isAfter(monthStart)
                                                && o.getSubscriptionEndDate().isBefore(monthEnd))
                                .map(o -> {
                                        Map<String, Object> m = new HashMap<>();
                                        m.put("id", o.getId());
                                        m.put("name", o.getName());
                                        m.put("subscriptionEndDate", o.getSubscriptionEndDate());
                                        m.put("subscriptionPlan", o.getSubscriptionPlan());
                                        return m;
                                })
                                .toList();
                insights.put("endingSubscriptions", endingSubs);

                // Per-org user counts (compact list for dashboard)
                List<Map<String, Object>> orgSummaries = organizations.stream()
                                .map(o -> {
                                        Map<String, Object> m = new HashMap<>();
                                        m.put("id", o.getId());
                                        m.put("name", o.getName());
                                        m.put("status", o.getStatus() != null ? o.getStatus().name() : "UNKNOWN");
                                        m.put("userCount", userRepository.countByTenantIdAndIsDeletedFalse(o.getId()));
                                        m.put("subscriptionPlan", o.getSubscriptionPlan());
                                        m.put("subscriptionEndDate", o.getSubscriptionEndDate());
                                        m.put("trialEndsAt", o.getTrialEndsAt());
                                        return m;
                                })
                                .toList();
                insights.put("orgSummaries", orgSummaries);

                return insights;
        }

        /**
         * Resend activation email for a pending organization
         */
        @Transactional
        public Map<String, Object> resendActivation(UUID orgId) {
                log.info("Resending activation for org {}", orgId);
                Organization org = organizationRepository.findById(orgId)
                                .orElseThrow(() -> new IllegalArgumentException("Organization not found"));

                if (org.getStatus() != TenantStatus.PENDING_ACTIVATION) {
                        throw new IllegalStateException("Organization is not pending activation (status: " + org.getStatus() + ")");
                }

                // Find admin user for this tenant
                List<User> tenantUsers = userRepository.findByTenantId(orgId);
                if (tenantUsers.isEmpty()) {
                        throw new IllegalStateException("No admin user found for this organization");
                }
                User adminUser = tenantUsers.get(0);

                // Generate new activation token
                String secureTokenStr = UUID.randomUUID().toString() + "-" + UUID.randomUUID().toString();
                ActivationToken token = ActivationToken.builder()
                                .user(adminUser)
                                .token(secureTokenStr)
                                .expiresAt(LocalDateTime.now().plusHours(24))
                                .isUsed(false)
                                .build();
                token.setId(UUID.randomUUID());
                token.setTenantId(orgId);
                token.setVersion(0L);
                activationTokenRepository.save(token);

                emailService.sendActivationEmail(adminUser.getEmail(), org.getName(), secureTokenStr);

                Map<String, Object> response = new HashMap<>();
                response.put("message", "Activation email resent to " + adminUser.getEmail());
                response.put("organizationId", orgId);
                return response;
        }

        public List<Organization> getAllCompanies() {
                // Disable tenant filter for Organization queries - Organization IS the tenant table
                // and should not be filtered by tenantId (each row IS a tenant)
                org.hibernate.Session session = entityManager.unwrap(org.hibernate.Session.class);
                session.disableFilter("tenantFilter");
                return organizationRepository.findAll();
        }

        @Transactional
        public Organization updateCompanyStatus(UUID orgId, boolean isActive, String performedByEmail) {
                log.info("Updating status for company {}: {}", orgId, isActive ? "ACTIVE" : "SUSPENDED");
                Organization organization = organizationRepository.findById(orgId)
                                .orElseThrow(() -> new IllegalArgumentException("Company not found"));

                String oldStatus = organization.getStatus() != null ? organization.getStatus().name() : "UNKNOWN";

                organization.setIsActive(isActive);
                organization.setStatus(isActive ? TenantStatus.ACTIVE : TenantStatus.SUSPENDED);
                organization.setSubscriptionStatus(isActive ? "ACTIVE" : "SUSPENDED");

                organization = organizationRepository.save(organization);

                TenantAuditLog auditLog = TenantAuditLog.builder()
                                .performedBy(performedByEmail)
                                .actionType(isActive ? "ACTIVATED" : "SUSPENDED")
                                .oldValue("Status: " + oldStatus)
                                .newValue("Status: " + organization.getStatus().name())
                                .timestamp(LocalDateTime.now())
                                .build();
                auditLog.setId(UUID.randomUUID());
                auditLog.setTenantId(orgId);
                auditLog.setVersion(0L);
                tenantAuditLogRepository.save(auditLog);

                /**
                 * Session invalidation on suspension - Planned enhancement
                 * Current limitation: Active user sessions remain valid until JWT expiration
                 * Future: Implement session tracking and force logout on suspension
                 * Options: Redis session store, JWT blacklist, or token revocation endpoint
                 */

                return organization;
        }

        @Transactional
        public Organization updateCompanySubscription(UUID orgId, String plan, String performedByEmail) {
                log.info("Updating subscription for company {} to {}", orgId, plan);
                Organization organization = organizationRepository.findById(orgId)
                                .orElseThrow(() -> new IllegalArgumentException("Company not found"));

                String oldPlan = organization.getSubscriptionPlan();
                organization.setSubscriptionPlan(plan);
                organization = organizationRepository.save(organization);

                TenantAuditLog auditLog = TenantAuditLog.builder()
                                .performedBy(performedByEmail)
                                .actionType("PLAN_CHANGED")
                                .oldValue("Plan: " + oldPlan)
                                .newValue("Plan: " + plan)
                                .timestamp(LocalDateTime.now())
                                .build();
                auditLog.setId(UUID.randomUUID());
                auditLog.setTenantId(orgId);
                auditLog.setVersion(0L);
                tenantAuditLogRepository.save(auditLog);

                // Auto-generate a PLAN_CHANGE invoice for the new plan (if not FREE)
                if (plan != null && !"FREE".equalsIgnoreCase(plan)) {
                        try {
                                platformBillingService.generatePlanChangeInvoice(
                                        orgId, plan, oldPlan,
                                        com.construction.erp.saas.enums.BillingPeriod.MONTHLY,
                                        performedByEmail);
                                log.info("Auto-generated PLAN_CHANGE invoice for org {} → plan {}", orgId, plan);
                        } catch (Exception e) {
                                log.warn("Failed to auto-generate plan change invoice for org {}: {}", orgId, e.getMessage());
                        }
                }

                return organization;
        }
}
