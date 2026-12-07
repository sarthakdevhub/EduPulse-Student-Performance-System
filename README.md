# Student Performance Prediction and Academic Risk Analysis System

A full-stack educational analytics web application built for an MCA (AI & ML specialization) final-year project. It enables teachers and administrators to manage student academic records, calculate transparent weighted performance scores, classify academic risk levels, visualize cohort analytics, export CSV reports, and generate AI-assisted personalized study recommendations using Google Gemini with a built-in Java fallback engine.

> **Important Scope Disclaimer:** This system does **not** train a custom machine learning model. Performance scores and risk categories are computed using a transparent, deterministic rule-based weighted scoring algorithm implemented in Java. Personalized study plans optionally use a pre-trained free-tier Google Gemini model via the backend, and automatically fall back to Java rules if the external API is unavailable.

---

## Features

- **Secure Authentication:** Spring Security + stateless JWT Bearer authentication with BCrypt password hashing.
- **Student CRUD Management:** Add, view, edit, delete, search, filter (by risk level and course), sort, and paginate student records.
- **Automated Weighted Scoring & Risk Classification:** Backend automatically recalculates performance score, risk category, attendance warning, and improvement areas whenever records are created or updated.
- **Interactive Analytics Dashboard:** Real-time KPI summary cards, risk distribution pie chart, score distribution bar chart, course-wise comparisons, attendance brackets, recent students, and prioritized high-risk students.
- **AI-Assisted Study Recommendations:** Privacy-first Google Gemini integration (no student names or emails are ever transmitted) with automatic Java rule-based fallback when Gemini is unconfigured or unavailable.
- **Reports & CSV Export:** Filterable academic report table with one-click RFC-4180 CSV download directly from the backend.
- **Demonstration Seed Data:** Automatically seeds 25 fictional demonstration students and demo accounts on first startup if tables are empty.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite 6, JavaScript, Bootstrap 5, React Router DOM 6, Axios, Recharts, Lucide React, Custom SaaS CSS |
| **Backend** | Java 21, Spring Boot 3.4, Spring Web, Spring Data JPA, Spring Security, Bean Validation, JJWT 0.12.6, Maven Wrapper |
| **Database** | MySQL 8, Hibernate / JPA, MySQL Connector/J (H2 in-memory for automated tests) |
| **External AI** | Google Gemini REST API (configurable free-tier model, e.g., `gemini-2.0-flash`) |

---

## System Architecture

```text
React + Vite Frontend (Port 5173)
        |
        | Axios REST API Requests (JWT Bearer Token)
        v
Spring Boot Backend (Port 8080)
  ├── Controller Layer (Auth, Student, Dashboard, Recommendation, Report, Health)
  ├── Service Layer
  │     ├── PerformanceService (Weighted Scoring & Risk Classification)
  │     ├── StudentService & DashboardService & ReportService
  │     ├── RecommendationService (Orchestrates AI + Fallback)
  │     └── GeminiService (Privacy-safe Google Gemini REST Client)
  ├── Repository Layer (Spring Data JPA)
  └── Entity / DTO Layer
        |
        v
MySQL 8 Database (student_performance_db)
```

---

## Folder Structure

```text
project1/
├── backend/
│   ├── .env.example
│   ├── pom.xml
│   ├── mvnw / mvnw.cmd
│   ├── database/
│   │   └── schema.sql
│   └── src/
│       ├── main/java/com/studentperformance/
│       │   ├── config/          # SecurityConfig, CorsConfig, JwtService, PerformanceProperties, DataInitializer
│       │   ├── controller/      # Auth, Student, Dashboard, Recommendation, Report, Health
│       │   ├── dto/             # Request & Response DTOs
│       │   ├── entity/          # Student, User
│       │   ├── enums/           # RiskLevel
│       │   ├── exception/       # GlobalExceptionHandler, custom exceptions
│       │   ├── repository/      # StudentRepository, UserRepository
│       │   └── service/         # Performance, Auth, Student, Dashboard, Gemini, Recommendation, Report
│       └── test/                # Unit & full-stack MockMvc integration tests
├── frontend/
│   ├── .env.example
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── components/          # Sidebar, Navbar, StatCard, RiskBadge, LoadingSpinner, ConfirmDialog, ProtectedRoute
│       ├── context/             # AuthContext
│       ├── layouts/             # DashboardLayout
│       ├── pages/               # Login, Dashboard, Students, AddStudent, EditStudent, StudentDetails, Analytics, Recommendations, Reports, Settings
│       ├── services/            # api, authService, studentService, dashboardService, recommendationService, reportService
│       └── utils/               # formatters
└── README.md
```

