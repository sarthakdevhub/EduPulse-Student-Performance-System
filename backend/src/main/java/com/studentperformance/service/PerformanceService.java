package com.studentperformance.service;

import com.studentperformance.config.PerformanceProperties;
import com.studentperformance.entity.Student;
import com.studentperformance.enums.RiskLevel;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

/**
 * Centralized, transparent, rule-based weighted scoring and risk classification service.
 * Note: This service uses deterministic weighted scoring rather than a trained ML model.
 */
@Service
public class PerformanceService {

    private final PerformanceProperties properties;

    public PerformanceService(PerformanceProperties properties) {
        this.properties = properties;
    }

    /**
     * Formula:
     * Performance Score = (Attendance * 0.20)
     *                   + (Assignment Average * 0.20)
     *                   + (Internal Test Average * 0.30)
     *                   + (Previous Academic Score * 0.30)
     */
    public double calculatePerformanceScore(
            double attendance,
            double assignmentAverage,
            double internalTestAverage,
            double previousScore) {

        validateRange("Attendance", attendance);
        validateRange("Assignment average", assignmentAverage);
        validateRange("Internal test average", internalTestAverage);
        validateRange("Previous academic score", previousScore);

        PerformanceProperties.Weights w = properties.getWeights();
        double rawScore = (attendance * w.getAttendance())
                + (assignmentAverage * w.getAssignment())
                + (internalTestAverage * w.getInternalTest())
                + (previousScore * w.getPreviousScore());

        return BigDecimal.valueOf(rawScore)
                .setScale(2, RoundingMode.HALF_UP)
                .doubleValue();
    }

    /**
     * Risk classification:
     * - Score >= 75: LOW_RISK
     * - Score >= 50 and < 75: MEDIUM_RISK
     * - Score < 50: HIGH_RISK
     */
    public RiskLevel classifyRisk(double performanceScore) {
        PerformanceProperties.Thresholds t = properties.getThresholds();
        if (performanceScore >= t.getLowRiskMin()) {
            return RiskLevel.LOW_RISK;
        } else if (performanceScore >= t.getMediumRiskMin()) {
            return RiskLevel.MEDIUM_RISK;
        } else {
            return RiskLevel.HIGH_RISK;
        }
    }

    /**
     * Attendance warning is triggered if attendance is strictly below 60%,
     * regardless of overall calculated performance score.
     */
    public boolean hasAttendanceWarning(double attendance) {
        return attendance < properties.getThresholds().getAttendanceWarningBelow();
    }

    /**
     * Recalculates and updates performanceScore and riskLevel on the Student entity.
     */
    public void applyCalculations(Student student) {
        double score = calculatePerformanceScore(
                student.getAttendance(),
                student.getAssignmentAverage(),
                student.getInternalTestAverage(),
                student.getPreviousScore()
        );
        student.setPerformanceScore(score);
        student.setRiskLevel(classifyRisk(score));
    }

    /**
     * Identifies key academic improvement areas from the student's metrics.
     */
    public List<String> identifyImprovementAreas(Student student) {
        List<String> areas = new ArrayList<>();

        if (hasAttendanceWarning(student.getAttendance())) {
            areas.add("Critical Attendance Deficit (below "
                    + (int) properties.getThresholds().getAttendanceWarningBelow()
                    + "%): Regular class participation requires immediate attention.");
        } else if (student.getAttendance() < 75.0) {
            areas.add("Moderate Attendance: Increasing attendance above 75% will strengthen classroom comprehension.");
        }

        if (student.getInternalTestAverage() < 55.0) {
            areas.add("Internal Test Performance: Focused exam preparation and concept revision are needed (30% score weight).");
        } else if (student.getInternalTestAverage() < 70.0) {
            areas.add("Internal Assessments: Practice timed mock tests to improve internal exam consistency.");
        }

        if (student.getAssignmentAverage() < 60.0) {
            areas.add("Assignment Quality & Timeliness: Strengthen coursework submission habits and rubric alignment.");
        } else if (student.getAssignmentAverage() < 75.0) {
            areas.add("Assignment Depth: Reviewing feedback on recent assignments can raise coursework averages.");
        }

        if (student.getPreviousScore() < 55.0) {
            areas.add("Foundational Knowledge Gaps: Revisiting prerequisite topics from earlier semesters will support current subjects.");
        } else if (student.getPreviousScore() < 70.0) {
            areas.add("Academic Continuity: Connecting prior semester concepts to advanced coursework will improve retention.");
        }

        if (areas.isEmpty()) {
            areas.add("Strong Overall Standing: Maintain current study discipline and consider peer mentoring or advanced projects.");
        }

        return areas;
    }

    public PerformanceProperties getProperties() {
        return properties;
    }

    private void validateRange(String fieldName, double value) {
        if (Double.isNaN(value) || value < 0.0 || value > 100.0) {
            throw new IllegalArgumentException(fieldName + " must be between 0 and 100.");
        }
    }
}
