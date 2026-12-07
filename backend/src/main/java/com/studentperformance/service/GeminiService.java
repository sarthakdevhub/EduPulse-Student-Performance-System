package com.studentperformance.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.studentperformance.enums.RiskLevel;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.time.Duration;
import java.util.*;

/**
 * Integrates with Google Gemini REST API using a configurable free-tier model.
 * PRIVACY RULE: Never sends student names, emails, or any personally identifiable information (PII).
 */
@Service
public class GeminiService {

    private static final Logger logger = LoggerFactory.getLogger(GeminiService.class);

    private final String apiKey;
    private final String model;
    private final String apiUrl;
    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    public GeminiService(
            @Value("${app.gemini.api-key:}") String apiKey,
            @Value("${app.gemini.model:gemini-2.0-flash}") String model,
            @Value("${app.gemini.api-url:https://generativelanguage.googleapis.com/v1beta/models}") String apiUrl,
            @Value("${app.gemini.timeout-seconds:15}") int timeoutSeconds,
            ObjectMapper objectMapper) {
        this.apiKey = apiKey != null ? apiKey.trim() : "";
        this.model = model != null && !model.isBlank() ? model.trim() : "gemini-2.0-flash";
        this.apiUrl = apiUrl;
        this.objectMapper = objectMapper;

        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        int timeoutMs = (int) Duration.ofSeconds(Math.max(timeoutSeconds, 3)).toMillis();
        requestFactory.setConnectTimeout(timeoutMs);
        requestFactory.setReadTimeout(timeoutMs);

        this.restClient = RestClient.builder()
                .requestFactory(requestFactory)
                .build();
    }

    public boolean isConfigured() {
        return !apiKey.isBlank() && !apiKey.equalsIgnoreCase("your_gemini_api_key_here");
    }

    public String getModel() {
        return model;
    }

    public Optional<AiRecommendationPayload> generateStudyRecommendations(
            String course,
            int semester,
            double attendance,
            double assignmentAverage,
            double internalTestAverage,
            double previousScore,
            double performanceScore,
            RiskLevel riskLevel,
            boolean attendanceWarning) {

        if (!isConfigured()) {
            return Optional.empty();
        }

        try {
            String prompt = buildPrivacySafePrompt(
                    course, semester, attendance, assignmentAverage,
                    internalTestAverage, previousScore, performanceScore,
                    riskLevel, attendanceWarning
            );

            Map<String, Object> requestBody = Map.of(
                    "contents", List.of(
                            Map.of("parts", List.of(Map.of("text", prompt)))
                    ),
                    "generationConfig", Map.of(
                            "temperature", 0.4,
                            "maxOutputTokens", 900,
                            "responseMimeType", "application/json"
                    )
            );

            String endpoint = apiUrl + "/" + model + ":generateContent?key=" + apiKey;
            String rawResponse = restClient.post()
                    .uri(endpoint)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(requestBody)
                    .retrieve()
                    .body(String.class);

            return parseAndValidateResponse(rawResponse);
        } catch (Exception ex) {
            // Never log API key or sensitive details
            logger.warn("Gemini API unavailable or returned an error ({}). Falling back to rule-based recommendations.",
                    ex.getClass().getSimpleName());
            return Optional.empty();
        }
    }

    private String buildPrivacySafePrompt(
            String course,
            int semester,
            double attendance,
            double assignmentAverage,
            double internalTestAverage,
            double previousScore,
            double performanceScore,
            RiskLevel riskLevel,
            boolean attendanceWarning) {

        return """
                You are an academic advisor assistant helping a teacher design a supportive, constructive study plan.
                Important guidelines:
                - Do NOT guarantee specific grades or academic outcomes.
                - Do NOT make unsupported claims about the student's innate ability.
                - Be practical, encouraging, and specific to the provided academic indicators.
                - Return ONLY valid JSON matching the exact schema below.

                Anonymous Academic Profile (no personal identifiers):
                - Course: %s (Semester %d)
                - Attendance: %.1f%% %s
                - Assignment Average: %.1f / 100
                - Internal Test Average: %.1f / 100
                - Previous Academic Score: %.1f / 100
                - Weighted Performance Score (rule-based): %.2f / 100
                - Academic Risk Category: %s

                Required JSON schema:
                {
                  "performanceSummary": "2-3 sentence supportive summary of current standing",
                  "improvementAreas": ["3 to 4 concise bullet strings explaining main improvement areas"],
                  "studyRecommendations": ["4 to 5 realistic, constructive study habits and strategies"],
                  "weeklyActionPlan": ["5 concrete weekly steps labeled Day/Phase or Week focus"]
                }
                """.formatted(
                course,
                semester,
                attendance,
                attendanceWarning ? "(ATTENDANCE WARNING: below 60%)" : "",
                assignmentAverage,
                internalTestAverage,
                previousScore,
                performanceScore,
                riskLevel.getDisplayName()
        );
    }

    private Optional<AiRecommendationPayload> parseAndValidateResponse(String rawResponse) {
        if (rawResponse == null || rawResponse.isBlank()) {
            return Optional.empty();
        }
        try {
            JsonNode root = objectMapper.readTree(rawResponse);
            JsonNode candidates = root.path("candidates");
            if (!candidates.isArray() || candidates.isEmpty()) {
                return Optional.empty();
            }

            String text = candidates.get(0)
                    .path("content")
                    .path("parts")
                    .get(0)
                    .path("text")
                    .asText("");

            if (text.isBlank()) {
                return Optional.empty();
            }

            // Strip markdown code fences if present
            String cleaned = text.trim();
            if (cleaned.startsWith("```")) {
                cleaned = cleaned.replaceFirst("^```(?:json)?\\s*", "")
                        .replaceFirst("\\s*```$", "")
                        .trim();
            }

            JsonNode payloadNode = objectMapper.readTree(cleaned);
            String summary = payloadNode.path("performanceSummary").asText("").trim();
            List<String> areas = extractStringList(payloadNode.path("improvementAreas"));
            List<String> recommendations = extractStringList(payloadNode.path("studyRecommendations"));
            List<String> weeklyPlan = extractStringList(payloadNode.path("weeklyActionPlan"));

            if (summary.isBlank() || areas.isEmpty() || recommendations.isEmpty() || weeklyPlan.isEmpty()) {
                return Optional.empty();
            }

            return Optional.of(new AiRecommendationPayload(summary, areas, recommendations, weeklyPlan));
        } catch (Exception ex) {
            logger.warn("Failed to parse Gemini AI response payload. Using fallback recommendations.");
            return Optional.empty();
        }
    }

    private List<String> extractStringList(JsonNode node) {
        List<String> list = new ArrayList<>();
        if (node != null && node.isArray()) {
            for (JsonNode item : node) {
                String value = item.asText("").trim();
                if (!value.isBlank()) {
                    list.add(value);
                }
            }
        }
        return list;
    }

    public record AiRecommendationPayload(
            String performanceSummary,
            List<String> improvementAreas,
            List<String> studyRecommendations,
            List<String> weeklyActionPlan
    ) {}
}
