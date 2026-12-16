package com.piyush.employee_directory_backend.controller;

import com.piyush.employee_directory_backend.dto.ApiResponse;
import com.piyush.employee_directory_backend.dto.AuthResponse;
import com.piyush.employee_directory_backend.security.JwtService;
import com.piyush.employee_directory_backend.security.RefreshTokenStore;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final Logger log = LoggerFactory.getLogger(AuthController.class);

    private final AuthenticationManager authenticationManager;
    private final UserDetailsService userDetailsService;
    private final JwtService jwtService;
    private final RefreshTokenStore refreshTokenStore;

    public AuthController(
            AuthenticationManager authenticationManager,
            UserDetailsService userDetailsService,
            JwtService jwtService,
            RefreshTokenStore refreshTokenStore
    ) {
        this.authenticationManager = authenticationManager;
        this.userDetailsService = userDetailsService;
        this.jwtService = jwtService;
        this.refreshTokenStore = refreshTokenStore;
    }

    public record LoginRequest(
            @NotBlank(message = "Username is required") String username,
            @NotBlank(message = "Password is required") String password
    ) {}

    public record RefreshTokenRequest(
            @NotBlank(message = "Refresh token is required") String refreshToken
    ) {}

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest request) {
        String username = request.username().trim();
        log.info("POST /api/auth/login -> authenticating user={}", username);

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(username, request.password())
        );
        UserDetails userDetails = (UserDetails) authentication.getPrincipal();
        log.info("POST /api/auth/login -> authentication succeeded for user={}", userDetails.getUsername());

        return ResponseEntity.ok(ApiResponse.success("Login successful", issueTokenPair(userDetails)));
    }

    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<AuthResponse>> refresh(@Valid @RequestBody RefreshTokenRequest request) {
        String refreshToken = request.refreshToken().trim();
        log.info("POST /api/auth/refresh -> processing refresh token request");
        try {
            String username = jwtService.extractUsername(refreshToken);
            String tokenId = jwtService.extractTokenId(refreshToken);
            UserDetails userDetails = userDetailsService.loadUserByUsername(username);

            if (!jwtService.isRefreshTokenValid(refreshToken, userDetails) || !refreshTokenStore.isActive(tokenId)) {
                log.warn("POST /api/auth/refresh -> invalid, expired, or revoked tokenId={} for user={}", tokenId, username);
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(ApiResponse.error("Invalid, expired, or revoked refresh token", null));
            }

            refreshTokenStore.revoke(tokenId);
            log.info("POST /api/auth/refresh -> rotated refresh tokenId={} for user={}", tokenId, username);
            return ResponseEntity.ok(ApiResponse.success("Token refreshed successfully", issueTokenPair(userDetails)));
        } catch (Exception ex) {
            log.warn("POST /api/auth/refresh -> failed to refresh token: {}", ex.getMessage());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error("Invalid or expired refresh token", null));
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(@Valid @RequestBody RefreshTokenRequest request) {
        log.info("POST /api/auth/logout -> revoking refresh token");
        try {
            String tokenId = jwtService.extractTokenId(request.refreshToken().trim());
            refreshTokenStore.revoke(tokenId);
            log.debug("POST /api/auth/logout -> revoked tokenId={}", tokenId);
        } catch (Exception ex) {
            log.debug("POST /api/auth/logout -> unable to parse or revoke token during logout: {}", ex.getMessage());
        }
        return ResponseEntity.ok(ApiResponse.success("Logged out successfully", null));
    }

    private AuthResponse issueTokenPair(UserDetails userDetails) {
        String accessToken = jwtService.generateAccessToken(userDetails);
        String refreshToken = jwtService.generateRefreshToken(userDetails);
        String tokenId = jwtService.extractTokenId(refreshToken);
        refreshTokenStore.register(
                tokenId,
                jwtService.extractExpiration(refreshToken).toInstant()
        );
        log.debug("Issued new token pair for user={} with refreshTokenId={}", userDetails.getUsername(), tokenId);

        return new AuthResponse(
                accessToken,
                refreshToken,
                "Bearer",
                jwtService.getAccessExpirationSeconds(),
                userDetails.getUsername()
        );
    }
}