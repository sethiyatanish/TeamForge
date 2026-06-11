package com.kodvix.saas_platform.service;

import com.kodvix.saas_platform.dto.request.EmployeeRequest;
import com.kodvix.saas_platform.dto.response.EmployeeResponse;
import com.kodvix.saas_platform.model.Employee;
import com.kodvix.saas_platform.model.User;
import com.kodvix.saas_platform.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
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
                .email(request.getEmail())
                .phoneNumber(request.getPhoneNumber())
                .role(request.getRole())
                .department(request.getDepartment())
                .joiningDate(parseDate(request.getJoiningDate()))
                .address(request.getAddress())
                .monthlySalary(request.getMonthlySalary())
                .build();
        return mapToResponse(
                employeeRepository.save(employee));
    }

    private LocalDateTime parseDate(String dateStr) {
        if (dateStr == null || dateStr.isEmpty()) return LocalDateTime.now();
        try {
            // Frontend might send 'YYYY-MM-DD'
            return LocalDateTime.parse(dateStr + "T00:00:00");
        } catch (Exception e) {
            return LocalDateTime.now();
        }
    }

    public List<EmployeeResponse> getMyEmployees(
            User agent) {
        return employeeRepository
                .findByCompanyId(agent.getCompanyId())
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<EmployeeResponse> getAllEmployees() {
        return employeeRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public EmployeeResponse getEmployeeById(UUID id, User agent) {
        return mapToResponse(employeeRepository
                .findByIdAndCompanyId(id, agent.getCompanyId())
                .orElseThrow(() -> new RuntimeException("Employee not found or access denied")));
    }

    public EmployeeResponse updateEmployee(UUID id, EmployeeRequest request, User agent) {
        Employee employee = employeeRepository
                .findByIdAndCompanyId(id, agent.getCompanyId())
                .orElseThrow(() -> new RuntimeException("Employee not found or access denied"));
        
        employee.setName(request.getName());
        employee.setEmail(request.getEmail());
        employee.setPhoneNumber(request.getPhoneNumber());
        employee.setRole(request.getRole());
        employee.setDepartment(request.getDepartment());
        employee.setJoiningDate(parseDate(request.getJoiningDate()));
        employee.setAddress(request.getAddress());
        employee.setMonthlySalary(request.getMonthlySalary());
        
        return mapToResponse(employeeRepository.save(employee));
    }

    public void deleteEmployee(UUID id, User agent) {
        Employee employee = employeeRepository
                .findByIdAndCompanyId(id, agent.getCompanyId())
                .orElseThrow(() -> new RuntimeException("Employee not found or access denied"));
        employeeRepository.delete(employee);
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
                .email(employee.getEmail())
                .phoneNumber(employee.getPhoneNumber())
                .role(employee.getRole())
                .department(employee.getDepartment())
                .joiningDate(employee.getJoiningDate())
                .address(employee.getAddress())
                .monthlySalary(employee.getMonthlySalary())
                .createdAt(employee.getCreatedAt())
                .build();
    }
}
