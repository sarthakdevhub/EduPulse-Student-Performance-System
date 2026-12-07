package com.studentperformance.service;

import com.studentperformance.dto.*;
import com.studentperformance.entity.Student;
import com.studentperformance.enums.RiskLevel;
import com.studentperformance.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private final StudentRepository studentRepository;
    private final PerformanceService performanceService;
    private final StudentService studentService;

    public DashboardService(
            StudentRepository studentRepository,
            PerformanceService performanceService,
            StudentService studentService) {
        this.studentRepository = studentRepository;
        this.performanceService = performanceService;
        this.studentService = studentService;
    }

    @Transactional(readOnly = true)
    public DashboardSummaryResponse getSummary() {
        long total = studentRepository.count();
        Double avgRaw = studentRepository.findAveragePerformanceScore();
        double avgScore = avgRaw != null ? roundTwoDecimals(avgRaw) : 0.0;
        long lowRisk = studentRepository.countByRiskLevel(RiskLevel.LOW_RISK);
        long mediumRisk = studentRepository.countByRiskLevel(RiskLevel.MEDIUM_RISK);
        long highRisk = studentRepository.countByRiskLevel(RiskLevel.HIGH_RISK);
        double attendanceThreshold = performanceService.getProperties().getThresholds().getAttendanceWarningBelow();
        long attendanceWarnings = studentRepository.countByAttendanceLessThan(attendanceThreshold);

        return new DashboardSummaryResponse(
                total, avgScore, lowRisk, mediumRisk, highRisk, attendanceWarnings
        );
    }

    @Transactional(readOnly = true)
    public List<RiskDistributionItem> getRiskDistribution() {
        long total = studentRepository.count();
        List<RiskDistributionItem> items = new ArrayList<>();
        for (RiskLevel level : RiskLevel.values()) {
            long count = studentRepository.countByRiskLevel(level);
            double percentage = total > 0 ? roundTwoDecimals((count * 100.0) / total) : 0.0;
            items.add(new RiskDistributionItem(level.name(), level.getDisplayName(), count, percentage));
        }
        return items;
    }

    @Transactional(readOnly = true)
    public List<PerformanceBucketItem> getPerformanceDistribution() {
        List<Student> students = studentRepository.findAll();
        return buildScoreBuckets(students);
    }

    @Transactional(readOnly = true)
    public AnalyticsResponse getFullAnalytics() {
        List<Student> allStudents = studentRepository.findAll();
        AnalyticsResponse response = new AnalyticsResponse();
        response.setSummary(getSummary());
        response.setRiskDistribution(getRiskDistribution());
        response.setPerformanceDistribution(buildScoreBuckets(allStudents));
        response.setAttendanceDistribution(buildAttendanceBuckets(allStudents));
        response.setCourseAverages(buildCourseAverages(allStudents));
        response.setComponentAverages(buildComponentAverages(allStudents));
        response.setRecentStudents(
                studentRepository.findTop5ByOrderByCreatedAtDesc().stream()
                        .map(studentService::toResponse)
                        .toList()
        );
        response.setHighRiskStudents(
                studentRepository.findByRiskLevelOrderByPerformanceScoreAsc(RiskLevel.HIGH_RISK).stream()
                        .map(studentService::toResponse)
                        .toList()
        );
        return response;
    }

    private List<PerformanceBucketItem> buildScoreBuckets(List<Student> students) {
        long b0_39 = 0, b40_49 = 0, b50_64 = 0, b65_74 = 0, b75_84 = 0, b85_100 = 0;
        for (Student s : students) {
            double score = s.getPerformanceScore();
            if (score < 40) b0_39++;
            else if (score < 50) b40_49++;
            else if (score < 65) b50_64++;
            else if (score < 75) b65_74++;
            else if (score < 85) b75_84++;
            else b85_100++;
        }
        return List.of(
                new PerformanceBucketItem("0-39", b0_39),
                new PerformanceBucketItem("40-49", b40_49),
                new PerformanceBucketItem("50-64", b50_64),
                new PerformanceBucketItem("65-74", b65_74),
                new PerformanceBucketItem("75-84", b75_84),
                new PerformanceBucketItem("85-100", b85_100)
        );
    }

    private List<PerformanceBucketItem> buildAttendanceBuckets(List<Student> students) {
        long below60 = 0, b60_74 = 0, b75_89 = 0, b90_100 = 0;
        for (Student s : students) {
            double att = s.getAttendance();
            if (att < 60) below60++;
            else if (att < 75) b60_74++;
            else if (att < 90) b75_89++;
            else b90_100++;
        }
        return List.of(
                new PerformanceBucketItem("< 60% (Warning)", below60),
                new PerformanceBucketItem("60% - 74%", b60_74),
                new PerformanceBucketItem("75% - 89%", b75_89),
                new PerformanceBucketItem("90% - 100%", b90_100)
        );
    }

    private List<AnalyticsResponse.CoursePerformanceItem> buildCourseAverages(List<Student> students) {
        Map<String, List<Student>> grouped = students.stream()
                .collect(Collectors.groupingBy(Student::getCourse, TreeMap::new, Collectors.toList()));

        List<AnalyticsResponse.CoursePerformanceItem> result = new ArrayList<>();
        for (Map.Entry<String, List<Student>> entry : grouped.entrySet()) {
            List<Student> group = entry.getValue();
            double avgScore = roundTwoDecimals(group.stream()
                    .mapToDouble(Student::getPerformanceScore).average().orElse(0.0));
            double avgAtt = roundTwoDecimals(group.stream()
                    .mapToDouble(Student::getAttendance).average().orElse(0.0));
            result.add(new AnalyticsResponse.CoursePerformanceItem(
                    entry.getKey(), group.size(), avgScore, avgAtt
            ));
        }
        return result;
    }

    private AnalyticsResponse.ComponentAverages buildComponentAverages(List<Student> students) {
        if (students.isEmpty()) {
            return new AnalyticsResponse.ComponentAverages(0, 0, 0, 0);
        }
        double att = roundTwoDecimals(students.stream().mapToDouble(Student::getAttendance).average().orElse(0));
        double assign = roundTwoDecimals(students.stream().mapToDouble(Student::getAssignmentAverage).average().orElse(0));
        double internal = roundTwoDecimals(students.stream().mapToDouble(Student::getInternalTestAverage).average().orElse(0));
        double prev = roundTwoDecimals(students.stream().mapToDouble(Student::getPreviousScore).average().orElse(0));
        return new AnalyticsResponse.ComponentAverages(att, assign, internal, prev);
    }

    private double roundTwoDecimals(double value) {
        return BigDecimal.valueOf(value).setScale(2, RoundingMode.HALF_UP).doubleValue();
    }
}
