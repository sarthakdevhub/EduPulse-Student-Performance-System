package com.studentperformance;

import com.studentperformance.config.PerformanceProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication
@EnableConfigurationProperties(PerformanceProperties.class)
public class StudentPerformanceApplication {

    public static void main(String[] args) {
        SpringApplication.run(StudentPerformanceApplication.class, args);
    }
}
