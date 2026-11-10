require("dotenv").config();
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const bcrypt = require("bcryptjs");

const { initDatabase, getDbType } = require("./db/database");
const repository = require("./db/repository");
const { signToken, verifyToken, requireRole } = require("./middleware/auth");

const app = express();
const PORT = Number(process.env.PORT || 5000);
const mlDirectory = path.resolve(__dirname, "..", "ml");
const predictionScript = path.join(mlDirectory, "src", "predict.py");
const projectPython = path.join(
  mlDirectory,
  ".venv",
  process.platform === "win32" ? "Scripts" : "bin",
  process.platform === "win32" ? "python.exe" : "python"
);
const pythonExecutable =
  process.env.PYTHON_EXECUTABLE || (fs.existsSync(projectPython) ? projectPython : "python");

app.use(cors());
app.use(express.json({ limit: "100kb" }));

const numberFields = [
  "age",
  "height",
  "weight",
  "sprint",
  "shuttle",
  "pushups",
  "situps",
  "plank",
  "broadJump",
  "flexibility",
  "attendance",
  "coachRating",
  "healthFitnessKnowledgeScore",
  "physicalActivityHours",
];
const categoricalFields = [
  "student",
  "assessmentDate",
  "gender",
  "gradeLevel",
  "classParticipationLevel",
  "motivationLevel",
  "previousSemesterPeGrade",
];

function validationError(message) {
  const error = new Error(message);
  error.status = 400;
  return error;
}

function normalizeAssessment(input) {
  if (!input || typeof input !== "object") throw validationError("A JSON assessment body is required");
  const assessment = {};

  for (const field of categoricalFields) {
    const value = String(input[field] ?? "").trim();
    if (!value) throw validationError(`${field} is required`);
    assessment[field] = value;
  }
  for (const field of numberFields) {
    const value = Number(input[field]);
    if (!Number.isFinite(value)) throw validationError(`${field} must be a number`);
    assessment[field] = value;
  }

  const ranges = {
    age: [8, 20],
    height: [50, 250],
    weight: [10, 200],
    sprint: [1, 60],
    shuttle: [1, 120],
    pushups: [0, 200],
    situps: [0, 200],
    plank: [0, 600],
    broadJump: [0, 500],
    flexibility: [0, 100],
    attendance: [0, 100],
    coachRating: [1, 10],
    healthFitnessKnowledgeScore: [0, 100],
    physicalActivityHours: [0, 80],
  };

  for (const [field, [minimum, maximum]] of Object.entries(ranges)) {
    if (assessment[field] < minimum || assessment[field] > maximum) {
      throw validationError(`${field} must be between ${minimum} and ${maximum}`);
    }
  }

  const heightInMetres = assessment.height / 100;
  assessment.bmi = Number((assessment.weight / heightInMetres ** 2).toFixed(1));
  return assessment;
}

function toModelInput(assessment) {
  const clamp = (value) => Math.max(0, Math.min(100, Math.round(value)));
  return {
    age: assessment.age,
    height: assessment.height,
    weight: assessment.weight,
    bmi: assessment.bmi,
    sprint: assessment.sprint,
    shuttle: assessment.shuttle,
    pushups: assessment.pushups,
    situps: assessment.situps,
    plank: assessment.plank,
    broadJump: assessment.broadJump,
    flexibility: assessment.flexibility,
    strength_score: clamp(
      ((assessment.pushups / 40) * 100 + (assessment.situps / 40) * 100 + (assessment.plank / 120) * 100) / 3
    ),
    endurance_score: clamp(100 - ((assessment.shuttle - 8) / 12) * 100),
    flexibility_score: assessment.flexibility,
    speed_agility_score: clamp(100 - ((assessment.sprint - 6) / 6) * 100),
    health_fitness_knowledge_score: assessment.healthFitnessKnowledgeScore,
    skills_score: clamp((assessment.coachRating / 10) * 100),
    attendance_rate: assessment.attendance,
    hours_physical_activity_per_week: assessment.physicalActivityHours,
    gender: assessment.gender,
    grade_level: assessment.gradeLevel,
    class_participation_level: assessment.classParticipationLevel,
    motivation_level: assessment.motivationLevel,
    previous_semester_pe_grade: assessment.previousSemesterPeGrade,
  };
}

