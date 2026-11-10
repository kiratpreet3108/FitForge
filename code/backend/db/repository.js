const { query } = require("./database");

function parseStudentIdentifier(raw) {
  const str = String(raw || "").trim();
  const match = str.match(/^(STU-\d+|[A-Z0-9_-]+)\s*(?:-\s*(.+))?$/i);
  if (match) {
    return {
      code: match[1].trim(),
      name: (match[2] || "").trim() || match[1].trim(),
    };
  }
  return {
    code: str,
    name: str,
  };
}

async function findOrCreateStudent({ code, name, age, gender, gradeLevel, sportInterest }) {
  const existing = await query("SELECT * FROM Students WHERE anonymous_code = $1 LIMIT 1;", [code]);
  if (existing.rows.length > 0) {
    return existing.rows[0];
  }

  await query(
    `INSERT INTO Students (anonymous_code, name, age, gender, grade_level, sport_interest)
     VALUES ($1, $2, $3, $4, $5, $6);`,
    [code, name || code, age || null, gender || null, gradeLevel || null, sportInterest || null]
  );

  const created = await query("SELECT * FROM Students WHERE anonymous_code = $1 LIMIT 1;", [code]);
  return created.rows[0];
}

function rowToAssessment(row) {
  if (!row) return null;

  let prediction = null;
  let explanation = null;
  let trainingPlan = null;
  let recommendedSports = null;

  if (row.recommended_sport) {
    try {
      recommendedSports = JSON.parse(row.recommended_sport);
    } catch {
      recommendedSports = [{ name: row.recommended_sport, score: 75 }];
    }
  }

  try {
    if (row.class_probabilities) {
      const cpBlob = JSON.parse(row.class_probabilities);
      // Extract the fitness_threshold we stored as __fitness_threshold
      const fitnessThreshold = cpBlob.__fitness_threshold || null;
      // Remove internal key so class_probabilities is clean for UI
      const { __fitness_threshold, ...cleanCp } = cpBlob;
      prediction = {
        predicted_fitness_level: row.predicted_fitness_level,
        model_confidence: row.model_confidence,
        class_probabilities: cleanCp,
        recommended_sports: recommendedSports,
        fitness_threshold: fitnessThreshold,
        requires_coach_review: true,
      };
    } else if (row.predicted_fitness_level) {
      prediction = {
        predicted_fitness_level: row.predicted_fitness_level,
        model_confidence: row.model_confidence,
        recommended_sports: recommendedSports,
      };
    }
  } catch {
    prediction = {
      predicted_fitness_level: row.predicted_fitness_level,
      model_confidence: row.model_confidence,
      recommended_sports: recommendedSports,
    };
  }

  try {
    if (row.white_box_explanation) {
      explanation = JSON.parse(row.white_box_explanation);
    }
  } catch {}

  try {
    if (row.training_plan) {
      trainingPlan = JSON.parse(row.training_plan);
    }
  } catch {}

  const displayName = row.student_name && row.student_name !== row.anonymous_code
    ? `${row.anonymous_code} - ${row.student_name}`
    : row.anonymous_code;

  return {
    id: row.assessment_code,
    assessmentId: row.assessment_id,
    studentId: row.student_id,
    student: displayName,
    studentName: row.student_name,
    studentCode: row.anonymous_code,
    assessmentDate: row.assessment_date,
    age: row.age,
    gender: row.gender,
    height: row.height_cm,
    weight: row.weight_kg,
    bmi: row.bmi,
    sprint: row.sprint_time_sec,
    shuttle: row.shuttle_run_sec,
    pushups: row.pushups_count,
    situps: row.situps_count,
    plank: row.plank_time_sec,
    broadJump: row.broad_jump_cm,
    flexibility: row.flexibility_score,
    attendance: row.attendance_rate,
    coachRating: row.coach_rating,
    gradeLevel: row.grade_level,
    classParticipationLevel: row.class_participation_level,
    motivationLevel: row.motivation_level,
    previousSemesterPeGrade: row.previous_semester_pe_grade,
    healthFitnessKnowledgeScore: row.health_fitness_knowledge_score,
    physicalActivityHours: row.physical_activity_hours,
    prediction,
    explanation,
    trainingPlan,
    modelVersion: row.model_version,
    coachApproved: Boolean(row.coach_approved),
    coachDecision: row.coach_decision,
    coachOverrideValue: row.coach_override_value,
    coachFeedback: row.coach_feedback,
    reviewedAt: row.reviewed_at,
    predictedAt: row.predicted_at,
    createdAt: row.created_at,
  };
}

