package com.piyush.employee_directory_backend.repository;

import com.piyush.employee_directory_backend.entity.Employee;
import com.piyush.employee_directory_backend.entity.EmployeeStatus;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface EmployeeRepository extends JpaRepository<Employee, Long> {

    Optional<Employee> findByEmployeeIdIgnoreCase(String employeeId);

    boolean existsByEmployeeIdIgnoreCase(String employeeId);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByEmployeeIdIgnoreCaseAndIdNot(String employeeId, Long id);

    boolean existsByEmailIgnoreCaseAndIdNot(String email, Long id);

    @Query("""
            SELECT e FROM Employee e
            WHERE (:department IS NULL OR :department = '' OR LOWER(e.department) = LOWER(:department))
              AND (:status IS NULL OR e.status = :status)
              AND (
                    :search IS NULL OR :search = '' OR
                    LOWER(e.firstName) LIKE LOWER(CONCAT('%', :search, '%')) OR
                    LOWER(e.lastName) LIKE LOWER(CONCAT('%', :search, '%')) OR
                    LOWER(e.email) LIKE LOWER(CONCAT('%', :search, '%')) OR
                    LOWER(e.employeeId) LIKE LOWER(CONCAT('%', :search, '%'))
                  )
            """)
    Page<Employee> searchAndFilter(
            @Param("search") String search,
            @Param("department") String department,
            @Param("status") EmployeeStatus status,
            Pageable pageable
    );
}