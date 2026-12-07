package com.studentperformance.service;

import com.studentperformance.config.PerformanceProperties;
import com.studentperformance.enums.RiskLevel;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class PerformanceServiceTest {

    private PerformanceService performanceService;

    @BeforeEach
    void setUp() {
        PerformanceProperties properties = new PerformanceProperties();
        performanceService = new PerformanceService(properties);
    }

    @Test
    void shouldCalculateWeightedPerformanceScoreAccurately() {
        // (80 * 0.20) + (70 * 0.20) + (90 * 0.30) + (60 * 0.30) = 16 + 14 + 27 + 18 = 75.0
        double score = performanceService.calculatePerformanceScore(80, 70, 90, 60);
        assertEquals(75.0, score);
        assertEquals(RiskLevel.LOW_RISK, performanceService.classifyRisk(score));
    }

    @Test
    void shouldClassifyRiskThresholdsCorrectly() {
        assertEquals(RiskLevel.LOW_RISK, performanceService.classifyRisk(75.0));
        assertEquals(RiskLevel.LOW_RISK, performanceService.classifyRisk(92.5));
        assertEquals(RiskLevel.MEDIUM_RISK, performanceService.classifyRisk(74.99));
        assertEquals(RiskLevel.MEDIUM_RISK, performanceService.classifyRisk(50.0));
        assertEquals(RiskLevel.HIGH_RISK, performanceService.classifyRisk(49.99));
        assertEquals(RiskLevel.HIGH_RISK, performanceService.classifyRisk(0.0));
    }

    @Test
    void shouldTriggerAttendanceWarningBelowSixtyPercent() {
        assertTrue(performanceService.hasAttendanceWarning(59.9));
        assertTrue(performanceService.hasAttendanceWarning(0.0));
        assertFalse(performanceService.hasAttendanceWarning(60.0));
        assertFalse(performanceService.hasAttendanceWarning(85.0));
    }

    @Test
    void shouldRejectOutOfRangeInputs() {
        assertThrows(IllegalArgumentException.class,
                () -> performanceService.calculatePerformanceScore(-1, 50, 50, 50));
        assertThrows(IllegalArgumentException.class,
                () -> performanceService.calculatePerformanceScore(50, 101, 50, 50));
    }
}
