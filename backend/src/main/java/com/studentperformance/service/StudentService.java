package com.studentperformance.service;

import com.studentperformance.dto.PagedResponse;
import com.studentperformance.dto.StudentRequest;
import com.studentperformance.dto.StudentResponse;
import com.studentperformance.entity.Student;
import com.studentperformance.enums.RiskLevel;
import com.studentperformance.exception.DuplicateResourceException;
import com.studentperformance.exception.ResourceNotFoundException;
import com.studentperformance.repository.StudentRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

@Service
public class StudentService {

    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of(
            "id", "studentName", "studentEmail", "course", "semester",
            "attendance", "performanceScore", "riskLevel", "createdAt", "updatedAt"
    );

    private final StudentRepository studentRepository;
    private final PerformanceService performanceService;

    public StudentService(StudentRepository studentRepository, PerformanceService performanceService) {
        this.studentRepository = studentRepository;
        this.performanceService = performanceService;
    }

    @Transactional(readOnly = true)
    public PagedResponse<StudentResponse> getStudents(
            String search,
            RiskLevel riskLevel,
            String course,
            int page,
            int size,
            String sortBy,
            String sortDir) {

        String safeSortBy = ALLOWED_SORT_FIELDS.contains(sortBy) ? sortBy : "createdAt";
        Sort.Direction direction = "asc".equalsIgnoreCase(sortDir) ? Sort.Direction.ASC : Sort.Direction.DESC;
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);

        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by(direction, safeSortBy));
        Page<Student> studentPage = studentRepository.searchStudents(
                search != null ? search.trim() : null,
                riskLevel,
                course != null ? course.trim() : null,
                pageable
        );

        List<StudentResponse> content = studentPage.getContent().stream()
                .map(this::toResponse)
                .toList();

        return new PagedResponse<>(
                content,
                studentPage.getNumber(),
                studentPage.getSize(),
                studentPage.getTotalElements(),
                studentPage.getTotalPages(),
                studentPage.isFirst(),
                studentPage.isLast()
        );
    }

    @Transactional(readOnly = true)
    public List<StudentResponse> getAllStudentsList() {
        return studentRepository.findAll(Sort.by(Sort.Direction.ASC, "studentName"))
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public StudentResponse getStudentById(Long id) {
        Student student = findEntityById(id);
        return toResponse(student);
    }

    @Transactional(readOnly = true)
    public Student findEntityById(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with ID: " + id));
    }

    @Transactional
    public StudentResponse createStudent(StudentRequest request) {
        String email = request.getStudentEmail().trim().toLowerCase();
        if (studentRepository.existsByStudentEmailIgnoreCase(email)) {
            throw new DuplicateResourceException("A student with email '" + email + "' already exists.");
        }

        Student student = new Student();
        applyRequestToEntity(request, student);
        performanceService.applyCalculations(student);

        Student saved = studentRepository.save(student);
        return toResponse(saved);
    }

    @Transactional
    public StudentResponse updateStudent(Long id, StudentRequest request) {
        Student student = findEntityById(id);

        String email = request.getStudentEmail().trim().toLowerCase();
        if (studentRepository.existsByStudentEmailIgnoreCaseAndIdNot(email, id)) {
            throw new DuplicateResourceException("Another student with email '" + email + "' already exists.");
        }

        applyRequestToEntity(request, student);
        performanceService.applyCalculations(student);

        Student updated = studentRepository.save(student);
        return toResponse(updated);
    }

    @Transactional
    public void deleteStudent(Long id) {
        Student student = findEntityById(id);
        studentRepository.delete(student);
    }

    @Transactional(readOnly = true)
    public List<String> getDistinctCourses() {
        return studentRepository.findDistinctCourses();
    }

    public StudentResponse toResponse(Student student) {
        StudentResponse response = new StudentResponse();
        response.setId(student.getId());
        response.setStudentName(student.getStudentName());
        response.setStudentEmail(student.getStudentEmail());
        response.setCourse(student.getCourse());
        response.setSemester(student.getSemester());
        response.setAttendance(student.getAttendance());
        response.setAssignmentAverage(student.getAssignmentAverage());
        response.setInternalTestAverage(student.getInternalTestAverage());
        response.setPreviousScore(student.getPreviousScore());
        response.setPerformanceScore(student.getPerformanceScore());
        response.setRiskLevel(student.getRiskLevel());
        response.setRiskLabel(student.getRiskLevel().getDisplayName());
        response.setAttendanceWarning(performanceService.hasAttendanceWarning(student.getAttendance()));
        response.setImprovementAreas(performanceService.identifyImprovementAreas(student));
        response.setCreatedAt(student.getCreatedAt());
        response.setUpdatedAt(student.getUpdatedAt());
        return response;
    }

    private void applyRequestToEntity(StudentRequest request, Student student) {
        student.setStudentName(request.getStudentName().trim());
        student.setStudentEmail(request.getStudentEmail().trim().toLowerCase());
        student.setCourse(request.getCourse().trim());
        student.setSemester(request.getSemester());
        student.setAttendance(request.getAttendance());
        student.setAssignmentAverage(request.getAssignmentAverage());
        student.setInternalTestAverage(request.getInternalTestAverage());
        student.setPreviousScore(request.getPreviousScore());
    }
}
