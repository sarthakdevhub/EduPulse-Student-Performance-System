package com.studentperformance.service;

import com.studentperformance.dto.RecommendationResponse;
import com.studentperformance.entity.Student;
import com.studentperformance.enums.RiskLevel;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class RecommendationService {

    private final StudentService studentService;
    private final PerformanceService performanceService;
    private final GeminiService geminiService;

    public RecommendationService(
            StudentService studentService,
            PerformanceService performanceService,
            GeminiService geminiService) {
        this.studentService = studentService;
        this.performanceService = performanceService;
        this.geminiService = geminiService;
    }

    @Transactional(readOnly = true)
    public RecommendationResponse generateForStudent(Long studentId) {
        Student student = studentService.findEntityById(studentId);
        boolean attendanceWarning = performanceService.hasAttendanceWarning(student.getAttendance());

        RecommendationResponse response = new RecommendationResponse();
        response.setStudentId(student.getId());
        response.setStudentName(student.getStudentName());
        response.setCourse(student.getCourse());
        response.setSemester(student.getSemester());
        response.setPerformanceScore(student.getPerformanceScore());
        response.setRiskLevel(student.getRiskLevel());
        response.setRiskLabel(student.getRiskLevel().getDisplayName());
        response.setAttendanceWarning(attendanceWarning);
        response.setGeneratedAt(LocalDateTime.now());

        // Attempt Gemini AI call with strictly anonymized academic metrics
        Optional<GeminiService.AiRecommendationPayload> aiResult = geminiService.generateStudyRecommendations(
                student.getCourse(),
                student.getSemester(),
                student.getAttendance(),
                student.getAssignmentAverage(),
                student.getInternalTestAverage(),
                student.getPreviousScore(),
                student.getPerformanceScore(),
                student.getRiskLevel(),
                attendanceWarning
        );

        if (aiResult.isPresent()) {
            GeminiService.AiRecommendationPayload payload = aiResult.get();
            response.setPerformanceSummary(payload.performanceSummary());
            response.setImprovementAreas(payload.improvementAreas());
            response.setStudyRecommendations(payload.studyRecommendations());
            response.setWeeklyActionPlan(payload.weeklyActionPlan());
            response.setSource("GEMINI_AI");
            response.setAiAvailable(true);
            response.setNotice("Generated using Google Gemini (" + geminiService.getModel()
                    + ") with anonymized academic indicators. Recommendations are advisory study guidance.");
        } else {
            populateFallbackRecommendations(student, attendanceWarning, response);
        }

        return response;
    }

    private void populateFallbackRecommendations(
            Student student,
            boolean attendanceWarning,
            RecommendationResponse response) {

        String riskContext = switch (student.getRiskLevel()) {
            case LOW_RISK -> "demonstrates strong and consistent academic progress across evaluated indicators";
            case MEDIUM_RISK -> "shows moderate academic standing with targeted opportunities to strengthen performance";
            case HIGH_RISK -> "requires structured academic support and regular check-ins to address foundational gaps";
        };

        String summary = String.format(
                "With a weighted performance score of %.2f/100 (%s), the student %s.%s",
                student.getPerformanceScore(),
                student.getRiskLevel().getDisplayName(),
                riskContext,
                attendanceWarning ? " An attendance warning is active because attendance is below 60%." : ""
        );

        List<String> improvementAreas = performanceService.identifyImprovementAreas(student);
        List<String> recommendations = buildRuleBasedRecommendations(student, attendanceWarning);
        List<String> weeklyPlan = buildWeeklyActionPlan(student, attendanceWarning);

        response.setPerformanceSummary(summary);
        response.setImprovementAreas(improvementAreas);
        response.setStudyRecommendations(recommendations);
        response.setWeeklyActionPlan(weeklyPlan);
        response.setSource("FALLBACK_RULE_ENGINE");
        response.setAiAvailable(false);
        response.setNotice(geminiService.isConfigured()
                ? "External Gemini AI API is currently unavailable or timed out. Showing structured Java rule-based fallback recommendations."
                : "Gemini API key is not configured. Showing structured Java rule-based fallback recommendations.");
    }

    private List<String> buildRuleBasedRecommendations(Student student, boolean attendanceWarning) {
        List<String> recs = new ArrayList<>();

        if (attendanceWarning) {
            recs.add("Prioritize attending all scheduled lectures and lab sessions to raise attendance above 75% and avoid missing core explanations.");
        } else if (student.getAttendance() < 75.0) {
            recs.add("Maintain a weekly attendance checklist and review missed lecture notes within 24 hours of any absence.");
        }

        if (student.getInternalTestAverage() < 60.0) {
            recs.add("Break syllabus units into small daily study blocks and practice previous internal test questions under timed conditions.");
        } else if (student.getInternalTestAverage() < 75.0) {
            recs.add("Analyze mistakes from recent internal assessments and create a short formula/concept error log for weekly review.");
        }

        if (student.getAssignmentAverage() < 65.0) {
            recs.add("Start assignments at least 4 days before deadlines and verify every rubric requirement before submission.");
        } else if (student.getAssignmentAverage() < 80.0) {
            recs.add("Seek brief faculty feedback on assignment drafts to improve depth, structure, and technical clarity.");
        }

        if (student.getPreviousScore() < 60.0) {
            recs.add("Dedicate 20 minutes per study session to revisiting prerequisite concepts from earlier semesters.");
        }

        if (student.getRiskLevel() == RiskLevel.HIGH_RISK) {
            recs.add("Schedule a bi-weekly 15-minute mentoring check-in with the course instructor to track progress and resolve blockers early.");
        } else if (student.getRiskLevel() == RiskLevel.LOW_RISK) {
            recs.add("Continue consistent study routines and deepen mastery through mini-projects, coding exercises, or peer study groups.");
        }

        recs.add("Use active recall (self-quizzing and summarizing concepts in your own words) instead of passive re-reading.");
        return recs;
    }

    private List<String> buildWeeklyActionPlan(Student student, boolean attendanceWarning) {
        List<String> plan = new ArrayList<>();
        plan.add("Monday – Tuesday: Review lecture notes from the current week and list any unclear topics for faculty office hours.");
        if (attendanceWarning) {
            plan.add("Wednesday: Attend 100% of scheduled classes and pair with a classmate to recover notes from previously missed sessions.");
        } else {
            plan.add("Wednesday: Complete 45–60 minutes of focused practice problems targeting the lowest-scoring subject area.");
        }
        plan.add("Thursday: Work on upcoming assignments early, checking formatting, references, and rubric criteria.");
        plan.add("Friday: Take a 30-minute self-quiz on recent internal test topics and review any incorrect answers.");
        plan.add("Weekend: Spend 60 minutes consolidating summary sheets and planning study goals for the next week.");
        return plan;
    }
}