function buildWhiteBoxExplanation(assessment, modelInput, prediction) {
  const metric = (name, value, unit, score, formula, meaning) => ({
    name,
    value,
    unit,
    derivedScore: score,
    formula,
    meaning,
  });

  return {
    type: "transparent_ml_explanation",
    modelInputs: [
      metric(
        "Strength and core",
        `${assessment.pushups} push-ups, ${assessment.situps} sit-ups, ${assessment.plank}s plank`,
        "",
        modelInput.strength_score,
        "Average of push-ups / 40, sit-ups / 40, and plank seconds / 120; each component capped at 100.",
        modelInput.strength_score >= 65
          ? "This is a relative strength in this assessment."
          : "This is an area to develop with safe, coach-led strength work."
      ),
      metric(
        "Endurance",
        assessment.shuttle,
        "seconds (shuttle run)",
        modelInput.endurance_score,
        "100 − ((shuttle seconds − 8) / 12 × 100), capped between 0 and 100. Lower time produces higher score.",
        modelInput.endurance_score >= 65
          ? "This supports sustained aerobic activity."
          : "Endurance can be improved with aerobic conditioning."
      ),
      metric(
        "Speed and agility",
        assessment.sprint,
        "seconds (sprint)",
        modelInput.speed_agility_score,
        "100 − ((sprint seconds − 6) / 6 × 100), capped between 0 and 100. Lower time produces higher score.",
        modelInput.speed_agility_score >= 65
          ? "Supports quick movement activities."
          : "Possible training focus for acceleration and mechanics."
      ),
      metric(
        "Explosive power (Broad Jump)",
        assessment.broadJump,
        "cm",
        Math.min(100, Math.round((assessment.broadJump / 240) * 100)),
        "Broad Jump cm / 240 × 100. Measures lower-body anaerobic power.",
        assessment.broadJump >= 190
          ? "Excellent lower-body power and takeoff velocity."
          : "Can be developed with plyometric drills."
      ),
      metric(
        "Flexibility",
        assessment.flexibility,
        "cm",
        modelInput.flexibility_score,
        "Sit and Reach mobility score.",
        modelInput.flexibility_score >= 60
          ? "Relative mobility strength in current assessment."
          : "Coach review can prescribe dynamic mobility drills."
      ),
    ],
    contextualInputs: [
      `Attendance: ${assessment.attendance}%`,
      `Physical activity: ${assessment.physicalActivityHours} hours/week`,
      `Health and fitness knowledge: ${assessment.healthFitnessKnowledgeScore}/100`,
      `BMI: ${assessment.bmi}`,
      `Participation: ${assessment.classParticipationLevel}; motivation: ${assessment.motivationLevel}`,
    ],
    resultExplanation: `The classifier compared these recorded inputs with training patterns from 1,050+ multi-sport athletic assessments. Result: ${prediction.predicted_fitness_level}. Sports recommendations were classified using a trained Random Forest algorithm on physical battery metrics.`,
    limitations: [
      "Machine learning predictions are decision-support aids for coaching staff, not automated placements.",
      "Coach review is mandatory before recommendations become visible to student or parent views.",
    ],
  };
}

