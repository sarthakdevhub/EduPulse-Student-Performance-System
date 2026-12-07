-- Student Performance Prediction and Academic Risk Analysis System
-- MySQL 8 Database Schema

CREATE DATABASE IF NOT EXISTS student_performance_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE student_performance_db;

-- Users table (Teachers and Administrators)
CREATE TABLE IF NOT EXISTS users (
    id BIGINT NOT NULL AUTO_INCREMENT,
    username VARCHAR(100) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(30) NOT NULL DEFAULT 'ROLE_TEACHER',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_users_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Students table
CREATE TABLE IF NOT EXISTS students (
    id BIGINT NOT NULL AUTO_INCREMENT,
    student_name VARCHAR(100) NOT NULL,
    student_email VARCHAR(150) NOT NULL,
    course VARCHAR(100) NOT NULL,
    semester INT NOT NULL,
    attendance DOUBLE NOT NULL,
    assignment_average DOUBLE NOT NULL,
    internal_test_average DOUBLE NOT NULL,
    previous_score DOUBLE NOT NULL,
    performance_score DOUBLE NOT NULL,
    risk_level VARCHAR(20) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_students_email (student_email),
    INDEX idx_students_risk_level (risk_level),
    INDEX idx_students_course (course),
    INDEX idx_students_performance_score (performance_score)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
