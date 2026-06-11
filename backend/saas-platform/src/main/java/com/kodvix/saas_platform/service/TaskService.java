package com.kodvix.saas_platform.service;

import com.kodvix.saas_platform.dto.request.TaskRequest;
import com.kodvix.saas_platform.dto.response.TaskResponse;
import com.kodvix.saas_platform.enums.TaskStatus;
import com.kodvix.saas_platform.model.Employee;
import com.kodvix.saas_platform.model.Project;
import com.kodvix.saas_platform.model.Task;
import com.kodvix.saas_platform.model.User;
import com.kodvix.saas_platform.repository.TaskRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository taskRepository;
    private final ProjectService projectService;
    private final EmployeeService employeeService;

    public TaskResponse createTask(UUID projectId, TaskRequest request, User agent) {
        Project project = projectService.getProjectEntityById(projectId);
        if (!project.getCompanyId().equals(agent.getCompanyId())) {
            throw new RuntimeException("Access denied");
        }

        Task task = Task.builder()
                .projectId(projectId)
                .title(request.getTitle())
                .description(request.getDescription())
                .status(request.getStatus() != null ? request.getStatus() : TaskStatus.PENDING)
                .assignedTo(request.getAssignedTo())
                .build();

        return mapToResponse(taskRepository.save(task));
    }

    public List<TaskResponse> getTasksByProject(UUID projectId, User agent) {
        Project project = projectService.getProjectEntityById(projectId);
        if (!project.getCompanyId().equals(agent.getCompanyId())) {
            throw new RuntimeException("Access denied");
        }
        return taskRepository.findByProjectId(projectId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public TaskResponse updateTask(UUID taskId, TaskRequest request, User agent) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found"));
        Project project = projectService.getProjectEntityById(task.getProjectId());
        if (!project.getCompanyId().equals(agent.getCompanyId())) {
            throw new RuntimeException("Access denied");
        }

        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        if (request.getStatus() != null) {
            task.setStatus(request.getStatus());
        }
        task.setAssignedTo(request.getAssignedTo());

        return mapToResponse(taskRepository.save(task));
    }

    public void deleteTask(UUID taskId, User agent) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found"));
        Project project = projectService.getProjectEntityById(task.getProjectId());
        if (!project.getCompanyId().equals(agent.getCompanyId())) {
            throw new RuntimeException("Access denied");
        }
        taskRepository.delete(task);
    }

    private TaskResponse mapToResponse(Task task) {
        String employeeName = null;
        if (task.getAssignedTo() != null) {
            try {
                Employee employee = employeeService.getEmployeeEntityById(task.getAssignedTo());
                employeeName = employee.getName();
            } catch (Exception ignored) {}
        }

        return TaskResponse.builder()
                .id(task.getId())
                .title(task.getTitle())
                .description(task.getDescription())
                .status(task.getStatus())
                .projectId(task.getProjectId())
                .assignedTo(task.getAssignedTo())
                .assignedToName(employeeName)
                .createdAt(task.getCreatedAt())
                .updatedAt(task.getUpdatedAt())
                .build();
    }
}
