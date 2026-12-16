package com.piyush.employee_directory_backend.service;

import com.piyush.employee_directory_backend.dto.EmployeeRequest;
import com.piyush.employee_directory_backend.dto.EmployeeResponse;
import com.piyush.employee_directory_backend.entity.AuditAction;
import com.piyush.employee_directory_backend.entity.Employee;
import com.piyush.employee_directory_backend.entity.EmployeeStatus;
import com.piyush.employee_directory_backend.exception.DuplicateResourceException;
import com.piyush.employee_directory_backend.exception.ResourceNotFoundException;
import com.piyush.employee_directory_backend.repository.EmployeeRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;

@Service
@Transactional
public class EmployeeService {

    private static final Logger log = LoggerFactory.getLogger(EmployeeService.class);

    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of(
            "employeeId",
            "firstName",
            "lastName",
            "email",
            "department",
            "dateOfJoining",
            "status"
    );

    private final EmployeeRepository employeeRepository;
    private final EmployeeAuditService employeeAuditService;

    public EmployeeService(
            EmployeeRepository employeeRepository,
            EmployeeAuditService employeeAuditService
    ) {
        this.employeeRepository = employeeRepository;
        this.employeeAuditService = employeeAuditService;
    }

    @Transactional(readOnly = true)
    public Page<EmployeeResponse> getAllEmployees(
            String search,
            String department,
            EmployeeStatus status,
            int page,
            int size,
            String sortBy,
            String sortDir
    ) {
        String normalizedSearch = normalize(search);
        String normalizedDept = normalize(department);

        int safePage = Math.max(page, 0);
        int safeSize = (size <= 0 || size > 100) ? 10 : size;
        String safeSortField = (sortBy != null && ALLOWED_SORT_FIELDS.contains(sortBy.trim()))
                ? sortBy.trim()
                : "employeeId";
        Sort.Direction direction = "desc".equalsIgnoreCase(sortDir)
                ? Sort.Direction.DESC
                : Sort.Direction.ASC;

        if (!safeSortField.equals(sortBy)) {
            log.warn("Invalid or unsupported sortBy='{}'; falling back to '{}'", sortBy, safeSortField);
        }

        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by(direction, safeSortField));

        log.debug("Listing employees -> search={}, department={}, status={}, page={}, size={}, sortBy={}, sortDir={}",
                normalizedSearch, normalizedDept, status, safePage, safeSize, safeSortField, direction);

        Page<EmployeeResponse> resultPage = employeeRepository
                .searchAndFilter(normalizedSearch, normalizedDept, status, pageable)
                .map(this::toResponse);

