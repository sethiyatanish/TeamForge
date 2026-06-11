package com.kodvix.saas_platform.dto.request;

import com.kodvix.saas_platform.enums.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import java.util.UUID;

@Data
public class TaskRequest {
    @NotBlank(message = "Title is required")
    private String title;
    private String description;
    private TaskStatus status;
    private UUID assignedTo;
}