const SELECT_ASSESSMENT_SQL = `
  SELECT 
    a.assessment_id,
    a.assessment_code,
    a.student_id,
    a.assessment_date,
    a.age,
    a.gender,
    a.height_cm,
    a.weight_kg,
    a.bmi,
    a.sprint_time_sec,
    a.shuttle_run_sec,
    a.pushups_count,
    a.situps_count,
    a.plank_time_sec,
    a.broad_jump_cm,
    a.flexibility_score,
    a.attendance_rate,
    a.coach_rating,
    a.grade_level,
    a.class_participation_level,
    a.motivation_level,
    a.previous_semester_pe_grade,
    a.health_fitness_knowledge_score,
    a.physical_activity_hours,
    a.created_at,
    s.anonymous_code,
    s.name AS student_name,
    r.recommendation_id,
    r.predicted_fitness_level,
    r.recommended_sport,
    r.model_confidence,
    r.class_probabilities,
    r.white_box_explanation,
    r.training_plan,
    r.model_version,
    r.coach_approved,
    r.coach_decision,
    r.coach_feedback,
    r.predicted_at,
    r.reviewed_at
  FROM Assessments a
  JOIN Students s ON a.student_id = s.student_id
  LEFT JOIN Recommendations r ON a.assessment_id = r.assessment_id
`;

async function getAllAssessments() {
  const result = await query(`${SELECT_ASSESSMENT_SQL} ORDER BY a.assessment_id ASC;`);
  return result.rows.map(rowToAssessment);
}

async function getAssessmentByCode(code) {
  const result = await query(
    `${SELECT_ASSESSMENT_SQL} WHERE a.assessment_code = $1 OR CAST(a.assessment_id AS TEXT) = $1 LIMIT 1;`,
    [code]
  );
  return result.rows.length > 0 ? rowToAssessment(result.rows[0]) : null;
}

async function getNextAssessmentCode() {
  const result = await query("SELECT assessment_code FROM Assessments ORDER BY assessment_id DESC LIMIT 1;");
  if (result.rows.length === 0) return "ASM-001";
  const lastCode = result.rows[0].assessment_code || "";
  const match = /^ASM-(\d+)$/.exec(lastCode);
  const nextNum = match ? Number(match[1]) + 1 : 1;
  return `ASM-${String(nextNum).padStart(3, "0")}`;
}

async function createAssessment(data) {
  const parsed = parseStudentIdentifier(data.student);
  const student = await findOrCreateStudent({
    code: parsed.code,
    name: parsed.name,
    age: data.age,
    gender: data.gender,
    gradeLevel: data.gradeLevel,
  });

  const assessmentCode = await getNextAssessmentCode();

  await query(
    `INSERT INTO Assessments (
      assessment_code, student_id, assessment_date, age, gender,
      height_cm, weight_kg, bmi, sprint_time_sec, shuttle_run_sec,
      pushups_count, situps_count, plank_time_sec, broad_jump_cm,
      flexibility_score, attendance_rate, coach_rating, grade_level,
      class_participation_level, motivation_level, previous_semester_pe_grade,
      health_fitness_knowledge_score, physical_activity_hours
    ) VALUES (
      $1, $2, $3, $4, $5,
      $6, $7, $8, $9, $10,
      $11, $12, $13, $14,
      $15, $16, $17, $18,
      $19, $20, $21,
      $22, $23
    );`,
    [
      assessmentCode,
      student.student_id,
      data.assessmentDate || new Date().toISOString().split("T")[0],
      data.age,
      data.gender,
      data.height,
      data.weight,
      data.bmi,
      data.sprint,
      data.shuttle,
      data.pushups,
      data.situps,
      data.plank,
      data.broadJump,
      data.flexibility,
      data.attendance,
      data.coachRating,
      data.gradeLevel,
      data.classParticipationLevel,
      data.motivationLevel,
      data.previousSemesterPeGrade,
      data.healthFitnessKnowledgeScore,
      data.physicalActivityHours,
    ]
  );

  return getAssessmentByCode(assessmentCode);
}

