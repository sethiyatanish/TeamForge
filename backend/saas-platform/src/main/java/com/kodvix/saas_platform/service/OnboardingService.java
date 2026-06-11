package com.kodvix.saas_platform.service;

import com.kodvix.saas_platform.dto.request.CompanyRequest;
import com.kodvix.saas_platform.dto.request.CreateAgentRequest;
import com.kodvix.saas_platform.dto.request.OnboardingApprovalRequest;
import com.kodvix.saas_platform.dto.request.OnboardingRequestSubmission;
import com.kodvix.saas_platform.dto.response.CompanyResponse;
import com.kodvix.saas_platform.enums.OnboardingStatus;
import com.kodvix.saas_platform.model.AgentOnboardingRequest;
import com.kodvix.saas_platform.model.User;
import com.kodvix.saas_platform.repository.AgentOnboardingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class OnboardingService {

    private final AgentOnboardingRepository onboardingRepository;
    private final CompanyService companyService;
    private final AuthService authService;

    public AgentOnboardingRequest submitRequest(OnboardingRequestSubmission submission) {
        AgentOnboardingRequest request = AgentOnboardingRequest.builder()
                .requesterName(submission.getRequesterName())
                .contactEmail(submission.getContactEmail())
                .companyName(submission.getCompanyName())
                .industry(submission.getIndustry())
                .status(OnboardingStatus.PENDING)
                .build();
        return onboardingRepository.save(request);
    }

    public List<AgentOnboardingRequest> getAllRequests() {
        return onboardingRepository.findAll();
    }

    public List<AgentOnboardingRequest> getPendingRequests() {
        return onboardingRepository.findByStatus(OnboardingStatus.PENDING);
    }

    @Transactional
    public void approveRequest(UUID requestId, OnboardingApprovalRequest approval, User admin) {
        AgentOnboardingRequest onboardingRequest = onboardingRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Onboarding request not found"));

        if (onboardingRequest.getStatus() != OnboardingStatus.PENDING) {
            throw new RuntimeException("Request is already " + onboardingRequest.getStatus());
        }

        // 1. Create Company
        CompanyRequest companyRequest = new CompanyRequest();
        companyRequest.setName(onboardingRequest.getCompanyName());
        companyRequest.setIndustry(onboardingRequest.getIndustry());
        CompanyResponse companyResponse = companyService.createCompany(companyRequest, admin);

        // 2. Create Agent Account with Admin-assigned credentials
        CreateAgentRequest agentRequest = new CreateAgentRequest();
        agentRequest.setName(onboardingRequest.getRequesterName());
        agentRequest.setEmail(approval.getAssignedEmail());
        agentRequest.setPassword(approval.getPassword());
        agentRequest.setCompanyId(companyResponse.getId());
        authService.createAgent(agentRequest);

        // 3. Update Request Status
        onboardingRequest.setStatus(OnboardingStatus.APPROVED);
        onboardingRequest.setAssignedEmail(approval.getAssignedEmail());
        onboardingRequest.setAdminNotes(approval.getAdminNotes());
        onboardingRepository.save(onboardingRequest);
    }

    public void rejectRequest(UUID requestId, String reason) {
        AgentOnboardingRequest onboardingRequest = onboardingRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Onboarding request not found"));
        onboardingRequest.setStatus(OnboardingStatus.REJECTED);
        onboardingRequest.setAdminNotes(reason);
        onboardingRepository.save(onboardingRequest);
    }
}
