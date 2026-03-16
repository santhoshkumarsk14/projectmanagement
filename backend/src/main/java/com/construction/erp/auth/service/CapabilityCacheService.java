package com.construction.erp.auth.service;

import com.construction.erp.auth.entity.Role;
import com.construction.erp.auth.entity.User;
import com.construction.erp.auth.enums.Capability;
import com.construction.erp.auth.enums.UserRole;
import com.construction.erp.auth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class CapabilityCacheService {

    private final UserRepository userRepository;
    private final RoleCapabilityService roleCapabilityService;

    private static final String CAPABILITY_CACHE = "userCapabilities";

    /**
     * Get capabilities for a user, caching the result in Redis.
     */
    @Cacheable(value = CAPABILITY_CACHE, key = "#userId")
    public Set<Capability> getUserCapabilities(UUID userId) {
        log.info("Fetching capabilities for user {} from database (cache miss)", userId);

        User user = userRepository.findByIdWithRoles(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + userId));

        return user.getRoles().stream()
                .map(Role::getName)
                .map(UserRole::valueOf)
                .flatMap(role -> roleCapabilityService.getCapabilitiesForRole(role).stream())
                .collect(Collectors.toSet());
    }

    /**
     * Invalidate capability cache for a user when their role changes.
     */
    @CacheEvict(value = CAPABILITY_CACHE, key = "#userId")
    public void invalidateUserCapabilities(UUID userId) {
        log.info("Invalidated capability cache for user {}", userId);
    }
}
