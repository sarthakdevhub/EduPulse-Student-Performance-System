package com.studentperformance.dto;

import com.studentperformance.enums.RiskLevel;
import java.time.LocalDateTime;
import java.util.List;

public class RecommendationResponse {

    private Long studentId;
    private String studentName;
    private String course;
    private Integer semester;
    private Double performanceScore;
    private RiskLevel riskLevel;
    private String riskLabel;
    private boolean attendanceWarning;
    private String performanceSummary;
    private List<String> improvementAreas;
    private List<String> studyRecommendations;
    private List<String> weeklyActionPlan;
    private String source; // "GEMINI_AI" or "FALLBACK_RULE_ENGINE"
    private boolean aiAvailable;
    private String notice;
    private LocalDateTime generatedAt;

    public Long getStudentId() {
        return studentId;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }

    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }

    public String getCourse() {
        return course;
    }

    public void setCourse(String course) {
        this.course = course;
    }

    public Integer getSemester() {
        return semester;
    }

    public void setSemester(Integer semester) {
        this.semester = semester;
    }

    public Double getPerformanceScore() {
        return performanceScore;
    }

    public void setPerformanceScore(Double performanceScore) {
        this.performanceScore = performanceScore;
    }

    public RiskLevel getRiskLevel() {
        return riskLevel;
    }

    public void setRiskLevel(RiskLevel riskLevel) {
        this.riskLevel = riskLevel;
    }

    public String getRiskLabel() {
        return riskLabel;
    }

    public void setRiskLabel(String riskLabel) {
        this.riskLabel = riskLabel;
    }

    public boolean isAttendanceWarning() {
        return attendanceWarning;
    }

    public void setAttendanceWarning(boolean attendanceWarning) {
        this.attendanceWarning = attendanceWarning;
    }

    public String getPerformanceSummary() {
        return performanceSummary;
    }

    public void setPerformanceSummary(String performanceSummary) {
        this.performanceSummary = performanceSummary;
    }

    public List<String> getImprovementAreas() {
        return improvementAreas;
    }

    public void setImprovementAreas(List<String> improvementAreas) {
        this.improvementAreas = improvementAreas;
    }

    public List<String> getStudyRecommendations() {
        return studyRecommendations;
    }

    public void setStudyRecommendations(List<String> studyRecommendations) {
        this.studyRecommendations = studyRecommendations;
    }

    public List<String> getWeeklyActionPlan() {
        return weeklyActionPlan;
    }

    public void setWeeklyActionPlan(List<String> weeklyActionPlan) {
        this.weeklyActionPlan = weeklyActionPlan;
    }

    public String getSource() {
        return source;
    }

    public void setSource(String source) {
        this.source = source;
    }

    public boolean isAiAvailable() {
        return aiAvailable;
    }

    public void setAiAvailable(boolean aiAvailable) {
        this.aiAvailable = aiAvailable;
    }

    public String getNotice() {
        return notice;
    }

    public void setNotice(String notice) {
        this.notice = notice;
    }

    public LocalDateTime getGeneratedAt() {
        return generatedAt;
    }

    public void setGeneratedAt(LocalDateTime generatedAt) {
        this.generatedAt = generatedAt;
    }
}