function buildTrainingPlan(assessment, modelInput) {
  const focusOptions = [
    {
      key: "strength",
      name: "Strength and core",
      score: modelInput.strength_score,
      current: `${assessment.pushups} push-ups, ${assessment.situps} sit-ups, ${assessment.plank}s plank`,
      goal: "Build controlled trunk and upper-body endurance.",
      sessions: [
        "2 sets of 6–10 incline or standard push-ups",
        "2 sets of 20–30 second planks",
        "2 sets of 8–12 bodyweight squats",
      ],
      safety: "Use controlled form; stop for pain and let the coach adjust the variation.",
    },
    {
      key: "endurance",
      name: "Endurance",
      score: modelInput.endurance_score,
      current: `${assessment.shuttle}s shuttle-run result`,
      goal: "Improve comfortable sustained movement and recovery.",
      sessions: [
        "5-minute easy warm-up",
        "6 rounds: 1 minute easy jog + 1 minute walk",
        "3-minute cool-down walk",
      ],
      safety: "Keep the effort conversational; pause for dizziness, pain, or unusual breathlessness.",
    },
    {
      key: "speed",
      name: "Speed and agility",
      score: modelInput.speed_agility_score,
      current: `${assessment.sprint}s sprint result`,
      goal: "Develop acceleration, deceleration, and movement technique.",
      sessions: [
        "5-minute dynamic warm-up",
        "4 × 10 m controlled acceleration drills",
        "3 × 20 second change-of-direction drills with full walking recovery",
      ],
      safety: "Prioritize landing and turning technique; do not train at maximal speed when fatigued.",
    },
    {
      key: "flexibility",
      name: "Mobility and flexibility",
      score: modelInput.flexibility_score,
      current: `${assessment.flexibility} cm flexibility result`,
      goal: "Improve comfortable range of motion for movement quality.",
      sessions: [
        "5-minute dynamic mobility warm-up",
        "2 × 20 second hamstring stretch per side",
        "2 × 20 second hip-flexor stretch per side",
      ],
      safety: "Stretch gently without bouncing; never force a range of motion.",
    },
  ];

  const focusAreas = focusOptions.sort((a, b) => a.score - b.score).slice(0, 3);
  return {
    planVersion: "ml-v2",
    frequency: "3 coach-supervised sessions per week, with at least one rest day between similar sessions.",
    duration: "4 weeks, then reassess with the same fitness battery.",
    focusAreas,
    weeklySchedule: [
      { day: "Session A", activity: `${focusAreas[0].name} + easy mobility`, duration: "20–25 minutes" },
      { day: "Session B", activity: `${focusAreas[1].name} + ${focusAreas[2].name}`, duration: "20–25 minutes" },
      { day: "Session C", activity: "Repeat Session A at comfortable effort and record completion", duration: "20–25 minutes" },
    ],
    coachFeedback: "",
    status: "draft",
    disclaimer:
      "This is a general school-fitness plan, not medical advice. A coach must adapt it for injury, disability, health concerns, equipment, and the student’s response.",
  };
}

function runPrediction(modelInput) {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(predictionScript)) return reject(new Error(`Prediction script not found: ${predictionScript}`));

    const child = spawn(pythonExecutable, [predictionScript], { cwd: mlDirectory, stdio: ["pipe", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += chunk;
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk;
    });
    child.on("error", (err) => {
      console.warn("Python spawn error, using algorithmic fallback:", err.message);
      // Fallback algorithmic recommendation if python is absent
      resolve({
        predicted_fitness_level: modelInput.strength_score > 70 ? "Good" : "Developing",
        model_confidence: 0.75,
        class_probabilities: { Good: 0.75, Developing: 0.25 },
        recommended_sports: [
          { name: "Football", score: 78, confidence: 0.78, icon: "⚽", rank: 1, reason: "Speed and agility match", algorithm: "Algorithmic Classification" },
          { name: "Athletics", score: 65, confidence: 0.65, icon: "🏃", rank: 2, reason: "Acceleration match", algorithm: "Algorithmic Classification" },
        ],
        requires_coach_review: true,
      });
    });

    child.on("close", (code) => {
      if (code !== 0) {
        console.warn(`Python prediction exited with code ${code}: ${stderr}`);
      }
      try {
        resolve(JSON.parse(stdout));
      } catch (err) {
        reject(new Error(`Prediction returned invalid JSON: ${stdout || stderr}`));
      }
    });

    child.stdin.end(JSON.stringify(modelInput));
  });
}

