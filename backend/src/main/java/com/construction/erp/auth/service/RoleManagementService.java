package com.construction.erp.auth.service;

import com.construction.erp.auth.dto.CreateRoleRequest;
import com.construction.erp.auth.dto.PermissionDto;
import com.construction.erp.auth.dto.RoleDto;
import com.construction.erp.auth.entity.Permission;
import com.construction.erp.auth.entity.Role;
import com.construction.erp.auth.repository.PermissionRepository;
import com.construction.erp.auth.repository.RoleRepository;
import com.construction.erp.common.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class RoleManagementService {

    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;

    /**
     * Get all roles for a specfic tenant, plus any system roles that apply
     */
    public List<RoleDto> getAllRoles(UUID tenantId) {
        // Find tenant-specific roles
        List<Role> tenantRoles = roleRepository.findByTenantIdAndIsDeletedFalse(tenantId);

        return tenantRoles.stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    /**
     * Get all available system permissions
     */
    public List<PermissionDto> getAllPermissions() {
        return permissionRepository.findAll().stream()
                .map(this::mapPermissionToDto)
                .collect(Collectors.toList());
    }

    /**
     * Create a new custom role for a tenant
     */
    @Transactional
    public RoleDto createRole(UUID tenantId, CreateRoleRequest request) {
        // Check if role name already exists for this tenant
        roleRepository.findByNameAndTenantId(request.getName(), tenantId).ifPresent(r -> {
            throw new IllegalArgumentException("Role with name " + request.getName() + " already exists.");
        });

        // Determine permissions
        Set<Permission> assignedPermissions = new HashSet<>();
        if (request.getPermissionIds() != null && !request.getPermissionIds().isEmpty()) {
            assignedPermissions = new HashSet<>(permissionRepository.findAllById(request.getPermissionIds()));
        }

        Role newRole = Role.builder()
                .name(request.getName().toUpperCase().replaceAll("\\s+", "_"))
                .description(request.getDescription())
                .isSystemRole(false)
                .isActive(true)
                .permissions(assignedPermissions)
                .build();
        newRole.setTenantId(tenantId); // Inherited from BaseEntity

        Role savedRole = roleRepository.save(newRole);
        log.info("Created custom role: {} for tenant: {}", savedRole.getName(), tenantId);

        return mapToDto(savedRole);
    }

    /**
     * Update an existing custom role
     */
    @Transactional
    public RoleDto updateRole(UUID tenantId, UUID roleId, CreateRoleRequest request) {
        Role role = roleRepository.findById(roleId)
                .orElseThrow(() -> new ResourceNotFoundException("Role", "id", roleId));

        // Enforce tenant isolation
        if (!role.getTenantId().equals(tenantId)) {
            throw new org.springframework.security.access.AccessDeniedException("Cannot modify external role.");
        }

        // Prevent modification of system roles by regular users
        if (Boolean.TRUE.equals(role.getIsSystemRole())) {
            throw new IllegalArgumentException("Cannot modify system roles.");
        }

        role.setDescription(request.getDescription());

        // Name update only if different and doesn't conflict
        if (!role.getName().equalsIgnoreCase(request.getName())) {
            String newName = request.getName().toUpperCase().replaceAll("\\s+", "_");
            roleRepository.findByNameAndTenantId(newName, tenantId).ifPresent(r -> {
                throw new IllegalArgumentException("Role with name " + newName + " already exists.");
            });
            role.setName(newName);
        }

        // Update permissions
        if (request.getPermissionIds() != null) {
            Set<Permission> assignedPermissions = new HashSet<>(
                    permissionRepository.findAllById(request.getPermissionIds()));
            role.setPermissions(assignedPermissions);
        }

        Role updatedRole = roleRepository.save(role);
        return mapToDto(updatedRole);
    }

    /**
     * Delete a custom role
     */
    @Transactional
    public void deleteRole(UUID tenantId, UUID roleId) {
        Role role = roleRepository.findById(roleId)
                .orElseThrow(() -> new ResourceNotFoundException("Role", "id", roleId));

        if (!role.getTenantId().equals(tenantId)) {
            throw new org.springframework.security.access.AccessDeniedException("Cannot modify external role.");
        }

        if (Boolean.TRUE.equals(role.getIsSystemRole())) {
            throw new IllegalArgumentException("Cannot delete system roles.");
        }

        // Soft delete
        role.setIsDeleted(true);
        roleRepository.save(role);
    }

    private RoleDto mapToDto(Role role) {
        return RoleDto.builder()
                .id(role.getId())
                .name(role.getName())
                .description(role.getDescription())
                .isSystemRole(role.getIsSystemRole())
                .permissions(role.getPermissions().stream().map(this::mapPermissionToDto).collect(Collectors.toList()))
                .createdAt(role.getCreatedAt())
                .build();
    }

    private PermissionDto mapPermissionToDto(Permission permission) {
        return PermissionDto.builder()
                .id(permission.getId())
                .name(permission.getName())
                .resource(permission.getResource())
                .action(permission.getAction())
                .description(permission.getDescription())
                .category(permission.getCategory())
                .build();
    }
}
