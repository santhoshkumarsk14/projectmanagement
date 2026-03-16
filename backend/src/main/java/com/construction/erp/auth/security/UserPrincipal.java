package com.construction.erp.auth.security;

import com.construction.erp.auth.entity.User;
import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;

import java.util.Collection;
import java.util.UUID;

/**
 * Custom UserDetails implementation holding the Tenant ID and User ID.
 * Extracted by GovernanceEngine for capability enforcement.
 */
@Getter
public class UserPrincipal extends org.springframework.security.core.userdetails.User {

    private final UUID id;
    private final UUID tenantId;

    public UserPrincipal(User user, Collection<? extends GrantedAuthority> authorities) {
        super(user.getEmail(), user.getPassword(), user.isEnabled(), true, true, true, authorities);
        this.id = user.getId();
        this.tenantId = user.getTenantId();
    }
}