async function saveAssessmentPrediction(assessmentCode, { prediction, explanation, trainingPlan, modelVersion }) {
  const assessment = await getAssessmentByCode(assessmentCode);
  if (!assessment) throw new Error("Assessment not found");

  const existingRec = await query("SELECT recommendation_id FROM Recommendations WHERE assessment_id = $1;", [
    assessment.assessmentId,
  ]);

  // Store class_probabilities AND fitness_threshold together in one JSON field
  // (no schema change required — fitness_threshold is a sub-key inside the blob)
  const cpPayload = prediction.class_probabilities
    ? { ...prediction.class_probabilities, __fitness_threshold: prediction.fitness_threshold || null }
    : null;
  const classProbabilities = cpPayload ? JSON.stringify(cpPayload) : null;
  const whiteBoxExplanation = explanation ? JSON.stringify(explanation) : null;
  const trainingPlanJson = trainingPlan ? JSON.stringify(trainingPlan) : null;
  const recommendedSportJson = prediction.recommended_sports
    ? JSON.stringify(prediction.recommended_sports)
    : (prediction.recommended_sport || null);
  const now = new Date().toISOString();

  if (existingRec.rows.length > 0) {
    await query(
      `UPDATE Recommendations SET
        predicted_fitness_level = $1,
        recommended_sport = $2,
        model_confidence = $3,
        class_probabilities = $4,
        white_box_explanation = $5,
        training_plan = $6,
        model_version = $7,
        predicted_at = $8
      WHERE assessment_id = $9;`,
      [
        prediction.predicted_fitness_level,
        recommendedSportJson,
        prediction.model_confidence,
        classProbabilities,
        whiteBoxExplanation,
        trainingPlanJson,
        modelVersion || "fitness_model.pkl",
        now,
        assessment.assessmentId,
      ]
    );
  } else {
    await query(
      `INSERT INTO Recommendations (
        assessment_id, predicted_fitness_level, recommended_sport, model_confidence, class_probabilities,
        white_box_explanation, training_plan, model_version, predicted_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9);`,
      [
        assessment.assessmentId,
        prediction.predicted_fitness_level,
        recommendedSportJson,
        prediction.model_confidence,
        classProbabilities,
        whiteBoxExplanation,
        trainingPlanJson,
        modelVersion || "fitness_model.pkl",
        now,
      ]
    );
  }

  return getAssessmentByCode(assessmentCode);
}

async function recordCoachDecision(assessmentCode, decision, { overrideValue, coachFeedback } = {}) {
  const assessment = await getAssessmentByCode(assessmentCode);
  if (!assessment) throw new Error("Assessment not found");

  const isApproved = decision === "approved";
  const now = new Date().toISOString();

  const existingRec = await query("SELECT recommendation_id FROM Recommendations WHERE assessment_id = $1;", [
    assessment.assessmentId,
  ]);

  if (existingRec.rows.length > 0) {
    await query(
      `UPDATE Recommendations SET
        coach_approved = $1,
        coach_decision = $2,
        coach_override_value = $3,
        coach_feedback = $4,
        reviewed_at = $5
      WHERE assessment_id = $6;`,
      [isApproved ? 1 : 0, decision, overrideValue || null, coachFeedback || null, now, assessment.assessmentId]
    );
  } else {
    await query(
      `INSERT INTO Recommendations (assessment_id, coach_approved, coach_decision, coach_override_value, coach_feedback, reviewed_at)
       VALUES ($1, $2, $3, $4, $5, $6);`,
      [assessment.assessmentId, isApproved ? 1 : 0, decision, overrideValue || null, coachFeedback || null, now]
    );
  }

  return getAssessmentByCode(assessmentCode);
}

