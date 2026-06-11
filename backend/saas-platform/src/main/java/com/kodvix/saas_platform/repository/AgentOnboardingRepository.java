package com.kodvix.saas_platform.repository;

import com.kodvix.saas_platform.enums.OnboardingStatus;
import com.kodvix.saas_platform.model.AgentOnboardingRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface AgentOnboardingRepository extends JpaRepository<AgentOnboardingRequest, UUID> {
    List<AgentOnboardingRequest> findByStatus(OnboardingStatus status);
}
