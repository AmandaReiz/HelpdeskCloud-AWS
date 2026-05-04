package com.amandareiz.helpdesk.auth;

import com.amandareiz.helpdesk.security.AppUserPrincipal;
import com.amandareiz.helpdesk.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthService(AuthenticationManager authenticationManager, JwtService jwtService) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.password())
        );

        AppUserPrincipal principal = (AppUserPrincipal) authentication.getPrincipal();
        String token = jwtService.generateToken(principal);

        String role = principal.getAuthorities().stream().findFirst()
                .map(Object::toString)
                .orElse("ROLE_USER");

        return new AuthResponse(token, "Bearer", principal.getId(), principal.getUsername(), role);
    }
}
