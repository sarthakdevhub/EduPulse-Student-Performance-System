package com.studentperformance.controller;

import com.studentperformance.config.PerformanceProperties;
import com.studentperformance.dto.*;
import com.studentperformance.service.DashboardService;
import com.studentperformance.service.GeminiService;
import com.studentperformance.service.PerformanceService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;
    private final PerformanceService performanceService;
    private final GeminiService geminiService;

    public DashboardController(
            DashboardService dashboardService,
            PerformanceService performanceService,
            GeminiService geminiService) {
        this.dashboardService = dashboardService;
        this.performanceService = performanceService;
        this.geminiService = geminiService;
    }

    @GetMapping("/summary")
    public ResponseEntity<DashboardSummaryResponse> getSummary() {
        return ResponseEntity.ok(dashboardService.getSummary());
    }

    @GetMapping("/risk-distribution")
    public ResponseEntity<List<RiskDistributionItem>> getRiskDistribution() {
        return ResponseEntity.ok(dashboardService.getRiskDistribution());
    }

    @GetMapping("/performance-distribution")
    public ResponseEntity<List<PerformanceBucketItem>> getPerformanceDistribution() {
        return ResponseEntity.ok(dashboardService.getPerformanceDistribution());
    }

    @GetMapping("/analytics")
    public ResponseEntity<AnalyticsResponse> getAnalytics() {
        return ResponseEntity.ok(dashboardService.getFullAnalytics());
    }

    @GetMapping("/config")
    public ResponseEntity<ScoringConfigResponse> getScoringConfig() {
        PerformanceProperties props = performanceService.getProperties();
        return ResponseEntity.ok(new ScoringConfigResponse(
                props.getWeights().getAttendance(),
                props.getWeights().getAssignment(),
                props.getWeights().getInternalTest(),
                props.getWeights().getPreviousScore(),
                props.getThresholds().getLowRiskMin(),
                props.getThresholds().getMediumRiskMin(),
                props.getThresholds().getAttendanceWarningBelow(),
                geminiService.getModel(),
                geminiService.isConfigured()
        ));
    }
}
