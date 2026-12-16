package com.piyush.employee_directory_backend.repository;

import com.piyush.employee_directory_backend.entity.EmployeeAuditLog;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EmployeeAuditLogRepository extends JpaRepository<EmployeeAuditLog, Long> {
}