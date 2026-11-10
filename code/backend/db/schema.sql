-- =========================================================
-- FitForge / SportSathi Relational Schema (PostgreSQL)
-- Implements docs/database-design.md
-- =========================================================

CREATE TABLE IF NOT EXISTS Coaches (
    coach_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(120) UNIQUE,
    assigned_sports VARCHAR(200),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS Students (
    student_id SERIAL PRIMARY KEY,
    anonymous_code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100),
    age INT,
    gender VARCHAR(20),
    grade_level VARCHAR(20),
    sport_interest VARCHAR(100),
    medical_clearance_status VARCHAR(50) DEFAULT 'Cleared',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS Assessments (
    assessment_id SERIAL PRIMARY KEY,
    assessment_code VARCHAR(30) UNIQUE NOT NULL,
    student_id INT REFERENCES Students(student_id) ON DELETE CASCADE,
    assessment_date DATE NOT NULL,
    age INT NOT NULL,
    gender VARCHAR(20) NOT NULL,
    height_cm FLOAT NOT NULL,
    weight_kg FLOAT NOT NULL,
    bmi FLOAT NOT NULL,
    sprint_time_sec FLOAT NOT NULL,
    shuttle_run_sec FLOAT NOT NULL,
    pushups_count INT NOT NULL,
    situps_count INT NOT NULL,
    plank_time_sec FLOAT NOT NULL,
    broad_jump_cm FLOAT NOT NULL,
    flexibility_score FLOAT NOT NULL,
    attendance_rate FLOAT NOT NULL,
    coach_rating INT NOT NULL CHECK (coach_rating BETWEEN 1 AND 10),
    grade_level VARCHAR(30),
    class_participation_level VARCHAR(50),
    motivation_level VARCHAR(50),
    previous_semester_pe_grade VARCHAR(20),
    health_fitness_knowledge_score FLOAT,
    physical_activity_hours FLOAT,
    created_by_coach_id INT REFERENCES Coaches(coach_id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS Recommendations (
    recommendation_id SERIAL PRIMARY KEY,
    assessment_id INT REFERENCES Assessments(assessment_id) ON DELETE CASCADE,
    predicted_fitness_level VARCHAR(50),
    model_confidence FLOAT,
    class_probabilities TEXT,
    white_box_explanation TEXT,
    training_plan TEXT,
    model_version VARCHAR(50) DEFAULT 'fitness_model.pkl',
    coach_approved BOOLEAN DEFAULT FALSE,
    coach_decision VARCHAR(50),
    coach_override_value VARCHAR(100),
    coach_feedback TEXT,
    predicted_at TIMESTAMP,
    reviewed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS Admins (
    admin_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(120) UNIQUE,
    role VARCHAR(20) CHECK (role IN ('admin','coach','student','parent')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_assessments_student_id ON Assessments(student_id);
CREATE INDEX IF NOT EXISTS idx_assessments_date ON Assessments(assessment_date);
CREATE INDEX IF NOT EXISTS idx_recommendations_assessment_id ON Recommendations(assessment_id);


CREATE TABLE IF NOT EXISTS Users (
    user_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(120) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('coach', 'admin', 'student', 'parent')),
    student_id INT REFERENCES Students(student_id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_email ON Users(email);
