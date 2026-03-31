package com.kodvix.saas_platform.service;

import com.kodvix.saas_platform.dto.request.ProjectRequest;
import com.kodvix.saas_platform.dto.response.ProjectResponse;
import com.kodvix.saas_platform.model.Project;
import com.kodvix.saas_platform.model.User;
import com.kodvix.saas_platform.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProjectService {

    private final ProjectRepository projectRepository;

    public ProjectResponse createProject(
            ProjectRequest request, User agent) {
        Project project = Project.builder()
                .companyId(agent.getCompanyId())
                .name(request.getName())
                .projectType(request.getProjectType())
                .actualRevenue(request.getActualRevenue())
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

    public ProjectResponse updateProject(
            UUID id, ProjectRequest request, User agent) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Project not found"));
        if (!project.getCompanyId()
                .equals(agent.getCompanyId())) {
            throw new RuntimeException(
                    "You can only update your own projects");
        }
        project.setName(request.getName());
        project.setProjectType(request.getProjectType());
        project.setActualRevenue(request.getActualRevenue());
        return mapToResponse(projectRepository.save(project));
    }

    public Project getProjectEntityById(UUID id) {
        return projectRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Project not found"));
    }

    private ProjectResponse mapToResponse(Project project) {
        return ProjectResponse.builder()
                .id(project.getId())
                .companyId(project.getCompanyId())
                .name(project.getName())
                .projectType(project.getProjectType())
                .actualRevenue(project.getActualRevenue())
                .status(project.getStatus())
                .createdBy(project.getCreatedBy())
                .createdAt(project.getCreatedAt())
                .build();
    }
}
