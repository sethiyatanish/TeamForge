package com.kodvix.saas_platform.service;

import com.kodvix.saas_platform.dto.request.ProjectRequest;
import com.kodvix.saas_platform.dto.response.ProjectResponse;
import com.kodvix.saas_platform.enums.ProjectStatus;
import com.kodvix.saas_platform.enums.TaskStatus;
import com.kodvix.saas_platform.model.Project;
import com.kodvix.saas_platform.model.Task;
import com.kodvix.saas_platform.model.User;
import com.kodvix.saas_platform.repository.AssignmentRepository;
import com.kodvix.saas_platform.repository.EmployeeRepository;
import com.kodvix.saas_platform.repository.ProjectRepository;
import com.kodvix.saas_platform.repository.TaskRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;
    private final AssignmentRepository assignmentRepository;
    private final EmployeeRepository employeeRepository;

    public ProjectResponse createProject(
            ProjectRequest request, User agent) {
        if (request.getName() == null || request.getName().isBlank()) {
            throw new RuntimeException("Project name is required");
        }
        if (request.getProjectType() == null) {
            throw new RuntimeException("Project type is required");
        }

        Project project = Project.builder()
                .companyId(agent.getCompanyId())
                .name(request.getName())
                .description(request.getDescription())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .projectType(request.getProjectType())
                .actualRevenue(request.getActualRevenue() != null ? request.getActualRevenue() : BigDecimal.ZERO)
                .createdBy(agent.getId())
                .build();
        return mapToResponse(projectRepository.save(project));
    }

    public List<ProjectResponse> getMyProjects(User agent) {
        return projectRepository
                .findByCompanyId(agent.getCompanyId())
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<ProjectResponse> getAllProjects() {
        return projectRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public ProjectResponse getProjectById(UUID id, User agent) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Project not found"));
        if (!project.getCompanyId().equals(agent.getCompanyId())) {
            throw new RuntimeException("Access denied to this project");
        }
        return mapToResponse(project);
    }

    public void deleteProject(UUID id, User agent) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Project not found"));
        if (!project.getCompanyId().equals(agent.getCompanyId())) {
            throw new RuntimeException("Access denied to this project");
        }
        projectRepository.delete(project);
    }

    @Transactional
    public ProjectResponse updateProject(
            UUID id, ProjectRequest request, User user) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Project not found"));
        
        boolean isAdmin = user.getRole().name().equals("ADMIN");
        
        if (!isAdmin && !project.getCompanyId().equals(user.getCompanyId())) {
            throw new RuntimeException(
                    "You can only update your own projects");
        }

        // Check if project is being completed
        boolean isMarkingAsCompleted = request.getStatus() == ProjectStatus.COMPLETED 
                && project.getStatus() != ProjectStatus.COMPLETED;

        if (request.getName() != null) project.setName(request.getName());
        if (request.getDescription() != null) project.setDescription(request.getDescription());
        if (request.getStartDate() != null) project.setStartDate(request.getStartDate());
        if (request.getEndDate() != null) project.setEndDate(request.getEndDate());
        if (request.getProjectType() != null) project.setProjectType(request.getProjectType());
        if (request.getActualRevenue() != null) project.setActualRevenue(request.getActualRevenue());
        
        if (request.getStatus() != null) {
            project.setStatus(request.getStatus());
        }

        Project updatedProject = projectRepository.save(project);

        if (isMarkingAsCompleted) {
            List<Task> tasks = taskRepository.findByProjectId(id);
            tasks.forEach(task -> task.setStatus(TaskStatus.COMPLETED));
            taskRepository.saveAll(tasks);
        }

        return mapToResponse(updatedProject);
    }

    public Project getProjectEntityById(UUID id) {
        return projectRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Project not found"));
    }

    private ProjectResponse mapToResponse(Project project) {
        List<UUID> employeeIds = assignmentRepository.findByProjectId(project.getId())
                .stream()
                .map(com.kodvix.saas_platform.model.Assignment::getEmployeeId)
                .collect(Collectors.toList());

        List<String> assignedEmployees = employeeIds.isEmpty() ? new java.util.ArrayList<>() : 
                employeeRepository.findAllById(employeeIds)
                .stream()
                .map(com.kodvix.saas_platform.model.Employee::getName)
                .collect(Collectors.toList());

        return ProjectResponse.builder()
                .id(project.getId())
                .companyId(project.getCompanyId())
                .name(project.getName())
                .description(project.getDescription())
                .startDate(project.getStartDate())
                .endDate(project.getEndDate())
                .projectType(project.getProjectType())
                .actualRevenue(project.getActualRevenue())
                .status(project.getStatus())
                .createdBy(project.getCreatedBy())
                .createdAt(project.getCreatedAt())
                .assignedEmployees(assignedEmployees)
                .build();
    }
}
