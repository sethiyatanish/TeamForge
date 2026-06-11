package com.kodvix.saas_platform.model;

import com.kodvix.saas_platform.enums.ExpenseCategory;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "company_expenses")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CompanyExpense {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "company_id", nullable = false)
    private UUID companyId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ExpenseCategory category;

    @Column(nullable = false)
    private String description;

    @Column(nullable = false,
            precision = 15, scale = 2)
    private BigDecimal amount;

    @Column(name = "expense_date",
            nullable = false)
    private LocalDate expenseDate;

    @Column(name = "added_by")
    private UUID addedBy;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
    }
}
