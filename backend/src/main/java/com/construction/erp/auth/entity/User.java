package com.construction.erp.auth.entity;

import com.construction.erp.auth.enums.UserStatus;
import com.construction.erp.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

import java.util.HashSet;
import java.util.Set;

/**
 * User Entity for Authentication & Authorization
 * Supports Multi-tenant SaaS with tenant_id (inherited from BaseEntity)
 */
@Entity
@Table(name = "users", indexes = {
        @Index(name = "idx_email", columnList = "email"),
        @Index(name = "idx_tenant_id", columnList = "tenant_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User extends BaseEntity {

    // Explicit getter for stream filters using method reference User::isEnabled
    public boolean isEnabled() {
        return Boolean.TRUE.equals(this.enabled);
    }

    @Column(nullable = false, unique = true, length = 100)
    private String email;

    @Column(nullable = false)
    private String password;

    @Column(nullable = false, length = 100)
    private String firstName;

    @Column(nullable = false, length = 100)
    private String lastName;

    @Column(length = 20)
    private String phone;

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(name = "user_roles", joinColumns = @JoinColumn(name = "user_id", columnDefinition = "CHAR(36)"), inverseJoinColumns = @JoinColumn(name = "role_id", columnDefinition = "CHAR(36)"))
    @Builder.Default
    private Set<Role> roles = new HashSet<>();

    @Builder.Default
    @Column(nullable = false)
    private Boolean enabled = true;

    @Builder.Default
    @Column(nullable = false)
    private Boolean emailVerified = false;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private UserStatus status;

    @Column(length = 500)
    private String profileImage;

    // Reset password token
    @Column(length = 255)
    private String resetPasswordToken;

    @Column
    private Long resetPasswordTokenExpiry;

    // Refresh token for JWT
    @Column(length = 500)
    private String refreshToken;

    @Column
    private Long refreshTokenExpiry;

    @PrePersist
    protected void onCreate() {
        super.onCreate();
        if (enabled == null) {
            enabled = true;
        }
        if (emailVerified == null) {
            emailVerified = false;
        }
    }

}
