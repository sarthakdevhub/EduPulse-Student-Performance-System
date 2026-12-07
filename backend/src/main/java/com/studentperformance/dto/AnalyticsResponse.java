package com.studentperformance.dto;

import java.util.List;

public class AnalyticsResponse {

    private DashboardSummaryResponse summary;
    private List<RiskDistributionItem> riskDistribution;
    private List<PerformanceBucketItem> performanceDistribution;
    private List<CoursePerformanceItem> courseAverages;
    private List<PerformanceBucketItem> attendanceDistribution;
    private ComponentAverages componentAverages;
    private List<StudentResponse> recentStudents;
    private List<StudentResponse> highRiskStudents;

    public static class CoursePerformanceItem {
        private String course;
        private long studentCount;
        private double averageScore;
        private double averageAttendance;

        public CoursePerformanceItem(String course, long studentCount, double averageScore, double averageAttendance) {
            this.course = course;
            this.studentCount = studentCount;
            this.averageScore = averageScore;
            this.averageAttendance = averageAttendance;
        }

        public String getCourse() {
            return course;
        }

        public long getStudentCount() {
            return studentCount;
        }

        public double getAverageScore() {
            return averageScore;
        }

        public double getAverageAttendance() {
            return averageAttendance;
        }
    }

    public static class ComponentAverages {
        private double attendance;
        private double assignmentAverage;
        private double internalTestAverage;
        private double previousScore;

        public ComponentAverages(double attendance, double assignmentAverage, double internalTestAverage, double previousScore) {
            this.attendance = attendance;
            this.assignmentAverage = assignmentAverage;
            this.internalTestAverage = internalTestAverage;
            this.previousScore = previousScore;
        }

        public double getAttendance() {
            return attendance;
        }

        public double getAssignmentAverage() {
            return assignmentAverage;
        }

        public double getInternalTestAverage() {
            return internalTestAverage;
        }

        public double getPreviousScore() {
            return previousScore;
        }
    }

    public DashboardSummaryResponse getSummary() {
        return summary;
    }

    public void setSummary(DashboardSummaryResponse summary) {
        this.summary = summary;
    }

    public List<RiskDistributionItem> getRiskDistribution() {
        return riskDistribution;
    }

    public void setRiskDistribution(List<RiskDistributionItem> riskDistribution) {
        this.riskDistribution = riskDistribution;
    }

    public List<PerformanceBucketItem> getPerformanceDistribution() {
        return performanceDistribution;
    }

    public void setPerformanceDistribution(List<PerformanceBucketItem> performanceDistribution) {
        this.performanceDistribution = performanceDistribution;
    }

    public List<CoursePerformanceItem> getCourseAverages() {
        return courseAverages;
    }

    public void setCourseAverages(List<CoursePerformanceItem> courseAverages) {
        this.courseAverages = courseAverages;
    }

    public List<PerformanceBucketItem> getAttendanceDistribution() {
        return attendanceDistribution;
    }

    public void setAttendanceDistribution(List<PerformanceBucketItem> attendanceDistribution) {
        this.attendanceDistribution = attendanceDistribution;
    }

    public ComponentAverages getComponentAverages() {
        return componentAverages;
    }

    public void setComponentAverages(ComponentAverages componentAverages) {
        this.componentAverages = componentAverages;
    }

    public List<StudentResponse> getRecentStudents() {
        return recentStudents;
    }

    public void setRecentStudents(List<StudentResponse> recentStudents) {
        this.recentStudents = recentStudents;
    }

    public List<StudentResponse> getHighRiskStudents() {
        return highRiskStudents;
    }

    public void setHighRiskStudents(List<StudentResponse> highRiskStudents) {
        this.highRiskStudents = highRiskStudents;
    }
}
