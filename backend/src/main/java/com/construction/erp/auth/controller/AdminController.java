package com.construction.erp.auth.controller;

import com.construction.erp.auth.entity.User;
import com.construction.erp.auth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import com.construction.erp.security.annotation.RequireCapability;
import com.construction.erp.auth.enums.Capability;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UserRepository userRepository;
    private final com.construction.erp.worker.repository.WorkerDocumentRepository workerDocumentRepository;
    private final com.construction.erp.auth.repository.RoleRepository roleRepository;
    private final org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

    @GetMapping("/users")
    @RequireCapability(Capability.USER_READ)
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userRepository
                .findByTenantIdAndIsDeletedFalse(com.construction.erp.security.TenantContext.getCurrentTenant()));
    }

    @PostMapping("/users")
    @RequireCapability(Capability.USER_CREATE)
    public ResponseEntity<User> createUser(@RequestBody com.construction.erp.auth.dto.CreateUserRequest request) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("User with email already exists");
        }

        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .phone(request.getPhone())
                .enabled(true)
                .emailVerified(true)
                .build();
        user.setTenantId(tenantId);

        if (request.getRoleIds() != null && !request.getRoleIds().isEmpty()) {
            java.util.List<com.construction.erp.auth.entity.Role> assignedRoles = roleRepository
                    .findAllById(request.getRoleIds());
            // Verify roles belong to same tenant or are system roles
            for (com.construction.erp.auth.entity.Role r : assignedRoles) {
                if (!Boolean.TRUE.equals(r.getIsSystemRole()) && !r.getTenantId().equals(tenantId)) {
                    throw new org.springframework.security.access.AccessDeniedException("Cannot assign external role");
                }
            }
            user.setRoles(new java.util.HashSet<>(assignedRoles));
        }

        return ResponseEntity.ok(userRepository.save(user));
    }

    @PutMapping("/users/{id}/status")
    @RequireCapability(Capability.USER_UPDATE)
    public ResponseEntity<User> updateUserStatus(@PathVariable java.util.UUID id,
            @RequestBody Map<String, String> statusUpdate) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));

        String newStatus = statusUpdate.get("status");
        if ("ACTIVE".equalsIgnoreCase(newStatus)) {
            user.setEnabled(true);
        } else if ("LOCKED".equalsIgnoreCase(newStatus) || "INACTIVE".equalsIgnoreCase(newStatus)) {
            user.setEnabled(false);
        }

        return ResponseEntity.ok(userRepository.save(user));
    }

    @PutMapping("/users/{id}/roles")
    @RequireCapability(Capability.USER_UPDATE)
    public ResponseEntity<User> updateUserRoles(@PathVariable java.util.UUID id,
            @RequestBody java.util.List<UUID> roleIds) {
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));

        if (!user.getTenantId().equals(tenantId)) {
            throw new org.springframework.security.access.AccessDeniedException(
                    "Cannot modify user from different tenant");
        }

        java.util.List<com.construction.erp.auth.entity.Role> assignedRoles = roleRepository.findAllById(roleIds);
        for (com.construction.erp.auth.entity.Role r : assignedRoles) {
            if (!Boolean.TRUE.equals(r.getIsSystemRole()) && !r.getTenantId().equals(tenantId)) {
                throw new org.springframework.security.access.AccessDeniedException("Cannot assign external role");
            }
        }

        user.setRoles(new java.util.HashSet<>(assignedRoles));
        return ResponseEntity.ok(userRepository.save(user));
    }

    @GetMapping("/stats")
    @RequireCapability(Capability.SETTINGS_READ)
    public ResponseEntity<Map<String, Object>> getSystemStats() {
        Map<String, Object> stats = new HashMap<>();
        UUID tenantId = com.construction.erp.security.TenantContext.getCurrentTenant();

        long totalUsers = userRepository.findByTenantIdAndIsDeletedFalse(tenantId).size();
        long activeUsers = userRepository.findByTenantIdAndIsDeletedFalse(tenantId).stream().filter(User::isEnabled)
                .count();

        // Real compliance score: % of documents not expired
        List<com.construction.erp.worker.entity.WorkerDocument> documents = workerDocumentRepository.findByTenantId(tenantId);

        long expiredCount = documents.stream()
                .filter(d -> d.getExpiryDate() != null && d.getExpiryDate().isBefore(java.time.LocalDate.now()))
                .count();

        int complianceScore = documents.isEmpty() ? 100
                : (int) ((documents.size() - expiredCount) * 100 / documents.size());

        stats.put("totalUsers", totalUsers);
        stats.put("activeUsers", activeUsers);
        // Storage calculation: just a count of documents for now as a proxy for 'usage'
        stats.put("storageUsed", documents.size());
        stats.put("complianceScore", complianceScore);

        return ResponseEntity.ok(stats);
    }
}