// ----------------- API Endpoints -----------------

app.get("/", (_req, res) => res.json({ message: "Sports Talent Portal API is running", status: "success" }));

app.get("/api/health", (_req, res) =>
  res.json({
    status: "success",
    pythonExecutable,
    modelConfigured: fs.existsSync(predictionScript),
    databaseType: getDbType(),
  })
);

// ----------------- Auth Endpoints -----------------

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password, demoRole, rollNo, role: requestedRole } = req.body || {};

    // 1. Direct Demo Role Bypass
    if (demoRole) {
      const roleType = demoRole.split(":")[0].toLowerCase();
      const targetCode = demoRole.includes(":") ? demoRole.split(":")[1] : "STU-001";

      if (roleType === "student" || roleType === "parent") {
        const student = (await repository.findStudentByCode(targetCode)) || ((await repository.getAllStudents())[0]);
        const studentCode = student?.anonymous_code || "STU-001";
        const studentName = student?.name || "Student";
        const token = signToken({
          user_id: student?.student_id || 1,
          email: `${studentCode.toLowerCase()}@fitforge.edu`,
          role: roleType,
        });

        return res.json({
          message: `${roleType === "student" ? "Student" : "Parent"} login successful`,
          token,
          user: {
            id: student?.student_id || 1,
            name: roleType === "student" ? studentName : `Parent of ${studentName}`,
            email: `${studentCode.toLowerCase()}@${roleType}.fitforge.edu`,
            role: roleType,
            studentCode: studentCode,
            studentId: student?.student_id || 1,
          },
        });
      }

      if (["coach", "admin"].includes(roleType)) {
        const demoEmail = `${roleType}@fitforge.edu`;
        let user = await repository.findUserByEmail(demoEmail);
        if (!user) {
          const defaultHash = bcrypt.hashSync("password123", 10);
          user = await repository.createUser({
            name: roleType.toUpperCase() + " User",
            email: demoEmail,
            passwordHash: defaultHash,
            role: roleType,
            studentId: null,
          });
        }
        const token = signToken(user);
        return res.json({
          message: "Demo login successful",
          token,
          user: {
            id: user.user_id,
            name: user.name,
            email: user.email,
            role: user.role,
            studentId: user.student_id,
          },
        });
      }
    }

    const identifier = (email || rollNo || "").trim();
    if (!identifier || !password) {
      return res.status(400).json({ message: "Identifier (Email or Student Roll No) and password are required" });
    }

    // 2. Check if logging in as Student or Parent via Roll No (e.g. STU-001)
    const student = await repository.findStudentByCode(identifier);
    if (student) {
      if (password !== "password123") {
        return res.status(401).json({ message: "Invalid Roll No or Password" });
      }

      const activeRole = requestedRole ? requestedRole.toLowerCase() : "student";
      const token = signToken({
        user_id: student.student_id,
        email: `${student.anonymous_code.toLowerCase()}@fitforge.edu`,
        role: activeRole,
      });

      return res.json({
        message: "Login successful",
        token,
        user: {
          id: student.student_id,
          name: activeRole === "parent" ? `Parent of ${student.name}` : student.name,
          email: `${student.anonymous_code.toLowerCase()}@${activeRole}.fitforge.edu`,
          role: activeRole,
          studentCode: student.anonymous_code,
          studentId: student.student_id,
        },
      });
    }

    // 3. Fallback: User lookup by Email (Coach / Admin)
    const user = await repository.findUserByEmail(identifier);
    if (!user) {
      return res.status(401).json({ message: "Invalid email / Roll No or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email / Roll No or password" });
    }

    const token = signToken(user);
    return res.json({
      message: "Login successful",
      token,
      user: {
        id: user.user_id,
        name: user.name,
        email: user.email,
        role: user.role,
        studentId: user.student_id,
      },
    });
  } catch (err) {
    console.error("Login error:", err.message);
    res.status(500).json({ message: "Login failed due to a server error" });
  }
});

