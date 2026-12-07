package com.studentperformance.config;

import com.studentperformance.entity.Student;
import com.studentperformance.entity.User;
import com.studentperformance.repository.StudentRepository;
import com.studentperformance.repository.UserRepository;
import com.studentperformance.service.PerformanceService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Seeds a default teacher/admin account and 25 fictional demonstration students
 * on first startup if the corresponding database tables are empty.
 * Clearly labeled as demonstration data — NOT real institutional records.
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;
    private final PerformanceService performanceService;

    @Value("${app.seed.enabled:true}")
    private boolean seedEnabled;

    public DataInitializer(
            UserRepository userRepository,
            StudentRepository studentRepository,
            PasswordEncoder passwordEncoder,
            PerformanceService performanceService) {
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.passwordEncoder = passwordEncoder;
        this.performanceService = performanceService;
    }

    @Override
    public void run(String... args) {
        if (!seedEnabled) {
            return;
        }
        seedDefaultUsers();
        seedDemoStudents();
    }

    private void seedDefaultUsers() {
        if (userRepository.count() == 0) {
            User admin = new User("admin", passwordEncoder.encode("admin123"), "ROLE_ADMIN");
            User teacher = new User("teacher", passwordEncoder.encode("teacher123"), "ROLE_TEACHER");
            userRepository.saveAll(List.of(admin, teacher));
            logger.info("Seeded default demonstration accounts: 'admin' and 'teacher'.");
        }
    }

    private void seedDemoStudents() {
        if (studentRepository.count() > 0) {
            return;
        }

        // 25 realistic fictional demonstration student records across diverse risk & attendance profiles
        List<Student> demoStudents = List.of(
                buildStudent("Aarav Sharma", "aarav.sharma@demo.edu", "MCA - AI & ML", 4, 92.0, 88.0, 91.0, 86.0),
                buildStudent("Priya Nair", "priya.nair@demo.edu", "MCA - AI & ML", 4, 95.0, 93.0, 89.0, 90.0),
                buildStudent("Rohan Verma", "rohan.verma@demo.edu", "MCA - AI & ML", 4, 78.0, 74.0, 68.0, 72.0),
                buildStudent("Ananya Iyer", "ananya.iyer@demo.edu", "MCA - AI & ML", 3, 52.0, 64.0, 58.0, 61.0),
                buildStudent("Kabir Mehta", "kabir.mehta@demo.edu", "MCA - AI & ML", 3, 44.0, 42.0, 38.0, 46.0),
                buildStudent("Sneha Kulkarni", "sneha.kulkarni@demo.edu", "MCA - Data Science", 4, 88.0, 85.0, 82.0, 84.0),
                buildStudent("Vikram Deshmukh", "vikram.deshmukh@demo.edu", "MCA - Data Science", 4, 58.0, 79.0, 81.0, 78.0), // High score, attendance warning!
                buildStudent("Meera Joshi", "meera.joshi@demo.edu", "MCA - Data Science", 3, 72.0, 68.0, 62.0, 65.0),
                buildStudent("Arjun Reddy", "arjun.reddy@demo.edu", "MCA - Data Science", 2, 48.0, 50.0, 41.0, 45.0),
                buildStudent("Divya Menon", "divya.menon@demo.edu", "MCA - Data Science", 2, 91.0, 89.0, 87.0, 85.0),
                buildStudent("Siddharth Gupta", "siddharth.gupta@demo.edu", "MCA - Cloud Computing", 4, 81.0, 76.0, 74.0, 79.0),
                buildStudent("Neha Kapoor", "neha.kapoor@demo.edu", "MCA - Cloud Computing", 3, 66.0, 70.0, 61.0, 64.0),
                buildStudent("Aditya Rao", "aditya.rao@demo.edu", "MCA - Cloud Computing", 3, 54.0, 55.0, 48.0, 52.0),
                buildStudent("Kavya Krishnan", "kavya.krishnan@demo.edu", "MCA - Cloud Computing", 2, 94.0, 91.0, 93.0, 89.0),
                buildStudent("Rahul Chatterjee", "rahul.chatterjee@demo.edu", "MCA - Cloud Computing", 2, 39.0, 46.0, 35.0, 42.0),
                buildStudent("Ishita Banerjee", "ishita.banerjee@demo.edu", "MSc Computer Science", 4, 85.0, 82.0, 79.0, 81.0),
                buildStudent("Nikhil Joshi", "nikhil.joshi@demo.edu", "MSc Computer Science", 3, 69.0, 65.0, 54.0, 62.0),
                buildStudent("Pooja Saxena", "pooja.saxena@demo.edu", "MSc Computer Science", 3, 56.0, 60.0, 46.0, 49.0),
                buildStudent("Manish Tiwari", "manish.tiwari@demo.edu", "MSc Computer Science", 2, 74.0, 72.0, 69.0, 70.0),
                buildStudent("Ritu Agarwal", "ritu.agarwal@demo.edu", "MSc Computer Science", 1, 89.0, 86.0, 84.0, 88.0),
                buildStudent("Devansh Patel", "devansh.patel@demo.edu", "BCA Honors", 6, 46.0, 48.0, 44.0, 47.0),
                buildStudent("Tanvi Malhotra", "tanvi.malhotra@demo.edu", "BCA Honors", 6, 83.0, 80.0, 77.0, 75.0),
                buildStudent("Karan Bhatia", "karan.bhatia@demo.edu", "BCA Honors", 5, 62.0, 58.0, 52.0, 59.0),
                buildStudent("Shruti Mishra", "shruti.mishra@demo.edu", "BCA Honors", 5, 57.0, 74.0, 76.0, 80.0), // Good score, attendance warning
                buildStudent("Varun Sinha", "varun.sinha@demo.edu", "BCA Honors", 4, 41.0, 39.0, 34.0, 40.0)
        );

        studentRepository.saveAll(demoStudents);
        logger.info("Seeded {} fictional demonstration student records.", demoStudents.size());
    }

    private Student buildStudent(
            String name,
            String email,
            String course,
            int semester,
            double attendance,
            double assignmentAvg,
            double internalAvg,
            double previousScore) {
        Student s = new Student();
        s.setStudentName(name);
        s.setStudentEmail(email);
        s.setCourse(course);
        s.setSemester(semester);
        s.setAttendance(attendance);
        s.setAssignmentAverage(assignmentAvg);
        s.setInternalTestAverage(internalAvg);
        s.setPreviousScore(previousScore);
        performanceService.applyCalculations(s);
        return s;
    }
}
