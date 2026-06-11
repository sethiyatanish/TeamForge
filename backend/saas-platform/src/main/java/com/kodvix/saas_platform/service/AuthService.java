package com.kodvix.saas_platform.service;

import com.kodvix.saas_platform.dto.request.CreateAgentRequest;
import com.kodvix.saas_platform.dto.request.LoginRequest;
import com.kodvix.saas_platform.dto.request.RegisterRequest;
import com.kodvix.saas_platform.dto.response.AuthResponse;
import com.kodvix.saas_platform.dto.response.UserResponse;
import com.kodvix.saas_platform.enums.Role;
import com.kodvix.saas_platform.model.User;
import com.kodvix.saas_platform.repository.UserRepository;
import com.kodvix.saas_platform.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public UserResponse mapToUserResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .companyId(user.getCompanyId())
                .createdAt(user.getCreatedAt())
                .build();
    }

    public UserResponse updateProfile(User user, RegisterRequest request) {
        User existingUser = userRepository.findById(user.getId())
                .orElseThrow(() -> new RuntimeException("User not found"));
        existingUser.setName(request.getName());
        // Email update might require more logic (validation, etc.), keeping it simple for now
        existingUser.setEmail(request.getEmail());
        if (request.getPassword() != null && !request.getPassword().isEmpty()) {
            existingUser.setPassword(passwordEncoder.encode(request.getPassword()));
        }
        return mapToUserResponse(userRepository.save(existingUser));
    }

    public AuthResponse register(RegisterRequest request) {
        if (request.getRole() == Role.AGENT) {
            throw new RuntimeException(
                    "Agent accounts must be created by admin");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered");
        }
        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(request.getRole())
                .build();
        userRepository.save(user);
        return buildAuthResponse(user);
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(), request.getPassword()));
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() ->
                        new RuntimeException("User not found"));
        return buildAuthResponse(user);
    }

    public AuthResponse createAgent(CreateAgentRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered");
        }
        User agent = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.AGENT)
                .companyId(request.getCompanyId())
                .build();
        userRepository.save(agent);
        return buildAuthResponse(agent);
    }

    private AuthResponse buildAuthResponse(User user) {
        return AuthResponse.builder()
                .token(jwtService.generateToken(user))
                .role(user.getRole().name())
                .email(user.getEmail())
                .name(user.getName())
                .companyId(user.getCompanyId())
                .build();
    }
}

