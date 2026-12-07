package com.studentperformance.dto;

import com.studentperformance.enums.RiskLevel;
import java.time.LocalDateTime;
import java.util.List;

public class StudentResponse {

    private Long id;
    private String studentName;
    private String studentEmail;
    private String course;
    private Integer semester;
    private Double attendance;
    private Double assignmentAverage;
    private Double internalTestAverage;
    private Double previousScore;
    private Double performanceScore;
    private RiskLevel riskLevel;
    private String riskLabel;
    private boolean attendanceWarning;
    private List<String> improvementAreas;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }

    public String getStudentEmail() {
        return studentEmail;
    }

    public void setStudentEmail(String studentEmail) {
        this.studentEmail = studentEmail;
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

    public Double getAttendance() {
        return attendance;
    }

    public void setAttendance(Double attendance) {
        this.attendance = attendance;
    }

    public Double getAssignmentAverage() {
        return assignmentAverage;
    }

    public void setAssignmentAverage(Double assignmentAverage) {
        this.assignmentAverage = assignmentAverage;
    }

    public Double getInternalTestAverage() {
        return internalTestAverage;
    }

    public void setInternalTestAverage(Double internalTestAverage) {
        this.internalTestAverage = internalTestAverage;
    }

    public Double getPreviousScore() {
        return previousScore;
    }

    public void setPreviousScore(Double previousScore) {
        this.previousScore = previousScore;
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

    public List<String> getImprovementAreas() {
        return improvementAreas;
    }

    public void setImprovementAreas(List<String> improvementAreas) {
        this.improvementAreas = improvementAreas;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
