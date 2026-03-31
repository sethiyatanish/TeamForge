package com.kodvix.saas_platform.repository;

import com.kodvix.saas_platform.model.Employee;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface EmployeeRepository
        extends JpaRepository<Employee, UUID> {
    List<Employee> findByCompanyId(UUID companyId);
}
