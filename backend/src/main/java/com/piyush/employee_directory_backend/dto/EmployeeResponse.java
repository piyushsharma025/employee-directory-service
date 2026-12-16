package com.piyush.employee_directory_backend.dto;

import com.piyush.employee_directory_backend.entity.EmployeeStatus;
import java.time.LocalDate;

public record EmployeeResponse(
        String employeeId,
        String firstName,
        String lastName,
        String fullName,
        String email,
        String department,
        LocalDate dateOfJoining,
        EmployeeStatus status
) {}