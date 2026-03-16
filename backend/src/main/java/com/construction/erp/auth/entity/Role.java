package com.construction.erp.auth.entity;

import com.construction.erp.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import java.util.HashSet;
import java.util.Set;

/**
 * Role Entity (Tenant-scoped)
 * Supports predefined system roles and custom organizational roles
 */
@Entity
@Table(name = "roles", uniqueConstraints = {
        @UniqueConstraint(name = "uk_role_tenant", columnNames = { "tenant_id", "name" })
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Role extends BaseEntity {

    @Column(nullable = false, length = 50)
    private String name;

    @Column(length = 255)
    private String description;

    @Builder.Default
    @Column(name = "level")
    private Integer level = 5;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_role_id", columnDefinition = "CHAR(36)")
    private Role parentRole;

    @Builder.Default
    @Column(name = "is_system_role")
    private Boolean isSystemRole = false;

    @Builder.Default
    @Column(name = "is_active")
    private Boolean isActive = true;

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(name = "role_permissions", joinColumns = @JoinColumn(name = "role_id", columnDefinition = "CHAR(36)"), inverseJoinColumns = @JoinColumn(name = "permission_id", columnDefinition = "CHAR(36)"))
    @Builder.Default
    private Set<Permission> permissions = new HashSet<>();

}
