package com.studentperformance.controller;

import com.studentperformance.dto.RecommendationResponse;
import com.studentperformance.service.RecommendationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/recommendations")
public class RecommendationController {

    private final RecommendationService recommendationService;

    public RecommendationController(RecommendationService recommendationService) {
        this.recommendationService = recommendationService;
    }

    @PostMapping("/{studentId}")
    public ResponseEntity<RecommendationResponse> generateRecommendations(@PathVariable Long studentId) {
        return ResponseEntity.ok(recommendationService.generateForStudent(studentId));
    }
}
