package com.piyush.employee_directory_backend.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.List;
import java.util.Objects;
import java.util.UUID;

@Service
public class JwtService {

    private static final Logger log = LoggerFactory.getLogger(JwtService.class);

    private static final String CLAIM_TYPE = "typ";
    private static final String TYPE_ACCESS = "ACCESS";
    private static final String TYPE_REFRESH = "REFRESH";

    private final SecretKey signingKey;
    private final long accessExpirationMs;
    private final long refreshExpirationMs;

    public JwtService(
            @Value("${app.jwt.secret}") String secret,
            @Value("${app.jwt.access-token-expiration-ms:900000}") long accessExpirationMs,
            @Value("${app.jwt.refresh-token-expiration-ms:604800000}") long refreshExpirationMs
    ) {
        if (secret == null || secret.isBlank()) {
            log.error("JWT initialization failed: app.jwt.secret is null or blank");
            throw new IllegalArgumentException("app.jwt.secret must not be null or blank");
        }
        this.signingKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.accessExpirationMs = accessExpirationMs;
        this.refreshExpirationMs = refreshExpirationMs;
        log.info("Initialized JwtService (accessExpirationMs={}, refreshExpirationMs={})",
                accessExpirationMs, refreshExpirationMs);
    }

    public String generateAccessToken(UserDetails userDetails) {
        Date now = new Date();
        String tokenId = UUID.randomUUID().toString();
        List<String> roles = userDetails.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .toList();

        log.debug("Generating ACCESS tokenId={} for user={} with roles={}",
                tokenId, userDetails.getUsername(), roles);

        return Jwts.builder()
                .id(tokenId)
                .subject(userDetails.getUsername())
                .claim("roles", roles)
                .claim(CLAIM_TYPE, TYPE_ACCESS)
                .issuedAt(now)
                .expiration(new Date(now.getTime() + accessExpirationMs))
                .signWith(signingKey)
                .compact();
    }

    public String generateRefreshToken(UserDetails userDetails) {
        Date now = new Date();
        String tokenId = UUID.randomUUID().toString();

        log.debug("Generating REFRESH tokenId={} for user={}", tokenId, userDetails.getUsername());

        return Jwts.builder()
                .id(tokenId)
                .subject(userDetails.getUsername())
                .claim(CLAIM_TYPE, TYPE_REFRESH)
                .issuedAt(now)
                .expiration(new Date(now.getTime() + refreshExpirationMs))
                .signWith(signingKey)
                .compact();
    }

    public String extractUsername(String token) {
        return parseClaims(token).getSubject();
    }

    public String extractTokenId(String token) {
        return parseClaims(token).getId();
    }

    public Date extractExpiration(String token) {
        return parseClaims(token).getExpiration();
    }

    public boolean isAccessTokenValid(String token, UserDetails userDetails) {
        return isTokenValidForType(token, userDetails, TYPE_ACCESS);
    }

    public boolean isRefreshTokenValid(String token, UserDetails userDetails) {
        return isTokenValidForType(token, userDetails, TYPE_REFRESH);
    }

    private boolean isTokenValidForType(String token, UserDetails userDetails, String expectedType) {
        try {
            Claims claims = parseClaims(token);
            String tokenId = claims.getId();
            String subject = claims.getSubject();
            Date expiration = claims.getExpiration();
            String actualType = claims.get(CLAIM_TYPE, String.class);

            boolean valid = Objects.equals(expectedType, actualType)
                    && subject != null
                    && Objects.equals(subject, userDetails.getUsername())
                    && expiration != null
                    && expiration.after(new Date());

            if (!valid) {
                log.warn("JWT validation failed for tokenId={}, expectedType={}, actualType={}, subject={}, expectedUser={}",
                        tokenId, expectedType, actualType, subject, userDetails.getUsername());
            } else {
                log.debug("JWT validated successfully for tokenId={}, type={}, user={}",
                        tokenId, expectedType, subject);
            }
            return valid;
        } catch (JwtException | IllegalArgumentException ex) {
            log.warn("JWT parsing/validation error for expectedType={}: {}", expectedType, ex.getMessage());
            return false;
        }
    }

    public long getAccessExpirationSeconds() {
        return accessExpirationMs / 1000;
    }

    private Claims parseClaims(String token) {
        return Jwts.parser()
                .verifyWith(signingKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}