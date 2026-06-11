package com.kodvix.saas_platform.config;

import com.kodvix.saas_platform.enums.ProjectStatus;
import com.kodvix.saas_platform.enums.ProjectType;
import com.kodvix.saas_platform.enums.Role;
import com.kodvix.saas_platform.model.*;
import com.kodvix.saas_platform.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CompanyRepository companyRepository;
    private final ProjectRepository projectRepository;
    private final EmployeeRepository employeeRepository;
    private final AssignmentRepository assignmentRepository;
    private final CompanyExpenseRepository companyExpenseRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return;
        }

        // 1. Create Admin
        User admin = User.builder()
                .name("Main Admin")
                .email("admin@teamforge.com")
                .password(passwordEncoder.encode("admin123"))
                .role(Role.ADMIN)
                .build();
        admin = userRepository.save(admin);

        // 2. Create Company
        Company company = Company.builder()
                .name("Kodvix Tech")
                .industry("Software")
                .isActive(true)
                .createdBy(admin.getId())
                .build();
        company = companyRepository.save(company);

        // 3. Create Agent
        User agent = User.builder()
                .name("John Agent")
                .email("agent@teamforge.com")
                .password(passwordEncoder.encode("agent123"))
                .role(Role.AGENT)
                .companyId(company.getId())
                .build();
        agent = userRepository.save(agent);

        // 4. Create Employees
        Employee e1 = createEmployee(company.getId(), "Alice Smith", "alice@kodvix.com", "Senior Dev", 120000);
        Employee e2 = createEmployee(company.getId(), "Bob Jones", "bob@kodvix.com", "UI Designer", 85000);
        Employee e3 = createEmployee(company.getId(), "Charlie Brown", "charlie@kodvix.com", "Project Manager", 150000);

        // 5. Create Projects spread across months
        Project p1 = createProject(company.getId(), "E-Commerce Platform", ProjectType.CONTRACTUAL, 2500000, agent.getId(), 2); // 2 months ago
        Project p2 = createProject(company.getId(), "Mobile Banking App", ProjectType.PERMANENT, 5000000, agent.getId(), 1);    // 1 month ago
        Project p3 = createProject(company.getId(), "AI Chatbot Integration", ProjectType.CONTRACTUAL, 1200000, agent.getId(), 3); // 3 months ago
        Project p4 = createProject(company.getId(), "Cloud Migration Service", ProjectType.PERMANENT, 3500000, agent.getId(), 0);   // Current month

        // 6. Create Historical Expenses (Infra)
        createExpense(company.getId(), com.kodvix.saas_platform.enums.ExpenseCategory.RENT, "Office Rent", 45000, agent.getId(), 0);
        createExpense(company.getId(), com.kodvix.saas_platform.enums.ExpenseCategory.RENT, "Office Rent", 45000, agent.getId(), 1);
        createExpense(company.getId(), com.kodvix.saas_platform.enums.ExpenseCategory.RENT, "Office Rent", 45000, agent.getId(), 2);
        createExpense(company.getId(), com.kodvix.saas_platform.enums.ExpenseCategory.INTERNET, "Fiber Link", 5000, agent.getId(), 0);
        createExpense(company.getId(), com.kodvix.saas_platform.enums.ExpenseCategory.ELECTRICITY, "Power Bill", 12000, agent.getId(), 1);

        // 7. Assignments
        assign(p1.getId(), e1.getId(), 5, 600000);
        assign(p1.getId(), e2.getId(), 3, 255000);
        assign(p2.getId(), e3.getId(), 10, 1500000);
    }

    private Employee createEmployee(UUID companyId, String name, String email, String role, double salary) {
        Employee employee = Employee.builder()
                .companyId(companyId)
                .name(name)
                .email(email)
                .role(role)
                .monthlySalary(BigDecimal.valueOf(salary))
                .department("Engineering")
                .createdAt(java.time.LocalDateTime.now())
                .build();
        return employeeRepository.save(employee);
    }

    private Project createProject(UUID companyId, String name, ProjectType type, double revenue, UUID agentId, int monthsAgo) {
        Project project = Project.builder()
                .companyId(companyId)
                .name(name)
                .projectType(type)
                .actualRevenue(BigDecimal.valueOf(revenue))
                .status(ProjectStatus.ACTIVE)
                .createdBy(agentId)
                .startDate(java.time.LocalDate.now().minusMonths(monthsAgo + 2))
                .endDate(java.time.LocalDate.now().plusMonths(6 - monthsAgo))
                .createdAt(java.time.LocalDateTime.now().minusMonths(monthsAgo))
                .build();
        return projectRepository.save(project);
    }

    private void createExpense(UUID companyId, com.kodvix.saas_platform.enums.ExpenseCategory category, String desc, double amount, UUID agentId, int monthsAgo) {
        CompanyExpense expense = CompanyExpense.builder()
                .companyId(companyId)
                .category(category)
                .description(desc)
                .amount(BigDecimal.valueOf(amount))
                .expenseDate(java.time.LocalDate.now().minusMonths(monthsAgo))
                .addedBy(agentId)
                .createdAt(java.time.LocalDateTime.now().minusMonths(monthsAgo))
                .build();
        companyExpenseRepository.save(expense);
    }

    private void assign(UUID projectId, UUID employeeId, int months, double totalExpense) {
        Assignment assignment = Assignment.builder()
                .projectId(projectId)
                .employeeId(employeeId)
                .monthsWorked(months)
                .totalExpense(BigDecimal.valueOf(totalExpense))
                .build();
        assignmentRepository.save(assignment);
    }
}
