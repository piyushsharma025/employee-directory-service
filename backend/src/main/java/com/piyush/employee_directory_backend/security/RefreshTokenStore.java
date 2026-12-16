package com.piyush.employee_directory_backend.security;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class RefreshTokenStore {

    private static final Logger log = LoggerFactory.getLogger(RefreshTokenStore.class);

    private final Map<String, Instant> activeTokenIds = new ConcurrentHashMap<>();

    public void register(String tokenId, Instant expiresAt) {
        cleanupExpired();
        activeTokenIds.put(tokenId, expiresAt);
        log.debug("Registered refresh tokenId={} (activeCount={})", tokenId, activeTokenIds.size());
    }

    public boolean isActive(String tokenId) {
        cleanupExpired();
        Instant expiry = activeTokenIds.get(tokenId);
        boolean active = expiry != null && expiry.isAfter(Instant.now());
        log.debug("Checked refresh tokenId={} -> active={}", tokenId, active);
        return active;
    }

    public void revoke(String tokenId) {
        if (tokenId != null) {
            Instant removed = activeTokenIds.remove(tokenId);
            if (removed != null) {
                log.info("Revoked refresh tokenId={} (remainingActiveCount={})", tokenId, activeTokenIds.size());
            } else {
                log.debug("Revoke requested for unknown or already removed tokenId={}", tokenId);
            }
        } else {
            log.debug("Revoke skipped because tokenId was null");
        }
    }

    private void cleanupExpired() {
        Instant now = Instant.now();
        int beforeSize = activeTokenIds.size();
        activeTokenIds.entrySet().removeIf(entry -> !entry.getValue().isAfter(now));
        int removedCount = beforeSize - activeTokenIds.size();
        if (removedCount > 0) {
            log.debug("Cleaned up {} expired refresh tokens (remainingActiveCount={})", removedCount, activeTokenIds.size());
        }
    }
}