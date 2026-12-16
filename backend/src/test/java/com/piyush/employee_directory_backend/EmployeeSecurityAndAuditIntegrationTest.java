package com.piyush.employee_directory_backend;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.piyush.employee_directory_backend.repository.EmployeeAuditLogRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class EmployeeSecurityAndAuditIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private EmployeeAuditLogRepository auditLogRepository;

    private record TokenPair(String accessToken, String refreshToken) {}

    private TokenPair login(String username, String password) throws Exception {
        String body = """
                {"username":"%s","password":"%s"}
                """.formatted(username, password);

        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andReturn();

        JsonNode data = objectMapper.readTree(result.getResponse().getContentAsString()).path("data");
        return new TokenPair(
                data.path("accessToken").asText(),
                data.path("refreshToken").asText()
        );
    }

    @Test
    void unauthenticatedRequestToEmployeesReturns401() throws Exception {
        mockMvc.perform(get("/api/employees"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void viewerCanReadEmployeesButCannotCreateOrDelete() throws Exception {
        TokenPair viewerTokens = login("viewer", "viewer123");

        mockMvc.perform(get("/api/employees")
                        .header("Authorization", "Bearer " + viewerTokens.accessToken()))
                .andExpect(status().isOk());

        String uniqueSuffix = UUID.randomUUID().toString().substring(0, 8);
        String newEmpJson = """
                {
                  "employeeId": "EMP-VIEWER-%s",
                  "firstName": "Test",
                  "lastName": "User",
                  "email": "viewer.%s@example.com",
                  "department": "Engineering",
                  "role": "Developer",
                  "status": "ACTIVE",
                  "dateOfJoining": "2025-01-15"
                }
                """.formatted(uniqueSuffix, uniqueSuffix);

        mockMvc.perform(post("/api/employees")
                        .header("Authorization", "Bearer " + viewerTokens.accessToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(newEmpJson))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminCrudCreatesAuditLogsAndRefreshLogoutWorks() throws Exception {
        TokenPair adminTokens = login("admin", "admin123");

        String uniqueSuffix = UUID.randomUUID().toString().substring(0, 8);
        String empCode = "EMP-" + uniqueSuffix;
        String empEmail = "aarav.%s@example.com".formatted(uniqueSuffix);

        String createPayload = """
                {
                  "employeeId": "%s",
                  "firstName": "Aarav",
                  "lastName": "Sharma",
                  "email": "%s",
                  "department": "Platform",
                  "role": "Backend Engineer",
                  "status": "ACTIVE",
                  "dateOfJoining": "2025-01-15"
                }
                """.formatted(empCode, empEmail);

        MvcResult createResult = mockMvc.perform(post("/api/employees")
                        .header("Authorization", "Bearer " + adminTokens.accessToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createPayload))
                .andExpect(status().is2xxSuccessful())
                .andExpect(jsonPath("$.employeeId").value(empCode))
                .andReturn();

        JsonNode createdBody = objectMapper.readTree(createResult.getResponse().getContentAsString());
        long empId = createdBody.path("id").asLong();
        assertThat(empId).isPositive();

        String updatePayload = """
                {
                  "employeeId": "%s",
                  "firstName": "Aarav",
                  "lastName": "Sharma",
                  "email": "%s",
                  "department": "Platform",
                  "role": "Senior Backend Engineer",
                  "status": "ACTIVE",
                  "dateOfJoining": "2025-01-15"
                }
                """.formatted(empCode, empEmail);

        mockMvc.perform(put("/api/employees/{id}", empId)
                        .header("Authorization", "Bearer " + adminTokens.accessToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(updatePayload))
                .andExpect(status().isOk());

        mockMvc.perform(delete("/api/employees/{id}", empId)
                        .header("Authorization", "Bearer " + adminTokens.accessToken()))
                .andExpect(status().isNoContent());

        assertThat(auditLogRepository.findAll())
                .anySatisfy(log -> {
                    assertThat(log.getAction()).isEqualTo("CREATE");
                    assertThat(log.getPerformedBy()).isEqualTo("admin");
                })
                .anySatisfy(log -> {
                    assertThat(log.getAction()).isEqualTo("UPDATE");
                    assertThat(log.getPerformedBy()).isEqualTo("admin");
                })
                .anySatisfy(log -> {
                    assertThat(log.getAction()).isEqualTo("DELETE");
                    assertThat(log.getPerformedBy()).isEqualTo("admin");
                });

        String refreshPayload = """
                {"refreshToken":"%s"}
                """.formatted(adminTokens.refreshToken());

        MvcResult refreshResult = mockMvc.perform(post("/api/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(refreshPayload))
                .andExpect(status().isOk())
                .andReturn();

        String rotatedRefreshToken = objectMapper.readTree(refreshResult.getResponse().getContentAsString())
                .path("data")
                .path("refreshToken")
                .asText();

        mockMvc.perform(post("/api/auth/logout")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"refreshToken":"%s"}
                                """.formatted(rotatedRefreshToken)))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/auth/refresh")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"refreshToken":"%s"}
                                """.formatted(rotatedRefreshToken)))
                .andExpect(status().isUnauthorized());
    }
}