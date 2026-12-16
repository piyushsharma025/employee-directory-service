package com.piyush.employee_directory_backend.controller;

import com.piyush.employee_directory_backend.dto.EmployeeRequest;
import com.piyush.employee_directory_backend.dto.EmployeeResponse;
import com.piyush.employee_directory_backend.entity.EmployeeStatus;
import com.piyush.employee_directory_backend.service.EmployeeService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/employees")
@CrossOrigin(origins = "*")
public class EmployeeController {

    private static final Logger log = LoggerFactory.getLogger(EmployeeController.class);

    private final EmployeeService employeeService;

    public EmployeeController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    @GetMapping
    public Page<EmployeeResponse> getEmployees(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) EmployeeStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "employeeId") String sortBy,
            @RequestParam(defaultValue = "asc") String sortDir
    ) {
        log.info("GET /api/employees -> search={}, department={}, status={}, page={}, size={}, sortBy={}, sortDir={}",
                search, department, status, page, size, sortBy, sortDir);
        return employeeService.getAllEmployees(search, department, status, page, size, sortBy, sortDir);
    }

    @GetMapping("/{employeeId}")
    public EmployeeResponse getEmployee(@PathVariable String employeeId) {
        log.info("GET /api/employees/{} -> fetching employee", employeeId);
        return employeeService.getEmployeeByEmployeeId(employeeId);
    }

    @PostMapping
    public ResponseEntity<EmployeeResponse> createEmployee(@Valid @RequestBody EmployeeRequest request) {
        log.info("POST /api/employees -> creating employee with employeeId={}", request.employeeId());
        EmployeeResponse created = employeeService.createEmployee(request);
        log.info("POST /api/employees -> created employee with employeeId={}", created.employeeId());
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{employeeId}")
    public EmployeeResponse updateEmployee(
            @PathVariable String employeeId,
            @Valid @RequestBody EmployeeRequest request
    ) {
        log.info("PUT /api/employees/{} -> updating employee", employeeId);
        return employeeService.updateEmployeeByEmployeeId(employeeId, request);
    }

    @DeleteMapping("/{employeeId}")
    public ResponseEntity<Void> deleteEmployee(@PathVariable String employeeId) {
        log.info("DELETE /api/employees/{} -> deleting employee", employeeId);
        employeeService.deleteEmployeeByEmployeeId(employeeId);
        log.info("DELETE /api/employees/{} -> deleted successfully", employeeId);
        return ResponseEntity.noContent().build();
    }
}