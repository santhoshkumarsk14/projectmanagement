package com.construction.erp.auth.security;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;

/**
 * Utility for hashing tokens before database storage.
 * Uses SHA-256 (deterministic) so hashed tokens can be looked up via query.
 * This ensures that if the database is compromised, raw refresh tokens
 * cannot be extracted and used to impersonate users.
 */
public final class TokenHashUtil {

    private TokenHashUtil() {
        // Utility class
    }

    /**
     * Hashes a token using SHA-256 for safe database storage.
     * 
     * @param rawToken the plaintext token (e.g., a JWT refresh token)
     * @return the hex-encoded SHA-256 hash
     */
    public static String hashToken(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) {
            throw new IllegalArgumentException("Token must not be null or blank");
        }
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(rawToken.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            // SHA-256 is guaranteed to be available in every JVM
            throw new IllegalStateException("SHA-256 not available", e);
        }
    }
}