---

## Performance Formula & Risk Classification Rules

All inputs are validated on a scale of **0 to 100**:

\[
\text{Performance Score} = (\text{Attendance} \times 0.20) + (\text{Assignment Average} \times 0.20) + (\text{Internal Test Average} \times 0.30) + (\text{Previous Academic Score} \times 0.30)
\]

### Risk Categories

| Score Range | Risk Level | UI Badge |
| --- | --- | --- |
| `>= 75.0` | `LOW_RISK` (Low Risk) | Green |
| `50.0 – 74.99` | `MEDIUM_RISK` (Medium Risk) | Orange |
| `< 50.0` | `HIGH_RISK` (High Risk) | Red |

### Attendance Warning Rule

- If **Attendance < 60%**, an **Attendance Warning** is flagged regardless of the overall weighted performance score.
- Weights and thresholds are centralized in `backend/src/main/resources/application.properties` (`PerformanceProperties`) for easy adjustment.

---

## AI Recommendation Workflow & Fallback Logic

1. When a teacher requests recommendations (`POST /api/recommendations/{studentId}`), `RecommendationService` loads the student record.
2. **Privacy Protection:** Only anonymized academic metrics (`course`, `semester`, `attendance`, `assignmentAverage`, `internalTestAverage`, `previousScore`, `performanceScore`, `riskLevel`, `attendanceWarning`) are sent to `GeminiService`. Student names and emails are **never** sent to Gemini.
3. `GeminiService` calls the configured Gemini model (`GEMINI_MODEL`, default `gemini-2.0-flash`) with a strict JSON response schema and timeout.
4. **Automatic Fallback:** If `GEMINI_API_KEY` is not set, or if Gemini times out, fails, or returns malformed output, `RecommendationService` automatically generates a structured summary, improvement areas, study recommendations, and weekly action plan using Java rules, setting `aiAvailable: false` and displaying a clear notice in the UI.

---

## Prerequisites

- **Java 21** (JDK 21+)
- **MySQL 8** (running locally on port `3306`)
- **Node.js 20+** and **npm 10+**
- *(Maven is NOT required globally — the project includes `mvnw.cmd` / `mvnw`)*

---

## Setup & Running Instructions

### 1. Database Setup (MySQL 8)

Ensure your MySQL 8 service (`MYSQL80`) is running. You may either:
- Run `backend/database/schema.sql` in MySQL Workbench / CLI, **or**
- Let Spring Boot create the `student_performance_db` database and tables automatically on startup (`createDatabaseIfNotExist=true` + `spring.jpa.hibernate.ddl-auto=update`).

### 2. Backend Setup (Spring Boot)

1. Review `backend/.env.example` and set your environment variables in PowerShell (replace with your MySQL password and optional Gemini API key):

```powershell
cd backend
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_mysql_password"
# Optional: enable live Google Gemini recommendations
$env:GEMINI_API_KEY="your_gemini_api_key"
$env:GEMINI_MODEL="gemini-2.0-flash"
```

2. Run automated tests:

```powershell
.\mvnw.cmd test
```

3. Start the Spring Boot server (runs on `http://localhost:8080`):

```powershell
.\mvnw.cmd spring-boot:run
```

On first startup with empty tables, `DataInitializer` seeds:
- Default accounts: `admin` / `admin123` (`ROLE_ADMIN`) and `teacher` / `teacher123` (`ROLE_TEACHER`)
- **25 fictional demonstration students** across multiple courses and risk categories.

