package com.kodvix.saas_platform.model;

import com.kodvix.saas_platform.enums.OnboardingStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "agent_onboarding_requests")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AgentOnboardingRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String requesterName;

    @Column(nullable = false)
    private String contactEmail;

    @Column(nullable = false)
    private String companyName;

    @Column(nullable = false)
    private String industry;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private OnboardingStatus status = OnboardingStatus.PENDING;

    @Column(length = 1000)
    private String adminNotes;

    @Column(name = "assigned_email")
    private String assignedEmail; // Set by admin upon approval

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;
}
