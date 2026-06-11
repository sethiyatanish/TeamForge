package com.kodvix.saas_platform.repository;

import com.kodvix.saas_platform.model.Employee;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface EmployeeRepository
        extends JpaRepository<Employee, UUID> {
    List<Employee> findByCompanyId(UUID companyId);
    java.util.Optional<Employee> findByIdAndCompanyId(UUID id, UUID companyId);

    @org.springframework.data.jpa.repository.Query("SELECT COALESCE(SUM(e.monthlySalary), 0) FROM Employee e WHERE e.companyId = :companyId")
    java.math.BigDecimal sumSalariesByCompanyId(@org.springframework.data.repository.query.Param("companyId") UUID companyId);
}
