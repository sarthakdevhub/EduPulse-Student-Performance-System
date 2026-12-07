package com.studentperformance.entity;

import com.studentperformance.enums.RiskLevel;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "students",
    uniqueConstraints = {
        @UniqueConstraint(name = "uk_students_email", columnNames = "student_email")
    },
    indexes = {
        @Index(name = "idx_students_risk_level", columnList = "risk_level"),
        @Index(name = "idx_students_course", columnList = "course"),
        @Index(name = "idx_students_performance_score", columnList = "performance_score")
    }
)
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "student_name", nullable = false, length = 100)
    private String studentName;

    @Column(name = "student_email", nullable = false, length = 150, unique = true)
    private String studentEmail;

    @Column(name = "course", nullable = false, length = 100)
    private String course;

    @Column(name = "semester", nullable = false)
    private Integer semester;

    @Column(name = "attendance", nullable = false)
    private Double attendance;

    @Column(name = "assignment_average", nullable = false)
    private Double assignmentAverage;

    @Column(name = "internal_test_average", nullable = false)
    private Double internalTestAverage;

    @Column(name = "previous_score", nullable = false)
    private Double previousScore;

    @Column(name = "performance_score", nullable = false)
    private Double performanceScore;

    @Enumerated(EnumType.STRING)
    @Column(name = "risk_level", nullable = false, length = 20)
    private RiskLevel riskLevel;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    public Student() {
    }

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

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
