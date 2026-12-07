package com.studentperformance.repository;

import com.studentperformance.entity.Student;
import com.studentperformance.enums.RiskLevel;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {

    Optional<Student> findByStudentEmailIgnoreCase(String studentEmail);

    boolean existsByStudentEmailIgnoreCase(String studentEmail);

    boolean existsByStudentEmailIgnoreCaseAndIdNot(String studentEmail, Long id);

    long countByRiskLevel(RiskLevel riskLevel);

    long countByAttendanceLessThan(Double threshold);

    List<Student> findTop5ByOrderByCreatedAtDesc();

    List<Student> findByRiskLevelOrderByPerformanceScoreAsc(RiskLevel riskLevel);

    @Query("""
        SELECT s FROM Student s
        WHERE (:search IS NULL OR :search = ''
               OR LOWER(s.studentName) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(s.studentEmail) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(s.course) LIKE LOWER(CONCAT('%', :search, '%')))
          AND (:riskLevel IS NULL OR s.riskLevel = :riskLevel)
          AND (:course IS NULL OR :course = '' OR LOWER(s.course) = LOWER(:course))
    """)
    Page<Student> searchStudents(
            @Param("search") String search,
            @Param("riskLevel") RiskLevel riskLevel,
            @Param("course") String course,
            Pageable pageable
    );

    @Query("""
        SELECT s FROM Student s
        WHERE (:search IS NULL OR :search = ''
               OR LOWER(s.studentName) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(s.studentEmail) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(s.course) LIKE LOWER(CONCAT('%', :search, '%')))
          AND (:riskLevel IS NULL OR s.riskLevel = :riskLevel)
        ORDER BY s.performanceScore ASC
    """)
    List<Student> findForReport(
            @Param("search") String search,
            @Param("riskLevel") RiskLevel riskLevel
    );

    @Query("SELECT AVG(s.performanceScore) FROM Student s")
    Double findAveragePerformanceScore();

    @Query("SELECT DISTINCT s.course FROM Student s ORDER BY s.course ASC")
    List<String> findDistinctCourses();
}
