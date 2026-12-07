package com.studentperformance.dto;

public class ScoringConfigResponse {

    private double attendanceWeight;
    private double assignmentWeight;
    private double internalTestWeight;
    private double previousScoreWeight;
    private double lowRiskMin;
    private double mediumRiskMin;
    private double attendanceWarningBelow;
    private String geminiModel;
    private boolean geminiConfigured;

    public ScoringConfigResponse(
            double attendanceWeight,
            double assignmentWeight,
            double internalTestWeight,
            double previousScoreWeight,
            double lowRiskMin,
            double mediumRiskMin,
            double attendanceWarningBelow,
            String geminiModel,
            boolean geminiConfigured) {
        this.attendanceWeight = attendanceWeight;
        this.assignmentWeight = assignmentWeight;
        this.internalTestWeight = internalTestWeight;
        this.previousScoreWeight = previousScoreWeight;
        this.lowRiskMin = lowRiskMin;
        this.mediumRiskMin = mediumRiskMin;
        this.attendanceWarningBelow = attendanceWarningBelow;
        this.geminiModel = geminiModel;
        this.geminiConfigured = geminiConfigured;
    }

    public double getAttendanceWeight() {
        return attendanceWeight;
    }

    public double getAssignmentWeight() {
        return assignmentWeight;
    }

    public double getInternalTestWeight() {
        return internalTestWeight;
    }

    public double getPreviousScoreWeight() {
        return previousScoreWeight;
    }

    public double getLowRiskMin() {
        return lowRiskMin;
    }

    public double getMediumRiskMin() {
        return mediumRiskMin;
    }

    public double getAttendanceWarningBelow() {
        return attendanceWarningBelow;
    }

    public String getGeminiModel() {
        return geminiModel;
    }

    public boolean isGeminiConfigured() {
        return geminiConfigured;
    }
}