async function recordTrainingPlanReview(assessmentCode, coachFeedback) {
  const assessment = await getAssessmentByCode(assessmentCode);
  if (!assessment) throw new Error("Assessment not found");
  if (!assessment.trainingPlan) throw new Error("No training plan found to review");

  const updatedPlan = {
    ...assessment.trainingPlan,
    coachFeedback,
    status: "coach-reviewed",
    reviewedAt: new Date().toISOString(),
  };

  await query(
    `UPDATE Recommendations SET
      training_plan = $1,
      coach_feedback = $2,
      reviewed_at = $3
    WHERE assessment_id = $4;`,
    [JSON.stringify(updatedPlan), coachFeedback, new Date().toISOString(), assessment.assessmentId]
  );

  return getAssessmentByCode(assessmentCode);
}

async function getStudentAssessmentHistory(studentCodeOrId) {
  const result = await query(
    `${SELECT_ASSESSMENT_SQL} 
     WHERE s.anonymous_code = $1 OR CAST(s.student_id AS TEXT) = $1
     ORDER BY a.assessment_date ASC, a.assessment_id ASC;`,
    [String(studentCodeOrId)]
  );
  return result.rows.map(rowToAssessment);
}

async function getAllStudents() {
  const result = await query(`
    SELECT 
      s.student_id,
      s.anonymous_code,
      s.name,
      s.age,
      s.gender,
      s.grade_level,
      s.sport_interest,
      s.medical_clearance_status,
      COUNT(a.assessment_id) AS total_assessments,
      MAX(a.assessment_date) AS latest_assessment_date
    FROM Students s
    LEFT JOIN Assessments a ON s.student_id = a.student_id
    GROUP BY s.student_id, s.anonymous_code, s.name, s.age, s.gender, s.grade_level, s.sport_interest, s.medical_clearance_status
    ORDER BY s.student_id ASC;
  `);
  return result.rows;
}

async function findUserByEmail(email) {
  const result = await query("SELECT * FROM Users WHERE LOWER(email) = LOWER($1) LIMIT 1;", [String(email).trim()]);
  return result.rows[0] || null;
}

async function findUserById(userId) {
  const result = await query("SELECT user_id, name, email, role, student_id, created_at FROM Users WHERE user_id = $1 LIMIT 1;", [userId]);
  return result.rows[0] || null;
}

async function findStudentByCode(code) {
  const clean = String(code).trim().toUpperCase();
  const result = await query("SELECT * FROM Students WHERE UPPER(anonymous_code) = $1 LIMIT 1;", [clean]);
  return result.rows[0] || null;
}

async function createUser({ name, email, passwordHash, role, studentId }) {
  await query(
    `INSERT INTO Users (name, email, password_hash, role, student_id)
     VALUES ($1, $2, $3, $4, $5);`,
    [name, String(email).trim().toLowerCase(), passwordHash, role, studentId || null]
  );
  return findUserByEmail(email);
}

module.exports = {
  getAllAssessments,
  getAssessmentByCode,
  createAssessment,
  saveAssessmentPrediction,
  recordCoachDecision,
  recordTrainingPlanReview,
  getStudentAssessmentHistory,
  getAllStudents,
  findOrCreateStudent,
  findStudentByCode,
  parseStudentIdentifier,
  findUserByEmail,
  findUserById,
  createUser,
};
