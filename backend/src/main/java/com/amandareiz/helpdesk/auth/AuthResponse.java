package com.amandareiz.helpdesk.auth;

public record AuthResponse(
        String accessToken,
        String tokenType,
        Long userId,
        String email,
        String role
) {
}
