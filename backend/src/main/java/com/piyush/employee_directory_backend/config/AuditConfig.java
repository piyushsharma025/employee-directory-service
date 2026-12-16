package com.piyush.employee_directory_backend.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.domain.AuditorAware;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.Optional;

@Configuration
@EnableJpaAuditing(auditorAwareRef = "auditorProvider")
public class AuditConfig {

    private static final Logger log = LoggerFactory.getLogger(AuditConfig.class);

    @Bean
    public AuditorAware<String> auditorProvider() {
        log.info("Registering AuditorAware bean 'auditorProvider' for JPA auditing");
        return () -> {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth == null || !auth.isAuthenticated() || auth instanceof AnonymousAuthenticationToken) {
                log.debug("No authenticated principal found for JPA auditing; resolving auditor to 'system'");
                return Optional.of("system");
            }
            String actor = auth.getName();
            log.debug("Resolved JPA auditor to actor={}", actor);
            return Optional.ofNullable(actor);
        };
    }
}