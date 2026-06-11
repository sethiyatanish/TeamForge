package com.kodvix.saas_platform.repository;

import com.kodvix.saas_platform.model.Assignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

public interface AssignmentRepository
        extends JpaRepository<Assignment, UUID> {
    List<Assignment> findByProjectId(UUID projectId);
    java.util.Optional<Assignment> findByEmployeeId(UUID employeeId);
    java.util.Optional<Assignment> findByProjectIdAndEmployeeId(UUID projectId, UUID employeeId);
    void deleteByProjectIdAndEmployeeId(UUID projectId, UUID employeeId);
    boolean existsByProjectIdAndEmployeeId(
            UUID projectId, UUID employeeId);

    //sum all expenses across all projects
    // of a company
    @Query("SELECT COALESCE(SUM(a.totalExpense), 0) " +
            "FROM Assignment a " +
            "JOIN Project p ON a.projectId = p.id " +
            "WHERE p.companyId = :companyId")
    BigDecimal sumExpenseByCompanyId(
            @Param("companyId") UUID companyId);

    @Query("SELECT COALESCE(SUM(a.totalExpense), 0) FROM Assignment a JOIN Project p ON a.projectId = p.id WHERE p.companyId = :companyId AND a.assignedAt BETWEEN :start AND :end")
    BigDecimal sumExpenseByCompanyIdAndAssignedAtBetween(@Param("companyId") UUID companyId, @Param("start") java.time.LocalDateTime start, @Param("end") java.time.LocalDateTime end);
}