### 3. Frontend Setup (React + Vite)

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open **`http://localhost:5173`** in your browser.

---

## Environment Variables Reference

### Backend (`backend/.env.example`)

| Variable | Default | Description |
| --- | --- | --- |
| `SERVER_PORT` | `8080` | Backend HTTP port |
| `DB_URL` | `jdbc:mysql://localhost:3306/student_performance_db?...` | MySQL JDBC URL |
| `DB_USERNAME` | `root` | MySQL username |
| `DB_PASSWORD` | *(empty)* | MySQL password |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173,http://localhost:3000` | Allowed frontend origins |
| `JWT_SECRET` | *(dev default)* | HMAC-SHA256 secret (min 32 chars) |
| `JWT_EXPIRATION_MS` | `86400000` | JWT lifetime in ms (24 hours) |
| `GEMINI_API_KEY` | *(empty)* | Optional Google Gemini API key |
| `GEMINI_MODEL` | `gemini-2.0-flash` | Configurable Gemini model name |
| `GEMINI_TIMEOUT_SECONDS` | `15` | HTTP timeout for Gemini calls |
| `SEED_DATA_ENABLED` | `true` | Seed demo accounts & 25 demo students if DB is empty |

### Frontend (`frontend/.env.example`)

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:8080/api` | Spring Boot REST API base URL |

---

## REST API Endpoints

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Health check |
| `POST` | `/api/auth/login` | Public | Authenticate user and receive JWT token |
| `POST` | `/api/auth/register` | Public | Register a new teacher/admin account |
| `GET` | `/api/auth/me` | Bearer | Get authenticated user info |
| `GET` | `/api/students` | Bearer | Paginated list with `search`, `riskLevel`, `course`, `sortBy`, `sortDir` |
| `GET` | `/api/students/all` | Bearer | All students sorted by name |
| `GET` | `/api/students/courses` | Bearer | Distinct course names |
| `GET` | `/api/students/{id}` | Bearer | Single student details & improvement areas |
| `POST` | `/api/students` | Bearer | Create student & calculate score/risk |
| `PUT` | `/api/students/{id}` | Bearer | Update student & recalculate score/risk |
| `DELETE` | `/api/students/{id}` | Bearer | Delete student |
| `GET` | `/api/dashboard/summary` | Bearer | Total students, average score, risk counts, attendance warnings |
| `GET` | `/api/dashboard/risk-distribution` | Bearer | Counts & percentages grouped by risk category |
| `GET` | `/api/dashboard/performance-distribution` | Bearer | Score distribution buckets |
| `GET` | `/api/dashboard/analytics` | Bearer | Combined dashboard & analytics payload |
| `GET` | `/api/dashboard/config` | Bearer | Active weights, thresholds, and Gemini status |
| `POST` | `/api/recommendations/{studentId}` | Bearer | Generate Gemini AI or Java fallback study recommendations |
| `GET` | `/api/reports/students` | Bearer | Filtered report list (`?format=csv` downloads CSV) |
| `GET` | `/api/reports/students/csv` | Bearer | Direct CSV report download |

---

## Sample Login Instructions

1. Start MySQL, Spring Boot backend, and React frontend.
2. Navigate to `http://localhost:5173/login`.
3. Sign in with either demonstration account:
   - **Admin:** `admin` / `admin123`
   - **Teacher:** `teacher` / `teacher123`

---

## Known Limitations

- The weighted performance score is a transparent rule-based academic indicator, not a scientifically validated predictive machine learning model.
- Seeded student records are fictional demonstration data and do not represent real institutional research data.
- Role-based authorization is intentionally lightweight (`ROLE_ADMIN` / `ROLE_TEACHER`) for an academic prototype rather than full enterprise RBAC.
- Live AI recommendations depend on a valid free-tier `GEMINI_API_KEY` and quota availability; otherwise, the deterministic Java fallback recommendation engine handles requests seamlessly.
