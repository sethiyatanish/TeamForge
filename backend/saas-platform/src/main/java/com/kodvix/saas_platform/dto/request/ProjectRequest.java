package com.kodvix.saas_platform.dto.request;

import com.kodvix.saas_platform.enums.ProjectType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class ProjectRequest {

    @NotBlank(message = "Project name is required")
    private String name;

    @NotNull(message = "Project type is required")
    private ProjectType projectType;

    private BigDecimal actualRevenue = BigDecimal.ZERO;
}
