package com.studentperformance.controller;

import com.studentperformance.enums.RiskLevel;
import com.studentperformance.service.ReportService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/students")
    public ResponseEntity<?> getStudentReport(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) RiskLevel riskLevel,
            @RequestParam(required = false, defaultValue = "json") String format) {

        if ("csv".equalsIgnoreCase(format)) {
            return exportCsvResponse(search, riskLevel);
        }
        return ResponseEntity.ok(reportService.getReportStudents(search, riskLevel));
    }

    @GetMapping("/students/csv")
    public ResponseEntity<byte[]> exportStudentsCsv(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) RiskLevel riskLevel) {
        return exportCsvResponse(search, riskLevel);
    }

    private ResponseEntity<byte[]> exportCsvResponse(String search, RiskLevel riskLevel) {
        String csv = reportService.generateCsv(search, riskLevel);
        String filename = "student-performance-report-" + LocalDate.now() + ".csv";

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.parseMediaType("text/csv; charset=UTF-8"))
                .body(csv.getBytes(StandardCharsets.UTF_8));
    }
}
