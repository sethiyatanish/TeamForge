package com.kodvix.saas_platform.controller;

import com.kodvix.saas_platform.dto.request.CreateAgentRequest;
import com.kodvix.saas_platform.dto.request.LoginRequest;
import com.kodvix.saas_platform.dto.request.RegisterRequest;
import com.kodvix.saas_platform.dto.response.ApiResponse;
import com.kodvix.saas_platform.dto.response.AuthResponse;
import com.kodvix.saas_platform.dto.response.UserResponse;
import com.kodvix.saas_platform.model.User;
import com.kodvix.saas_platform.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserResponse>> getCurrentUser(
            @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(
                ApiResponse.success("User profile fetched",
                        authService.mapToUserResponse(user)));
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<UserResponse>> updateProfile(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(
                ApiResponse.success("Profile updated",
                        authService.updateProfile(user, request)));
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(
            @Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(201).body(
                ApiResponse.success("Admin registered successfully",
                        authService.register(request)));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(
            @Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(
                ApiResponse.success("Login successful",
                        authService.login(request)));
    }

    @PostMapping("/admin/create-agent")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<AuthResponse>> createAgent(
            @Valid @RequestBody CreateAgentRequest request) {
        return ResponseEntity.status(201).body(
                ApiResponse.success("Agent created successfully",
                        authService.createAgent(request)));
    }
}