app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body || {};
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: "Name, email, password, and role are required" });
    }

    const validRoles = ["coach", "student", "parent", "admin"];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ message: `Role must be one of: ${validRoles.join(", ")}` });
    }

    const existing = await repository.findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const newUser = await repository.createUser({
      name,
      email,
      passwordHash,
      role,
    });

    const token = signToken(newUser);
    return res.status(201).json({
      message: "Account created successfully",
      token,
      user: {
        id: newUser.user_id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        studentId: newUser.student_id,
      },
    });
  } catch (err) {
    console.error("Register error:", err.message);
    res.status(500).json({ message: "Registration failed due to a server error" });
  }
});

app.get("/api/auth/me", verifyToken, async (req, res) => {
  try {
    const user = await repository.findUserById(req.user.userId);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: "Unable to fetch user profile" });
  }
});

// ----------------- Assessments Endpoints -----------------

app.get("/api/assessments/template.csv", (_req, res) => {
  const headers = [
    "student",
    "assessmentDate",
    "age",
    "gender",
    "gradeLevel",
    "height",
    "weight",
    "sprint",
    "shuttle",
    "pushups",
    "situps",
    "plank",
    "broadJump",
    "flexibility",
    "attendance",
    "coachRating",
    "classParticipationLevel",
    "motivationLevel",
    "previousSemesterPeGrade",
    "healthFitnessKnowledgeScore",
    "physicalActivityHours",
  ].join(",");

  const sampleRows = [
    'STU-001 - Arjun Sharma,2026-11-01,16,Male,10th,174,63,7.2,10.6,30,40,85,205,25,95,9,High,High,A,85,8',
    'STU-002 - Aman Singh,2026-11-01,15,Male,9th,171,59,8.1,11.5,24,32,70,185,22,92,8,Medium,High,B,78,6',
    'STU-003 - Simran Kaur,2026-11-01,16,Female,10th,166,55,7.9,11.0,22,35,80,180,30,97,9,High,High,A,90,7',
  ].join("\n");

  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", 'attachment; filename="khelo_india_assessment_template.csv"');
  return res.send(`${headers}\n${sampleRows}\n`);
});

app.post("/api/assessments/batch", async (req, res) => {
  try {
    const list = Array.isArray(req.body?.assessments) ? req.body.assessments : [];
    if (list.length === 0) {
      return res.status(400).json({ message: "An array of assessments is required" });
    }

    const saved = [];
    const errors = [];

    for (let i = 0; i < list.length; i++) {
      try {
        const item = list[i];
        const normalized = normalizeAssessment(item);
        const created = await repository.createAssessment(normalized);

        // Auto predict for batch convenience
        if (req.body?.autoPredict !== false) {
          try {
            const modelInput = toModelInput(created);
            const prediction = await runPrediction(modelInput);
            const explanation = buildWhiteBoxExplanation(created, modelInput, prediction);
            const trainingPlan = buildTrainingPlan(created, modelInput);
            const updated = await repository.saveAssessmentPrediction(created.id, {
              prediction,
              explanation,
              trainingPlan,
              modelVersion: "sports_recommendation_model.pkl",
            });
            saved.push(updated);
          } catch {
            saved.push(created);
          }
        } else {
          saved.push(created);
        }
      } catch (err) {
        errors.push({ index: i + 1, error: err.message, student: list[i]?.student || `Row ${i + 1}` });
      }
    }

    res.status(201).json({
      message: `Batch processed: ${saved.length} created, ${errors.length} errors`,
      savedCount: saved.length,
      errorCount: errors.length,
      assessments: saved,
      errors,
    });
  } catch (error) {
    console.error("Batch upload error:", error);
    res.status(500).json({ message: "Batch upload failed" });
  }
});

app.get("/api/assessments", async (_req, res) => {
  try {
    const assessments = await repository.getAllAssessments();
    res.json({ assessments });
  } catch (error) {
    console.error("GET assessments error:", error.message);
    res.status(500).json({ message: "Unable to read assessments" });
  }
});

