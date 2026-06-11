package com.kodvix.saas_platform.dto.response;

import lombok.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class CompanyResponse {
    private UUID id;
    private String name;
    private String industry;
    private boolean isActive;
    private UUID createdBy;
    private LocalDateTime createdAt;
}
