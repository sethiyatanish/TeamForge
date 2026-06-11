package com.kodvix.saas_platform.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class OnboardingApprovalRequest {
    @NotBlank(message = "Assigned email is required")
    @Email(message = "Invalid email format")
    private String assignedEmail;

    @NotBlank(message = "Password is required")
    private String password;

    private String adminNotes;
}
