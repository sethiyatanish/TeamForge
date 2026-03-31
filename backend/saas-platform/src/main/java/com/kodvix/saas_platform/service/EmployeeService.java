package com.kodvix.saas_platform.service;

import com.kodvix.saas_platform.dto.request.EmployeeRequest;
import com.kodvix.saas_platform.dto.response.EmployeeResponse;
import com.kodvix.saas_platform.model.Employee;
import com.kodvix.saas_platform.model.User;
import com.kodvix.saas_platform.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EmployeeService {

    private final EmployeeRepository employeeRepository;

    public EmployeeResponse addEmployee(
            EmployeeRequest request, User agent) {
        Employee employee = Employee.builder()
                .companyId(agent.getCompanyId())
                .name(request.getName())
                .role(request.getRole())
                .monthlySalary(request.getMonthlySalary())
                .build();
        return mapToResponse(
                employeeRepository.save(employee));
    }

    public List<EmployeeResponse> getMyEmployees(
            User agent) {
        return employeeRepository
                .findByCompanyId(agent.getCompanyId())
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public Employee getEmployeeEntityById(UUID id) {
        return employeeRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Employee not found"));
    }

    private EmployeeResponse mapToResponse(
            Employee employee) {
        return EmployeeResponse.builder()
                .id(employee.getId())
                .companyId(employee.getCompanyId())
                .name(employee.getName())
                .role(employee.getRole())
                .monthlySalary(employee.getMonthlySalary())
                .createdAt(employee.getCreatedAt())
                .build();
    }
}
