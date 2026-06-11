package com.kodvix.saas_platform.service;

import com.kodvix.saas_platform.dto.request.ProjectRequest;
import com.kodvix.saas_platform.dto.response.ProjectResponse;
import com.kodvix.saas_platform.enums.ProjectStatus;
import com.kodvix.saas_platform.enums.TaskStatus;
import com.kodvix.saas_platform.model.Project;
import com.kodvix.saas_platform.model.Task;
import com.kodvix.saas_platform.model.Assignment;
import com.kodvix.saas_platform.model.Employee;
import com.kodvix.saas_platform.model.User;
import com.kodvix.saas_platform.repository.AssignmentRepository;
import com.kodvix.saas_platform.repository.EmployeeRepository;
import com.kodvix.saas_platform.repository.ProjectRepository;
import com.kodvix.saas_platform.repository.TaskRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class ProjectServiceTest {

    @Mock
    private ProjectRepository projectRepository;

    @Mock
    private TaskRepository taskRepository;

    @Mock
    private AssignmentRepository assignmentRepository;

    @Mock
    private EmployeeRepository employeeRepository;

    @InjectMocks
    private ProjectService projectService;

    private User agent;
    private UUID projectId;
    private Project project;

    @BeforeEach
    void setUp() {
        UUID companyId = UUID.randomUUID();
        agent = new User();
        agent.setId(UUID.randomUUID());
        agent.setCompanyId(companyId);
        agent.setRole(com.kodvix.saas_platform.enums.Role.AGENT);

        projectId = UUID.randomUUID();
        project = Project.builder()
                .id(projectId)
                .companyId(companyId)
                .name("Old Name")
                .status(ProjectStatus.ACTIVE)
                .build();
    }

    @Test
    void createProject_ShouldSaveWithNewFields() {
        // Arrange
        ProjectRequest request = new ProjectRequest();
        request.setName("New Project");
        request.setDescription("Test Description");
        request.setStartDate(java.time.LocalDate.now());
        request.setEndDate(java.time.LocalDate.now().plusMonths(3));
        request.setProjectType(com.kodvix.saas_platform.enums.ProjectType.CONTRACTUAL);
        request.setActualRevenue(BigDecimal.valueOf(5000));

        when(projectRepository.save(any(Project.class))).thenAnswer(i -> {
            Project p = i.getArgument(0);
            p.setId(UUID.randomUUID());
            return p;
        });

        // Act
        ProjectResponse response = projectService.createProject(request, agent);

        // Assert
        assertEquals("New Project", response.getName());
        assertEquals("Test Description", response.getDescription());
        assertEquals(request.getStartDate(), response.getStartDate());
        assertEquals(request.getEndDate(), response.getEndDate());
        verify(projectRepository).save(any(Project.class));
    }

    @Test
    void updateProject_ToCompleted_ShouldCompleteAllTasks() {
        // Arrange
        ProjectRequest request = new ProjectRequest();
        request.setName("New Name");
        request.setStatus(ProjectStatus.COMPLETED);
        request.setActualRevenue(BigDecimal.valueOf(1000));

        Task task1 = Task.builder().id(UUID.randomUUID()).projectId(projectId).status(TaskStatus.PENDING).build();
        Task task2 = Task.builder().id(UUID.randomUUID()).projectId(projectId).status(TaskStatus.IN_PROGRESS).build();
        List<Task> tasks = Arrays.asList(task1, task2);

        when(projectRepository.findById(projectId)).thenReturn(Optional.of(project));
        when(projectRepository.save(any(Project.class))).thenAnswer(i -> i.getArguments()[0]);
        when(taskRepository.findByProjectId(projectId)).thenReturn(tasks);

        // Act
        ProjectResponse response = projectService.updateProject(projectId, request, agent);

        // Assert
        assertEquals(ProjectStatus.COMPLETED, response.getStatus());
        verify(taskRepository).findByProjectId(projectId);
        verify(taskRepository).saveAll(argThat(t -> {
            List<Task> updatedTasks = (List<Task>) t;
            return updatedTasks.stream().allMatch(task -> task.getStatus() == TaskStatus.COMPLETED);
        }));
    }

    @Test
    void mapToResponse_ShouldIncludeAssignedEmployees() {
        // Arrange
        UUID employeeId = UUID.randomUUID();
        String employeeName = "John Doe";
        
        Assignment assignment = Assignment.builder()
                .projectId(projectId)
                .employeeId(employeeId)
                .build();
        
        Employee employee = Employee.builder()
                .id(employeeId)
                .name(employeeName)
                .build();

        when(projectRepository.findById(projectId)).thenReturn(Optional.of(project));
        when(assignmentRepository.findByProjectId(projectId)).thenReturn(Collections.singletonList(assignment));
        when(employeeRepository.findAllById(Collections.singletonList(employeeId))).thenReturn(Collections.singletonList(employee));

        // Act
        ProjectResponse response = projectService.getProjectById(projectId, agent);

        // Assert
        assertEquals(1, response.getAssignedEmployees().size());
        assertEquals(employeeName, response.getAssignedEmployees().get(0));
    }
}
