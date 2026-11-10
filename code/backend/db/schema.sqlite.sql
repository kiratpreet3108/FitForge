-- =========================================================
-- FitForge / SportSathi Relational Schema (SQLite)
-- Equivalent to PostgreSQL schema for local/testing environments
-- =========================================================

CREATE TABLE IF NOT EXISTS Coaches (
    coach_id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE,
    assigned_sports TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS Students (
    student_id INTEGER PRIMARY KEY AUTOINCREMENT,
    anonymous_code TEXT UNIQUE NOT NULL,
    name TEXT,
    age INTEGER,
    gender TEXT,
    grade_level TEXT,
    sport_interest TEXT,
    medical_clearance_status TEXT DEFAULT 'Cleared',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS Assessments (
    assessment_id INTEGER PRIMARY KEY AUTOINCREMENT,
    assessment_code TEXT UNIQUE NOT NULL,
    student_id INTEGER NOT NULL REFERENCES Students(student_id) ON DELETE CASCADE,
    assessment_date TEXT NOT NULL,
    age INTEGER NOT NULL,
    gender TEXT NOT NULL,
    height_cm REAL NOT NULL,
    weight_kg REAL NOT NULL,
    bmi REAL NOT NULL,
    sprint_time_sec REAL NOT NULL,
    shuttle_run_sec REAL NOT NULL,
    pushups_count INTEGER NOT NULL,
    situps_count INTEGER NOT NULL,
    plank_time_sec REAL NOT NULL,
    broad_jump_cm REAL NOT NULL,
    flexibility_score REAL NOT NULL,
    attendance_rate REAL NOT NULL,
    coach_rating INTEGER NOT NULL CHECK (coach_rating BETWEEN 1 AND 10),
    grade_level TEXT,
    class_participation_level TEXT,
    motivation_level TEXT,
    previous_semester_pe_grade TEXT,
    health_fitness_knowledge_score REAL,
    physical_activity_hours REAL,
    created_by_coach_id INTEGER REFERENCES Coaches(coach_id) ON DELETE SET NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS Recommendations (
    recommendation_id INTEGER PRIMARY KEY AUTOINCREMENT,
    assessment_id INTEGER NOT NULL REFERENCES Assessments(assessment_id) ON DELETE CASCADE,
    predicted_fitness_level TEXT,
    recommended_sport TEXT,
    model_confidence REAL,
    class_probabilities TEXT,
    white_box_explanation TEXT,
    training_plan TEXT,
    model_version TEXT DEFAULT 'fitness_model.pkl',
    coach_approved INTEGER DEFAULT 0,
    coach_decision TEXT,
    coach_override_value TEXT,
    coach_feedback TEXT,
    predicted_at DATETIME,
    reviewed_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS Admins (
    admin_id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE,
    role TEXT CHECK (role IN ('admin','coach','student','parent')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_assessments_student_id ON Assessments(student_id);
CREATE INDEX IF NOT EXISTS idx_assessments_date ON Assessments(assessment_date);
CREATE INDEX IF NOT EXISTS idx_recommendations_assessment_id ON Recommendations(assessment_id);


CREATE TABLE IF NOT EXISTS Users (
    user_id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('coach', 'admin', 'student', 'parent')),
    student_id INTEGER REFERENCES Students(student_id) ON DELETE SET NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_email ON Users(email);
