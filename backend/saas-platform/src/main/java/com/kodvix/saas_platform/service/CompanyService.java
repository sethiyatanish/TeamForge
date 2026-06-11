package com.kodvix.saas_platform.service;

import com.kodvix.saas_platform.dto.request.CompanyRequest;
import com.kodvix.saas_platform.dto.response.CompanyResponse;
import com.kodvix.saas_platform.model.Company;
import com.kodvix.saas_platform.model.User;
import com.kodvix.saas_platform.repository.CompanyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CompanyService {

    private final CompanyRepository companyRepository;

    public CompanyResponse createCompany(
            CompanyRequest request, User admin) {
        if (companyRepository.existsByName(request.getName())) {
            throw new RuntimeException(
                    "Company with this name already exists");
        }
        Company company = Company.builder()
                .name(request.getName())
                .industry(request.getIndustry())
                .createdBy(admin.getId())
                .build();
        Company saved = companyRepository.save(company);
        return mapToResponse(saved);
    }

    public List<CompanyResponse> getAllCompanies() {
        return companyRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public CompanyResponse getCompanyById(UUID id) {
        Company company = companyRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Company not found"));
        return mapToResponse(company);
    }

    public CompanyResponse updateCompany(UUID id, CompanyRequest request) {
        Company company = companyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Company not found"));
        company.setName(request.getName());
        company.setIndustry(request.getIndustry());
        return mapToResponse(companyRepository.save(company));
    }

    public CompanyResponse toggleCompanyStatus(UUID id) {
        Company company = companyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Company not found"));
        company.setActive(!company.isActive());
        return mapToResponse(companyRepository.save(company));
    }

    private CompanyResponse mapToResponse(Company company) {
        return CompanyResponse.builder()
                .id(company.getId())
                .name(company.getName())
                .industry(company.getIndustry())
                .isActive(company.isActive())
                .createdBy(company.getCreatedBy())
                .createdAt(company.getCreatedAt())
                .build();
    }
}
