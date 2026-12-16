package com.piyush.employee_directory_backend;

import com.piyush.employee_directory_backend.controller.EmployeeController;
import com.piyush.employee_directory_backend.dto.EmployeeRequest;
import com.piyush.employee_directory_backend.dto.EmployeeResponse;
import com.piyush.employee_directory_backend.entity.AuditAction;
import com.piyush.employee_directory_backend.entity.Employee;
import com.piyush.employee_directory_backend.entity.EmployeeStatus;
import com.piyush.employee_directory_backend.exception.DuplicateResourceException;
import com.piyush.employee_directory_backend.exception.ResourceNotFoundException;
import com.piyush.employee_directory_backend.repository.EmployeeRepository;
import com.piyush.employee_directory_backend.service.EmployeeAuditService;
import com.piyush.employee_directory_backend.service.EmployeeService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Captor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EmployeeDirectoryBusinessAndControllerTests {

    @Mock
    private EmployeeRepository employeeRepository;

    @Mock
    private EmployeeAuditService employeeAuditService;

    @InjectMocks
    private EmployeeService employeeService;

    private EmployeeController employeeController;

    @Captor
    private ArgumentCaptor<Pageable> pageableCaptor;

    @Captor
    private ArgumentCaptor<Employee> employeeCaptor;

    @Captor
    private ArgumentCaptor<String> auditMessageCaptor;

    private Employee sampleEmployee;
    private EmployeeRequest validRequest;

    @BeforeEach
    void setUp() {
        employeeController = new EmployeeController(employeeService);

        sampleEmployee = new Employee();
        sampleEmployee.setId(1L);
        sampleEmployee.setEmployeeId("EMP001");
        sampleEmployee.setFirstName("Piyush");
        sampleEmployee.setLastName("Sharma");
        sampleEmployee.setEmail("piyush@example.com");
        sampleEmployee.setDepartment("Engineering");
        sampleEmployee.setDateOfJoining(LocalDate.of(2024, 1, 15));
        sampleEmployee.setStatus(EmployeeStatus.ACTIVE);

        validRequest = new EmployeeRequest(
                "  EMP002  ",
                "  Ananya  ",
                "  Verma  ",
                "  ananya@example.com  ",
                "  Product  ",
                LocalDate.of(2025, 3, 10),
                EmployeeStatus.ACTIVE
        );
    }

    @Nested
    class ServiceGetAllEmployeesTests {

        @Test
        void shouldNormalizeInputsAndApplyValidSortAndDirection() {
            Page<Employee> repoPage = new PageImpl<>(List.of(sampleEmployee));
            when(employeeRepository.searchAndFilter(
                    eq("piyush"),
                    eq("Engineering"),
                    eq(EmployeeStatus.ACTIVE),
                    any(Pageable.class)
            )).thenReturn(repoPage);

            Page<EmployeeResponse> result = employeeService.getAllEmployees(
                    "  piyush  ",
                    "  Engineering  ",
                    EmployeeStatus.ACTIVE,
                    1,
                    25,
                    "firstName",
                    "desc"
            );

            assertEquals(1, result.getTotalElements());
            assertEquals("Piyush Sharma", result.getContent().get(0).fullName());

            verify(employeeRepository).searchAndFilter(
                    eq("piyush"),
                    eq("Engineering"),
                    eq(EmployeeStatus.ACTIVE),
                    pageableCaptor.capture()
            );
            Pageable usedPageable = pageableCaptor.getValue();
            assertEquals(1, usedPageable.getPageNumber());
            assertEquals(25, usedPageable.getPageSize());
            Sort.Order order = usedPageable.getSort().getOrderFor("firstName");
            assertNotNull(order);
            assertEquals(Sort.Direction.DESC, order.getDirection());
        }

        @Test
        void shouldClampNegativePageInvalidSizeAndUnsupportedSortField() {
            Page<Employee> repoPage = new PageImpl<>(List.of());
            when(employeeRepository.searchAndFilter(
                    eq(""),
                    isNull(),
                    isNull(),
                    any(Pageable.class)
            )).thenReturn(repoPage);

            employeeService.getAllEmployees(
                    "   ",
                    null,
                    null,
                    -3,
                    150,
                    "maliciousOrInvalidColumn",
                    "asc"
            );

            verify(employeeRepository).searchAndFilter(
                    eq(""),
                    isNull(),
                    isNull(),
                    pageableCaptor.capture()
            );
            Pageable usedPageable = pageableCaptor.getValue();
            assertEquals(0, usedPageable.getPageNumber());
            assertEquals(10, usedPageable.getPageSize());
            Sort.Order order = usedPageable.getSort().getOrderFor("employeeId");
            assertNotNull(order);
            assertEquals(Sort.Direction.ASC, order.getDirection());
        }
    }

    @Nested
    class ServiceGetByIdTests {

        @Test
        void shouldReturnTrimmedEmployeeIdMatch() {
            when(employeeRepository.findByEmployeeIdIgnoreCase("EMP001"))
                    .thenReturn(Optional.of(sampleEmployee));

            EmployeeResponse response = employeeService.getEmployeeByEmployeeId("  EMP001  ");

            assertEquals("EMP001", response.employeeId());
            assertEquals("Piyush Sharma", response.fullName());
        }

        @Test
        void shouldThrowResourceNotFoundWhenEmployeeDoesNotExist() {
            when(employeeRepository.findByEmployeeIdIgnoreCase("MISSING"))
                    .thenReturn(Optional.empty());

            assertThrows(
                    ResourceNotFoundException.class,
                    () -> employeeService.getEmployeeByEmployeeId("MISSING")
            );
        }
    }

    @Nested
    class ServiceCreateEmployeeTests {

        @Test
        void shouldTrimFieldsSaveEmployeeAndRecordCreateAudit() {
            when(employeeRepository.existsByEmployeeIdIgnoreCase("EMP002")).thenReturn(false);
            when(employeeRepository.existsByEmailIgnoreCase("ananya@example.com")).thenReturn(false);
            when(employeeRepository.save(any(Employee.class))).thenAnswer(invocation -> {
                Employee emp = invocation.getArgument(0);
                emp.setId(2L);
                return emp;
            });

            EmployeeResponse created = employeeService.createEmployee(validRequest);

            assertEquals("EMP002", created.employeeId());
            assertEquals("Ananya", created.firstName());
            assertEquals("Verma", created.lastName());
            assertEquals("Ananya Verma", created.fullName());
            assertEquals("ananya@example.com", created.email());
            assertEquals("Product", created.department());

            verify(employeeRepository).save(employeeCaptor.capture());
            assertEquals("EMP002", employeeCaptor.getValue().getEmployeeId());

            verify(employeeAuditService).record(
                    eq(AuditAction.CREATE),
                    any(Employee.class),
                    auditMessageCaptor.capture()
            );
            assertEquals(true, auditMessageCaptor.getValue().contains("EMP002"));
        }

        @Test
        void shouldThrowDuplicateResourceExceptionWhenEmployeeIdAlreadyExists() {
            when(employeeRepository.existsByEmployeeIdIgnoreCase("EMP002")).thenReturn(true);

            assertThrows(
                    DuplicateResourceException.class,
                    () -> employeeService.createEmployee(validRequest)
            );

            verify(employeeRepository, never()).save(any());
            verifyNoInteractions(employeeAuditService);
        }

        @Test
        void shouldThrowDuplicateResourceExceptionWhenEmailAlreadyExists() {
            when(employeeRepository.existsByEmployeeIdIgnoreCase("EMP002")).thenReturn(false);
            when(employeeRepository.existsByEmailIgnoreCase("ananya@example.com")).thenReturn(true);

            assertThrows(
                    DuplicateResourceException.class,
                    () -> employeeService.createEmployee(validRequest)
            );

            verify(employeeRepository, never()).save(any());
            verifyNoInteractions(employeeAuditService);
        }
    }

    @Nested
    class ServiceUpdateEmployeeTests {

        @Test
        void shouldUpdateEmployeeExcludingCurrentIdFromUniquenessCheckAndRecordAudit() {
            when(employeeRepository.findByEmployeeIdIgnoreCase("EMP001"))
                    .thenReturn(Optional.of(sampleEmployee));
            when(employeeRepository.existsByEmployeeIdIgnoreCaseAndIdNot("EMP002", 1L))
                    .thenReturn(false);
            when(employeeRepository.existsByEmailIgnoreCaseAndIdNot("ananya@example.com", 1L))
                    .thenReturn(false);
            when(employeeRepository.save(sampleEmployee)).thenReturn(sampleEmployee);

            EmployeeResponse updated = employeeService.updateEmployeeByEmployeeId("EMP001", validRequest);

            assertEquals("EMP002", updated.employeeId());
            assertEquals("Ananya Verma", updated.fullName());
            verify(employeeAuditService).record(
                    eq(AuditAction.UPDATE),
                    eq(sampleEmployee),
                    auditMessageCaptor.capture()
            );
            assertEquals(true, auditMessageCaptor.getValue().contains("EMP002"));
        }

        @Test
        void shouldThrowResourceNotFoundWhenUpdatingNonExistentEmployee() {
            when(employeeRepository.findByEmployeeIdIgnoreCase("NOPE"))
                    .thenReturn(Optional.empty());

            assertThrows(
                    ResourceNotFoundException.class,
                    () -> employeeService.updateEmployeeByEmployeeId("NOPE", validRequest)
            );

            verify(employeeRepository, never()).save(any());
            verifyNoInteractions(employeeAuditService);
        }

        @Test
        void shouldThrowDuplicateResourceExceptionWhenUpdatedEmailConflictsWithAnotherRecord() {
            when(employeeRepository.findByEmployeeIdIgnoreCase("EMP001"))
                    .thenReturn(Optional.of(sampleEmployee));
            when(employeeRepository.existsByEmployeeIdIgnoreCaseAndIdNot("EMP002", 1L))
                    .thenReturn(false);
            when(employeeRepository.existsByEmailIgnoreCaseAndIdNot("ananya@example.com", 1L))
                    .thenReturn(true);

            assertThrows(
                    DuplicateResourceException.class,
                    () -> employeeService.updateEmployeeByEmployeeId("EMP001", validRequest)
            );

            verify(employeeRepository, never()).save(any());
            verifyNoInteractions(employeeAuditService);
        }
    }

    @Nested
    class ServiceDeleteEmployeeTests {

        @Test
        void shouldRecordDeleteAuditBeforeDeletingEmployee() {
            when(employeeRepository.findByEmployeeIdIgnoreCase("EMP001"))
                    .thenReturn(Optional.of(sampleEmployee));
            doNothing().when(employeeRepository).delete(sampleEmployee);

            employeeService.deleteEmployeeByEmployeeId("EMP001");

            var ordered = inOrder(employeeAuditService, employeeRepository);
            ordered.verify(employeeAuditService).record(
                    eq(AuditAction.DELETE),
                    eq(sampleEmployee),
                    any(String.class)
            );
            ordered.verify(employeeRepository, times(1)).delete(sampleEmployee);
        }

        @Test
        void shouldThrowResourceNotFoundWhenDeletingNonExistentEmployee() {
            when(employeeRepository.findByEmployeeIdIgnoreCase("MISSING"))
                    .thenReturn(Optional.empty());

            assertThrows(
                    ResourceNotFoundException.class,
                    () -> employeeService.deleteEmployeeByEmployeeId("MISSING")
            );

            verify(employeeRepository, never()).delete(any());
            verifyNoInteractions(employeeAuditService);
        }
    }

    @Nested
    class ControllerDelegateTests {

        @Test
        void shouldReturnCreatedStatusOnPostEmployee() {
            when(employeeRepository.existsByEmployeeIdIgnoreCase("EMP002")).thenReturn(false);
            when(employeeRepository.existsByEmailIgnoreCase("ananya@example.com")).thenReturn(false);
            when(employeeRepository.save(any(Employee.class))).thenAnswer(invocation -> invocation.getArgument(0));

            ResponseEntity<EmployeeResponse> response = employeeController.createEmployee(validRequest);

            assertEquals(HttpStatus.CREATED, response.getStatusCode());
            assertNotNull(response.getBody());
            assertEquals("EMP002", response.getBody().employeeId());
        }

        @Test
        void shouldReturnNoContentStatusOnDeleteEmployee() {
            when(employeeRepository.findByEmployeeIdIgnoreCase("EMP001"))
                    .thenReturn(Optional.of(sampleEmployee));

            ResponseEntity<Void> response = employeeController.deleteEmployee("EMP001");

            assertEquals(HttpStatus.NO_CONTENT, response.getStatusCode());
        }

        @Test
        void shouldDelegateGetEmployeesAndGetByIdAndPut() {
            when(employeeRepository.searchAndFilter(
                    eq("dev"),
                    eq("Engineering"),
                    eq(EmployeeStatus.ACTIVE),
                    any(Pageable.class)
            )).thenReturn(new PageImpl<>(List.of(sampleEmployee)));
            when(employeeRepository.findByEmployeeIdIgnoreCase("EMP001"))
                    .thenReturn(Optional.of(sampleEmployee));
            when(employeeRepository.existsByEmployeeIdIgnoreCaseAndIdNot("EMP002", 1L))
                    .thenReturn(false);
            when(employeeRepository.existsByEmailIgnoreCaseAndIdNot("ananya@example.com", 1L))
                    .thenReturn(false);
            when(employeeRepository.save(sampleEmployee)).thenReturn(sampleEmployee);

            Page<EmployeeResponse> page = employeeController.getEmployees(
                    "dev", "Engineering", EmployeeStatus.ACTIVE, 0, 10, "employeeId", "asc"
            );
            EmployeeResponse single = employeeController.getEmployee("EMP001");
            EmployeeResponse updated = employeeController.updateEmployee("EMP001", validRequest);

            assertEquals(1, page.getTotalElements());
            assertEquals("EMP001", single.employeeId());
            assertEquals("EMP002", updated.employeeId());
        }
    }
}