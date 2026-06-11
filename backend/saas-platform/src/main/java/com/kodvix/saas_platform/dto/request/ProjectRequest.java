package com.kodvix.saas_platform.dto.request;

import com.kodvix.saas_platform.enums.ProjectStatus;
import com.kodvix.saas_platform.enums.ProjectType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class ProjectRequest {

    private String name;

    private ProjectType projectType;

    @DecimalMin(value = "0.0", inclusive = true,
            message = "Actual revenue must be 0 or greater")
    private BigDecimal actualRevenue;

    private String description;
    private java.time.LocalDate startDate;
    private java.time.LocalDate endDate;

    private ProjectStatus status;
}
