package com.studentperformance.service;

import com.studentperformance.dto.StudentResponse;
import com.studentperformance.entity.Student;
import com.studentperformance.enums.RiskLevel;
import com.studentperformance.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ReportService {

    private final StudentRepository studentRepository;
    private final StudentService studentService;
    private final PerformanceService performanceService;

    public ReportService(
            StudentRepository studentRepository,
            StudentService studentService,
            PerformanceService performanceService) {
        this.studentRepository = studentRepository;
        this.studentService = studentService;
        this.performanceService = performanceService;
    }

    @Transactional(readOnly = true)
    public List<StudentResponse> getReportStudents(String search, RiskLevel riskLevel) {
        List<Student> students = studentRepository.findForReport(
                search != null ? search.trim() : null,
                riskLevel
        );
        return students.stream().map(studentService::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public String generateCsv(String search, RiskLevel riskLevel) {
        List<Student> students = studentRepository.findForReport(
                search != null ? search.trim() : null,
                riskLevel
        );

        StringBuilder sb = new StringBuilder();
        sb.append("ID,Student Name,Email,Course,Semester,Attendance (%),Assignment Avg,Internal Test Avg,Previous Score,Performance Score,Risk Level,Attendance Warning,Updated At\n");

        for (Student s : students) {
            boolean warning = performanceService.hasAttendanceWarning(s.getAttendance());
            sb.append(s.getId()).append(',')
              .append(escapeCsv(s.getStudentName())).append(',')
              .append(escapeCsv(s.getStudentEmail())).append(',')
              .append(escapeCsv(s.getCourse())).append(',')
              .append(s.getSemester()).append(',')
              .append(s.getAttendance()).append(',')
              .append(s.getAssignmentAverage()).append(',')
              .append(s.getInternalTestAverage()).append(',')
              .append(s.getPreviousScore()).append(',')
              .append(s.getPerformanceScore()).append(',')
              .append(escapeCsv(s.getRiskLevel().getDisplayName())).append(',')
              .append(warning ? "YES" : "NO").append(',')
              .append(s.getUpdatedAt() != null ? s.getUpdatedAt().toString() : "")
              .append('\n');
        }
        return sb.toString();
    }

    private String escapeCsv(String value) {
        if (value == null) {
            return "";
        }
        boolean needsQuotes = value.contains(",") || value.contains("\"") || value.contains("\n") || value.contains("\r");
        String escaped = value.replace("\"", "\"\"");
        return needsQuotes ? "\"" + escaped + "\"" : escaped;
    }
}
