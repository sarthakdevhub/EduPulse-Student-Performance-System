package com.studentperformance.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.performance")
public class PerformanceProperties {

    private Weights weights = new Weights();
    private Thresholds thresholds = new Thresholds();

    public Weights getWeights() {
        return weights;
    }

    public void setWeights(Weights weights) {
        this.weights = weights;
    }

    public Thresholds getThresholds() {
        return thresholds;
    }

    public void setThresholds(Thresholds thresholds) {
        this.thresholds = thresholds;
    }

    public static class Weights {
        private double attendance = 0.20;
        private double assignment = 0.20;
        private double internalTest = 0.30;
        private double previousScore = 0.30;

        public double getAttendance() {
            return attendance;
        }

        public void setAttendance(double attendance) {
            this.attendance = attendance;
        }

        public double getAssignment() {
            return assignment;
        }

        public void setAssignment(double assignment) {
            this.assignment = assignment;
        }

        public double getInternalTest() {
            return internalTest;
        }

        public void setInternalTest(double internalTest) {
            this.internalTest = internalTest;
        }

        public double getPreviousScore() {
            return previousScore;
        }

        public void setPreviousScore(double previousScore) {
            this.previousScore = previousScore;
        }
    }

    public static class Thresholds {
        private double lowRiskMin = 75.0;
        private double mediumRiskMin = 50.0;
        private double attendanceWarningBelow = 60.0;

        public double getLowRiskMin() {
            return lowRiskMin;
        }

        public void setLowRiskMin(double lowRiskMin) {
            this.lowRiskMin = lowRiskMin;
        }

        public double getMediumRiskMin() {
            return mediumRiskMin;
        }

        public void setMediumRiskMin(double mediumRiskMin) {
            this.mediumRiskMin = mediumRiskMin;
        }

        public double getAttendanceWarningBelow() {
            return attendanceWarningBelow;
        }

        public void setAttendanceWarningBelow(double attendanceWarningBelow) {
            this.attendanceWarningBelow = attendanceWarningBelow;
        }
    }
}
