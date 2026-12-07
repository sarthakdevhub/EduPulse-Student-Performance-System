package com.studentperformance.dto;

import jakarta.validation.constraints.*;

public class StudentRequest {

    @NotBlank(message = "Student name is required")
    @Size(min = 2, max = 100, message = "Student name must be between 2 and 100 characters")
    private String studentName;

    @NotBlank(message = "Student email is required")
    @Email(message = "Please enter a valid email address")
    @Size(max = 150, message = "Student email cannot exceed 150 characters")
    private String studentEmail;

    @NotBlank(message = "Course is required")
    @Size(max = 100, message = "Course name cannot exceed 100 characters")
    private String course;

    @NotNull(message = "Semester is required")
    @Min(value = 1, message = "Semester must be at least 1")
    @Max(value = 12, message = "Semester cannot exceed 12")
    private Integer semester;

    @NotNull(message = "Attendance percentage is required")
    @DecimalMin(value = "0.0", message = "Attendance cannot be below 0")
    @DecimalMax(value = "100.0", message = "Attendance cannot exceed 100")
    private Double attendance;

    @NotNull(message = "Assignment average is required")
    @DecimalMin(value = "0.0", message = "Assignment average cannot be below 0")
    @DecimalMax(value = "100.0", message = "Assignment average cannot exceed 100")
    private Double assignmentAverage;

    @NotNull(message = "Internal test average is required")
    @DecimalMin(value = "0.0", message = "Internal test average cannot be below 0")
    @DecimalMax(value = "100.0", message = "Internal test average cannot exceed 100")
    private Double internalTestAverage;

    @NotNull(message = "Previous academic score is required")
    @DecimalMin(value = "0.0", message = "Previous academic score cannot be below 0")
    @DecimalMax(value = "100.0", message = "Previous academic score cannot exceed 100")
    private Double previousScore;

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
}
