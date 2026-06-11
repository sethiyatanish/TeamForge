package com.kodvix.saas_platform.controller;

import com.kodvix.saas_platform.dto.request.OnboardingApprovalRequest;
import com.kodvix.saas_platform.dto.request.OnboardingRequestSubmission;
import com.kodvix.saas_platform.dto.response.ApiResponse;
import com.kodvix.saas_platform.model.AgentOnboardingRequest;
import com.kodvix.saas_platform.model.User;
import com.kodvix.saas_platform.service.OnboardingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/onboarding")
@RequiredArgsConstructor
public class OnboardingController {

    private final OnboardingService onboardingService;

    @PostMapping("/request")
    public ResponseEntity<ApiResponse<AgentOnboardingRequest>> submitRequest(
            @Valid @RequestBody OnboardingRequestSubmission submission) {
        return ResponseEntity.status(201).body(
                ApiResponse.success("Onboarding request submitted successfully",
                        onboardingService.submitRequest(submission)));
    }

    @GetMapping("/requests")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<AgentOnboardingRequest>>> getAllRequests() {
        return ResponseEntity.ok(
                ApiResponse.success("Onboarding requests fetched",
                        onboardingService.getAllRequests()));
    }

    @PostMapping("/requests/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> approveRequest(
            @PathVariable UUID id,
            @Valid @RequestBody OnboardingApprovalRequest approval,
            @AuthenticationPrincipal User admin) {
        onboardingService.approveRequest(id, approval, admin);
        return ResponseEntity.ok(
                ApiResponse.success("Agent onboarding request approved and account created", null));
    }

    @PostMapping("/requests/{id}/reject")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> rejectRequest(
            @PathVariable UUID id,
            @RequestBody String reason) {
        onboardingService.rejectRequest(id, reason);
        return ResponseEntity.ok(
                ApiResponse.success("Agent onboarding request rejected", null));
    }
}
