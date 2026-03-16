package com.construction.erp.auth.repository;

import com.construction.erp.auth.entity.User;
import com.construction.erp.auth.enums.UserRole;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Repository for User Entity
 */
@Repository
public interface UserRepository extends JpaRepository<User, UUID> {

    Optional<User> findByEmail(String email);

    @EntityGraph(attributePaths = {"roles", "roles.permissions"})
    @Query("SELECT u FROM User u WHERE u.email = :email")
    Optional<User> findByEmailWithRoles(@Param("email") String email);

    @EntityGraph(attributePaths = {"roles", "roles.permissions"})
    @Query("SELECT u FROM User u WHERE u.id = :id")
    Optional<User> findByIdWithRoles(@Param("id") UUID id);

    Optional<User> findByEmailAndTenantId(String email, UUID tenantId);

    List<User> findByTenantIdAndIsDeletedFalse(UUID tenantId);

    @Query("SELECT u FROM User u JOIN u.roles r WHERE u.tenantId = :tenantId AND r.name = :role AND u.isDeleted = false")
    List<User> findByTenantIdAndRoleAndIsDeletedFalse(@Param("tenantId") UUID tenantId, @Param("role") UserRole role);

    boolean existsByEmail(String email);

    Optional<User> findByResetPasswordToken(String token);

    @EntityGraph(attributePaths = {"roles"})
    Optional<User> findByRefreshToken(String refreshToken);

    List<User> findByTenantId(UUID tenantId);

    @Query("SELECT u FROM User u JOIN u.roles r WHERE u.tenantId = :tenantId AND r.name = :roleName AND u.isDeleted = false")
    List<User> findByTenantIdAndRoleNameAndIsDeletedFalse(@Param("tenantId") UUID tenantId, @Param("roleName") String roleName);

    long countByTenantIdAndIsDeletedFalse(UUID tenantId);
}
