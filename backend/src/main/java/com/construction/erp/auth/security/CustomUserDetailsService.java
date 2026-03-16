package com.construction.erp.auth.security;

import com.construction.erp.auth.entity.Role;
import com.construction.erp.auth.entity.User;
import com.construction.erp.auth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.HashSet;
import java.util.Set;

/**
 * Custom UserDetailsService for Spring Security
 */
@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        User user = userRepository.findByEmailWithRoles(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + email));

        if (!user.isEnabled() || user.getIsDeleted()) {
            throw new UsernameNotFoundException("User account is inactive or deleted");
        }

        return new UserPrincipal(user, getAuthorities(user));
    }

    private Collection<? extends GrantedAuthority> getAuthorities(User user) {
        Set<SimpleGrantedAuthority> authorities = new HashSet<>();

        user.getRoles().forEach(role -> {
            authorities.add(new SimpleGrantedAuthority("ROLE_" + role.getName()));
            addRolePermissions(role, authorities);
        });

        return authorities;
    }

    private void addRolePermissions(Role role, Set<SimpleGrantedAuthority> authorities) {
        // Add direct permissions
        if (role.getPermissions() != null) {
            role.getPermissions().forEach(p -> authorities.add(new SimpleGrantedAuthority(p.getName())));
        }

        // Add inherited permissions from parent roles
        if (role.getParentRole() != null) {
            addRolePermissions(role.getParentRole(), authorities);
        }
    }

    /**
     * Get User Entity by Username (for custom logic)
     */
    @Transactional(readOnly = true)
    public User getUserByUsername(String email) {
        return userRepository.findByEmailWithRoles(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + email));
    }
}
