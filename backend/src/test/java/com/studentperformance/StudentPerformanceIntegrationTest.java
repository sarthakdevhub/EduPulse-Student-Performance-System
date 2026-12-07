package com.studentperformance;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.studentperformance.dto.LoginRequest;
import com.studentperformance.dto.StudentRequest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class StudentPerformanceIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void fullWorkflowShouldAuthenticateCalculateScoreAndGenerateFallbackRecommendation() throws Exception {
        // 1. Login with seeded admin account
        LoginRequest loginRequest = new LoginRequest();
        loginRequest.setUsername("admin");
        loginRequest.setPassword("admin123");

        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token", not(emptyString())))
                .andReturn();

        JsonNode loginJson = objectMapper.readTree(loginResult.getResponse().getContentAsString());
        String token = loginJson.get("token").asText();
        String authHeader = "Bearer " + token;

        // 2. Verify dashboard summary reflects seeded demo students
        mockMvc.perform(get("/api/dashboard/summary").header("Authorization", authHeader))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalStudents", greaterThanOrEqualTo(25)));

        // 3. Create a student with attendance warning (< 60%) and verify score calculation
        StudentRequest studentRequest = new StudentRequest();
        studentRequest.setStudentName("Test Student");
        studentRequest.setStudentEmail("test.student@demo.edu");
        studentRequest.setCourse("MCA - AI & ML");
        studentRequest.setSemester(4);
        studentRequest.setAttendance(55.0);          // 55 * 0.20 = 11
        studentRequest.setAssignmentAverage(80.0);   // 80 * 0.20 = 16
        studentRequest.setInternalTestAverage(70.0); // 70 * 0.30 = 21
        studentRequest.setPreviousScore(60.0);       // 60 * 0.30 = 18 -> Total = 66.0 (MEDIUM_RISK)

        MvcResult createResult = mockMvc.perform(post("/api/students")
                        .header("Authorization", authHeader)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(studentRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.performanceScore", is(66.0)))
                .andExpect(jsonPath("$.riskLevel", is("MEDIUM_RISK")))
                .andExpect(jsonPath("$.attendanceWarning", is(true)))
                .andReturn();

        long createdId = objectMapper.readTree(createResult.getResponse().getContentAsString()).get("id").asLong();

        // 4. Generate fallback recommendation (Gemini key empty in test profile)
        mockMvc.perform(post("/api/recommendations/" + createdId)
                        .header("Authorization", authHeader))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.source", is("FALLBACK_RULE_ENGINE")))
                .andExpect(jsonPath("$.aiAvailable", is(false)))
                .andExpect(jsonPath("$.studyRecommendations", not(empty())))
                .andExpect(jsonPath("$.weeklyActionPlan", not(empty())));

        // 5. Export CSV report
        mockMvc.perform(get("/api/reports/students?format=csv")
                        .header("Authorization", authHeader))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith("text/csv"))
                .andExpect(content().string(containsString("Test Student")));
    }
}