        log.debug("Fetched {} employees (totalElements={})", resultPage.getNumberOfElements(), resultPage.getTotalElements());
        return resultPage;
    }

    @Transactional(readOnly = true)
    public EmployeeResponse getEmployeeByEmployeeId(String employeeId) {
        Employee employee = findEmployeeByEmployeeIdOrThrow(employeeId);
        log.debug("Found employee with employeeId={}", employee.getEmployeeId());
        return toResponse(employee);
    }

    public EmployeeResponse createEmployee(EmployeeRequest request) {
        String empId = normalize(request.employeeId());
        String email = normalize(request.email());

        log.debug("Validating uniqueness before creating employeeId={}, email={}", empId, email);
        validateUniqueness(empId, email, null);

        Employee employee = new Employee();
        applyRequest(employee, request);
        Employee saved = employeeRepository.save(employee);
        log.info("Saved new employee with employeeId={}", saved.getEmployeeId());

        employeeAuditService.record(
                AuditAction.CREATE,
                saved,
                "Created employee %s (%s) in department %s with status %s"
                        .formatted(saved.getEmployeeId(), saved.getEmail(), saved.getDepartment(), saved.getStatus())
        );

        return toResponse(saved);
    }

    public EmployeeResponse updateEmployeeByEmployeeId(String employeeId, EmployeeRequest request) {
        Employee employee = findEmployeeByEmployeeIdOrThrow(employeeId);
        String empId = normalize(request.employeeId());
        String email = normalize(request.email());

        log.debug("Validating uniqueness before updating targetEmployeeId={}, newEmployeeId={}, email={}",
                employee.getEmployeeId(), empId, email);
        validateUniqueness(empId, email, employee.getId());

        String beforeState = "dept=%s, status=%s, email=%s, name=%s %s"
                .formatted(
                        employee.getDepartment(),
                        employee.getStatus(),
                        employee.getEmail(),
                        employee.getFirstName(),
                        employee.getLastName()
                );

        applyRequest(employee, request);
        Employee updated = employeeRepository.save(employee);

        String afterState = "dept=%s, status=%s, email=%s, name=%s %s"
                .formatted(
                        updated.getDepartment(),
                        updated.getStatus(),
                        updated.getEmail(),
                        updated.getFirstName(),
                        updated.getLastName()
                );

        log.info("Updated employee employeeId={}: [{}] -> [{}]", updated.getEmployeeId(), beforeState, afterState);

        employeeAuditService.record(
                AuditAction.UPDATE,
                updated,
                "Updated employee %s: [%s] -> [%s]".formatted(updated.getEmployeeId(), beforeState, afterState)
        );

        return toResponse(updated);
    }

    public void deleteEmployeeByEmployeeId(String employeeId) {
        Employee employee = findEmployeeByEmployeeIdOrThrow(employeeId);
        log.debug("Preparing audit and delete for employeeId={}", employee.getEmployeeId());

        employeeAuditService.record(
                AuditAction.DELETE,
                employee,
                "Deleted employee %s (%s, %s %s) from department %s"
                        .formatted(
                                employee.getEmployeeId(),
                                employee.getEmail(),
                                employee.getFirstName(),
                                employee.getLastName(),
                                employee.getDepartment()
                        )
        );

        employeeRepository.delete(employee);
        log.info("Deleted employee with employeeId={}", employee.getEmployeeId());
    }

    private void validateUniqueness(String empId, String email, Long excludeId) {
        boolean empIdExists = excludeId == null
                ? employeeRepository.existsByEmployeeIdIgnoreCase(empId)
                : employeeRepository.existsByEmployeeIdIgnoreCaseAndIdNot(empId, excludeId);
        if (empIdExists) {
            log.warn("Duplicate employeeId rejected: {}", empId);
            throw new DuplicateResourceException("Employee ID already exists: " + empId);
        }

        boolean emailExists = excludeId == null
                ? employeeRepository.existsByEmailIgnoreCase(email)
                : employeeRepository.existsByEmailIgnoreCaseAndIdNot(email, excludeId);
        if (emailExists) {
            log.warn("Duplicate email rejected: {}", email);
            throw new DuplicateResourceException("Email already exists: " + email);
        }
    }

    private Employee findEmployeeByEmployeeIdOrThrow(String employeeId) {
        String normalizedEmpId = normalize(employeeId);
        return employeeRepository.findByEmployeeIdIgnoreCase(normalizedEmpId)
                .orElseThrow(() -> {
                    log.warn("Employee not found with employeeId={}", normalizedEmpId);
                    return new ResourceNotFoundException("Employee not found with employeeId: " + normalizedEmpId);
                });
    }

    private void applyRequest(Employee employee, EmployeeRequest request) {
        employee.setEmployeeId(normalize(request.employeeId()));
        employee.setFirstName(normalize(request.firstName()));
        employee.setLastName(normalize(request.lastName()));
        employee.setEmail(normalize(request.email()));
        employee.setDepartment(normalize(request.department()));
        employee.setDateOfJoining(request.dateOfJoining());
        employee.setStatus(request.status());
    }

    private String normalize(String value) {
        return value == null ? null : value.trim();
    }

    private EmployeeResponse toResponse(Employee employee) {
        String fullName = employee.getFirstName() + " " + employee.getLastName();
        return new EmployeeResponse(
                employee.getEmployeeId(),
                employee.getFirstName(),
                employee.getLastName(),
                fullName,
                employee.getEmail(),
                employee.getDepartment(),
                employee.getDateOfJoining(),
                employee.getStatus()
        );
    }
}