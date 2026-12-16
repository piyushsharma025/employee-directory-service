package com.piyush.employee_directory_backend.service;

import com.piyush.employee_directory_backend.entity.AuditAction;
import com.piyush.employee_directory_backend.entity.Employee;
import com.piyush.employee_directory_backend.entity.EmployeeAuditLog;
import com.piyush.employee_directory_backend.repository.EmployeeAuditLogRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
public class EmployeeAuditService {

    private static final Logger log = LoggerFactory.getLogger(EmployeeAuditService.class);

    private final EmployeeAuditLogRepository auditLogRepository;

    public EmployeeAuditService(EmployeeAuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void record(AuditAction action, Employee employee, String summary) {
        String actor = currentActor();
        Instant occurredAt = Instant.now();

        EmployeeAuditLog auditEntry = new EmployeeAuditLog();
        auditEntry.setAction(action.name());
        auditEntry.setEmployeePkId(employee.getId());
        auditEntry.setEmployeeCode(employee.getEmployeeId());
        auditEntry.setPerformedBy(actor);
        auditEntry.setOccurredAt(occurredAt);
        auditEntry.setSummary(summary);

        auditLogRepository.save(auditEntry);
        log.info("Recorded audit log -> action={}, employeeCode={}, performedBy={}, occurredAt={}",
                action.name(), employee.getEmployeeId(), actor, occurredAt);
        log.debug("Audit summary for employeeCode={}: {}", employee.getEmployeeId(), summary);
    }

    private String currentActor() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth instanceof AnonymousAuthenticationToken) {
            log.debug("No authenticated user in SecurityContext; defaulting audit actor to 'system'");
            return "system";
        }
        return auth.getName();
    }
}