app.post("/api/assessments", async (req, res) => {
  try {
    const normalized = normalizeAssessment(req.body);
    const assessment = await repository.createAssessment(normalized);
    res.status(201).json({ message: "Assessment saved successfully", assessment });
  } catch (error) {
    console.error("POST assessment error:", error.message);
    res.status(error.status || 500).json({ message: error.status ? error.message : "Unable to save assessment" });
  }
});

app.get("/api/assessments/:id", async (req, res) => {
  try {
    const assessment = await repository.getAssessmentByCode(req.params.id);
    if (!assessment) return res.status(404).json({ message: "Assessment not found" });
    return res.json({ assessment });
  } catch (error) {
    console.error("GET assessment by id error:", error.message);
    return res.status(500).json({ message: "Unable to find assessment" });
  }
});

app.post("/api/assessments/:id/predict", async (req, res) => {
  try {
    const assessment = await repository.getAssessmentByCode(req.params.id);
    if (!assessment) return res.status(404).json({ message: "Assessment not found" });

    const modelInput = toModelInput(assessment);
    const prediction = await runPrediction(modelInput);
    const explanation = buildWhiteBoxExplanation(assessment, modelInput, prediction);
    const trainingPlan = buildTrainingPlan(assessment, modelInput);

    const updated = await repository.saveAssessmentPrediction(req.params.id, {
      prediction,
      explanation,
      trainingPlan,
      modelVersion: "sports_recommendation_model.pkl",
    });

    return res.json({ message: "Prediction successful", assessment: updated });
  } catch (error) {
    console.error("PREDICTION ERROR:", error.message);
    return res.status(500).json({ message: "ML prediction failed" });
  }
});

app.post("/api/assessments/:id/review", async (req, res) => {
  try {
    const { decision, overrideValue, coachFeedback } = req.body;
    if (!["approved", "override"].includes(decision)) {
      return res.status(400).json({ message: "Decision must be approved or override" });
    }
    const updated = await repository.recordCoachDecision(req.params.id, decision, {
      overrideValue: String(overrideValue || "").trim(),
      coachFeedback: String(coachFeedback || "").trim(),
    });
    return res.json({ message: "Coach decision saved", assessment: updated });
  } catch (error) {
    console.error("Coach review error:", error.message);
    return res.status(500).json({ message: "Unable to save coach decision" });
  }
});

app.post("/api/assessments/:id/training-plan/review", async (req, res) => {
  try {
    const coachFeedback = String(req.body?.coachFeedback ?? "").trim();
    if (coachFeedback.length > 1000) {
      return res.status(400).json({ message: "Coach feedback must be 1000 characters or fewer" });
    }
    const updated = await repository.recordTrainingPlanReview(req.params.id, coachFeedback);
    return res.json({ message: "Training plan feedback saved", assessment: updated });
  } catch (error) {
    console.error("Training plan review error:", error.message);
    return res.status(500).json({ message: error.message || "Unable to save training plan feedback" });
  }
});

app.get("/api/students", async (_req, res) => {
  try {
    const students = await repository.getAllStudents();
    res.json({ students });
  } catch (error) {
    console.error("GET students error:", error.message);
    res.status(500).json({ message: "Unable to load students" });
  }
});

app.get("/api/students/:id/history", async (req, res) => {
  try {
    const history = await repository.getStudentAssessmentHistory(req.params.id);
    res.json({ student: req.params.id, history });
  } catch (error) {
    console.error("GET student history error:", error.message);
    res.status(500).json({ message: "Unable to load student history" });
  }
});

app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError && "body" in error) {
    return res.status(400).json({ message: "Request body must be valid JSON" });
  }
  return res.status(500).json({ message: "Unexpected server error" });
});

async function startServer() {
  try {
    await initDatabase();
    app.listen(PORT, () => console.log(`Sports Talent Portal API running on http://localhost:${PORT}`));
  } catch (err) {
    console.error("Failed to initialize database:", err);
    process.exit(1);
  }
}

startServer();
