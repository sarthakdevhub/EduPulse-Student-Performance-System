package com.studentperformance.dto;

public class DashboardSummaryResponse {

    private long totalStudents;
    private double averagePerformanceScore;
    private long lowRiskCount;
    private long mediumRiskCount;
    private long highRiskCount;
    private long attendanceWarningCount;

    public DashboardSummaryResponse(
            long totalStudents,
            double averagePerformanceScore,
            long lowRiskCount,
            long mediumRiskCount,
            long highRiskCount,
            long attendanceWarningCount) {
        this.totalStudents = totalStudents;
        this.averagePerformanceScore = averagePerformanceScore;
        this.lowRiskCount = lowRiskCount;
        this.mediumRiskCount = mediumRiskCount;
        this.highRiskCount = highRiskCount;
        this.attendanceWarningCount = attendanceWarningCount;
    }

    public long getTotalStudents() {
        return totalStudents;
    }

    public double getAveragePerformanceScore() {
        return averagePerformanceScore;
    }

    public long getLowRiskCount() {
        return lowRiskCount;
    }

    public long getMediumRiskCount() {
        return mediumRiskCount;
    }

    public long getHighRiskCount() {
        return highRiskCount;
    }

    public long getAttendanceWarningCount() {
        return attendanceWarningCount;
    }
}
