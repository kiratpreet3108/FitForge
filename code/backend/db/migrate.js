const fs = require("fs");
const path = require("path");
const { initDatabase, query } = require("./database");
const { findOrCreateStudent, parseStudentIdentifier } = require("./repository");

const JSON_FILE = path.join(__dirname, "..", "data", "assessments.json");

async function runMigration() {
  console.log("Starting FitForge relational database migration...");
  await initDatabase();

  if (!fs.existsSync(JSON_FILE)) {
    console.log("No assessments.json file found to migrate.");
    return;
  }

  const raw = fs.readFileSync(JSON_FILE, "utf8");
  let items = [];
  try {
    items = JSON.parse(raw);
  } catch (err) {
    console.error("Failed to parse assessments.json:", err.message);
    return;
  }

  console.log(`Found ${items.length} assessments in assessments.json.`);
  let migratedCount = 0;

  for (const item of items) {
    const code = item.id;
    if (!code) continue;

    // Check if already in Assessments
    const existing = await query("SELECT assessment_id FROM Assessments WHERE assessment_code = $1 LIMIT 1;", [code]);
    if (existing.rows.length > 0) {
      continue;
    }

    const parsed = parseStudentIdentifier(item.student);
    const student = await findOrCreateStudent({
      code: parsed.code,
      name: parsed.name,
      age: item.age ? Number(item.age) : null,
      gender: item.gender || "Not specified",
      gradeLevel: item.gradeLevel || "Grade 10",
    });

    const assessmentDate = item.assessmentDate || (item.createdAt ? item.createdAt.split("T")[0] : new Date().toISOString().split("T")[0]);

    await query(
      `INSERT INTO Assessments (
        assessment_code, student_id, assessment_date, age, gender,
        height_cm, weight_kg, bmi, sprint_time_sec, shuttle_run_sec,
        pushups_count, situps_count, plank_time_sec, broad_jump_cm,
        flexibility_score, attendance_rate, coach_rating, grade_level,
        class_participation_level, motivation_level, previous_semester_pe_grade,
        health_fitness_knowledge_score, physical_activity_hours, created_at
      ) VALUES (
        $1, $2, $3, $4, $5,
        $6, $7, $8, $9, $10,
        $11, $12, $13, $14,
        $15, $16, $17, $18,
        $19, $20, $21,
        $22, $23, $24
      );`,
      [
        code,
        student.student_id,
        assessmentDate,
        Number(item.age || 15),
        item.gender || "Male",
        Number(item.height || 170),
        Number(item.weight || 60),
        Number(item.bmi || 20.8),
        Number(item.sprint || 8.5),
        Number(item.shuttle || 12.0),
        Number(item.pushups || 25),
        Number(item.situps || 30),
        Number(item.plank || 60),
        Number(item.broadJump || 180),
        Number(item.flexibility || 20),
        Number(item.attendance || 95),
        Number(item.coachRating || 8),
        item.gradeLevel || "Grade 10",
        item.classParticipationLevel || "High",
        item.motivationLevel || "High",
        item.previousSemesterPeGrade || "A",
        Number(item.healthFitnessKnowledgeScore || 80),
        Number(item.physicalActivityHours || 6),
        item.createdAt || new Date().toISOString(),
      ]
    );

    const inserted = await query("SELECT assessment_id FROM Assessments WHERE assessment_code = $1 LIMIT 1;", [code]);
    const assessmentId = inserted.rows[0].assessment_id;

    if (item.prediction || item.coachApproved !== undefined || item.coachDecision) {
      const predLevel = item.prediction?.predicted_fitness_level || null;
      const confidence = item.prediction?.model_confidence ? Number(item.prediction.model_confidence) : null;
      const classProbabilities = item.prediction?.class_probabilities ? JSON.stringify(item.prediction.class_probabilities) : null;
      const explanation = item.explanation ? JSON.stringify(item.explanation) : null;
      const trainingPlan = item.trainingPlan ? JSON.stringify(item.trainingPlan) : null;
      const coachApproved = Boolean(item.coachApproved);
      const coachDecision = item.coachDecision || (item.coachApproved ? "approved" : null);

      await query(
        `INSERT INTO Recommendations (
          assessment_id, predicted_fitness_level, model_confidence,
          class_probabilities, white_box_explanation, training_plan,
          coach_approved, coach_decision, reviewed_at, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10);`,
        [
          assessmentId,
          predLevel,
          confidence,
          classProbabilities,
          explanation,
          trainingPlan,
          coachApproved ? 1 : 0,
          coachDecision,
          item.reviewedAt || null,
          item.predictedAt || item.createdAt || new Date().toISOString(),
        ]
      );
    }

    migratedCount++;
  }

  console.log(`Migration complete! Successfully migrated ${migratedCount} assessments to the relational database.`);
}

if (require.main === module) {
  runMigration()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("Migration failed:", err);
      process.exit(1);
    });
}

module.exports = { runMigration };
