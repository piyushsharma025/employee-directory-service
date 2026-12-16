package com.piyush.employee_directory_backend.config;

import com.piyush.employee_directory_backend.entity.Employee;
import com.piyush.employee_directory_backend.entity.EmployeeStatus;
import com.piyush.employee_directory_backend.repository.EmployeeRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDate;
import java.util.List;

@Configuration
public class DataSeeder {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    @Bean
    CommandLineRunner seedEmployees(EmployeeRepository employeeRepository) {
        return args -> {
            long existingCount = employeeRepository.count();
            if (existingCount > 0) {
                log.info("Skipping employee seeding; {} employee records already exist", existingCount);
                return;
            }

            List<Employee> sampleEmployees = List.of(
                    create("EMP-101", "Aarav", "Sharma", "aarav.sharma@company.com", "Engineering", LocalDate.of(2023, 4, 10), EmployeeStatus.ACTIVE),
                    create("EMP-102", "Priya", "Nair", "priya.nair@company.com", "Product", LocalDate.of(2024, 1, 15), EmployeeStatus.ACTIVE),
                    create("EMP-103", "Rohan", "Verma", "rohan.verma@company.com", "Engineering", LocalDate.of(2022, 8, 1), EmployeeStatus.ACTIVE),
                    create("EMP-104", "Ananya", "Iyer", "ananya.iyer@company.com", "Design", LocalDate.of(2024, 6, 3), EmployeeStatus.ACTIVE),
                    create("EMP-105", "Vikram", "Singh", "vikram.singh@company.com", "HR", LocalDate.of(2021, 11, 20), EmployeeStatus.INACTIVE),
                    create("EMP-106", "Neha", "Gupta", "neha.gupta@company.com", "Engineering", LocalDate.of(2025, 2, 12), EmployeeStatus.ACTIVE),
                    create("EMP-107", "Siddharth", "Patel", "siddharth.patel@company.com", "Operations", LocalDate.of(2023, 7, 18), EmployeeStatus.ACTIVE),
                    create("EMP-108", "Kavita", "Mehta", "kavita.mehta@company.com", "Finance", LocalDate.of(2022, 3, 5), EmployeeStatus.INACTIVE),
                    create("EMP-109", "Aditya", "Joshi", "aditya.joshi@company.com", "Engineering", LocalDate.of(2024, 9, 24), EmployeeStatus.ACTIVE),
                    create("EMP-110", "Pooja", "Kulkarni", "pooja.kulkarni@company.com", "Product", LocalDate.of(2023, 12, 11), EmployeeStatus.ACTIVE),
                    create("EMP-111", "Arjun", "Rao", "arjun.rao@company.com", "Design", LocalDate.of(2025, 1, 8), EmployeeStatus.INACTIVE),
                    create("EMP-112", "Meera", "Reddy", "meera.reddy@company.com", "HR", LocalDate.of(2022, 5, 19), EmployeeStatus.ACTIVE),
                    create("EMP-113", "Karan", "Malhotra", "karan.malhotra@company.com", "Engineering", LocalDate.of(2021, 9, 14), EmployeeStatus.ACTIVE),
                    create("EMP-114", "Divya", "Kapoor", "divya.kapoor@company.com", "Operations", LocalDate.of(2024, 3, 27), EmployeeStatus.ACTIVE),
                    create("EMP-115", "Nikhil", "Bansal", "nikhil.bansal@company.com", "Finance", LocalDate.of(2023, 1, 30), EmployeeStatus.INACTIVE),
                    create("EMP-116", "Sneha", "Agarwal", "sneha.agarwal@company.com", "Product", LocalDate.of(2024, 11, 4), EmployeeStatus.ACTIVE),
                    create("EMP-117", "Manish", "Chopra", "manish.chopra@company.com", "Engineering", LocalDate.of(2022, 10, 16), EmployeeStatus.ACTIVE),
                    create("EMP-118", "Ritu", "Desai", "ritu.desai@company.com", "Design", LocalDate.of(2023, 8, 22), EmployeeStatus.ACTIVE),
                    create("EMP-119", "Varun", "Pillai", "varun.pillai@company.com", "Operations", LocalDate.of(2021, 6, 7), EmployeeStatus.INACTIVE),
                    create("EMP-120", "Swati", "Chatterjee", "swati.chatterjee@company.com", "HR", LocalDate.of(2025, 3, 15), EmployeeStatus.ACTIVE)
            );

            List<Employee> saved = employeeRepository.saveAll(sampleEmployees);
            List<String> seededEmployeeIds = saved.stream()
                    .map(Employee::getEmployeeId)
                    .toList();
            log.info("Seeded {} sample employees with employeeIds={}", saved.size(), seededEmployeeIds);
        };
    }

    private Employee create(
            String empId,
            String firstName,
            String lastName,
            String email,
            String department,
            LocalDate doj,
            EmployeeStatus status
    ) {
        log.debug("Building sample employee with employeeId={}, department={}, status={}", empId, department, status);
        Employee e = new Employee();
        e.setEmployeeId(empId);
        e.setFirstName(firstName);
        e.setLastName(lastName);
        e.setEmail(email);
        e.setDepartment(department);
        e.setDateOfJoining(doj);
        e.setStatus(status);
        return e;
    }
}