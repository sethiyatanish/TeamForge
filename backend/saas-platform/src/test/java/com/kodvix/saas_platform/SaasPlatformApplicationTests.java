package com.kodvix.saas_platform;

import com.kodvix.saas_platform.enums.ProjectStatus;
import com.kodvix.saas_platform.enums.ProjectType;
import com.kodvix.saas_platform.model.Assignment;
import com.kodvix.saas_platform.model.Employee;
import com.kodvix.saas_platform.model.Project;
import com.kodvix.saas_platform.repository.AssignmentRepository;
import com.kodvix.saas_platform.repository.EmployeeRepository;
import com.kodvix.saas_platform.repository.ProjectRepository;
import com.kodvix.saas_platform.service.AssignmentService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertThrows;

@SpringBootTest
@Transactional
class SaasPlatformApplicationTests {

	@Autowired
	private AssignmentService assignmentService;

	@Autowired
	private EmployeeRepository employeeRepository;

	@Autowired
	private ProjectRepository projectRepository;

	@Test
	void testOneEmployeeOneProjectConstraint() {
		UUID companyId = UUID.randomUUID();
		
		// Create Employee
		Employee emp = Employee.builder()
				.companyId(companyId)
				.name("Test Employee")
				.email("test@test.com")
				.role("Dev")
				.monthlySalary(BigDecimal.valueOf(5000))
				.build();
		emp = employeeRepository.save(emp);

		// Create Project 1 (Active)
		Project p1 = Project.builder()
				.companyId(companyId)
				.name("Project 1")
				.projectType(ProjectType.CONTRACTUAL)
				.status(ProjectStatus.ACTIVE)
				.build();
		p1 = projectRepository.save(p1);

		// Create Project 2 (Active)
		Project p2 = Project.builder()
				.companyId(companyId)
				.name("Project 2")
				.projectType(ProjectType.CONTRACTUAL)
				.status(ProjectStatus.ACTIVE)
				.build();
		p2 = projectRepository.save(p2);

		// Assign to P1
		com.kodvix.saas_platform.dto.request.AssignmentRequest req1 = new com.kodvix.saas_platform.dto.request.AssignmentRequest();
		req1.setEmployeeId(emp.getId());
		req1.setMonthsWorked(1);
		
		com.kodvix.saas_platform.model.User agent = new com.kodvix.saas_platform.model.User();
		agent.setCompanyId(companyId);
		agent.setRole(com.kodvix.saas_platform.enums.Role.AGENT);
		
		assignmentService.assignEmployee(p1.getId(), req1, agent);

		// Try assigning to P2 - Should fail
		com.kodvix.saas_platform.dto.request.AssignmentRequest req2 = new com.kodvix.saas_platform.dto.request.AssignmentRequest();
		req2.setEmployeeId(emp.getId());
		req2.setMonthsWorked(1);
		
		final UUID p2Id = p2.getId();
		assertThrows(RuntimeException.class, () -> {
			assignmentService.assignEmployee(p2Id, req2, agent);
		});
	}
}
