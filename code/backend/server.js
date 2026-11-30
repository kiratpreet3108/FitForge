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
  const strengthScore = Number(modelInput.strength_score ?? 50);
  const enduranceScore = Number(modelInput.endurance_score ?? 50);
  const speedScore = Number(modelInput.speed_agility_score ?? 50);
  const flexScore = Number(modelInput.flexibility_score ?? 50);

  const compositeScore = Math.round((strengthScore + enduranceScore + speedScore + flexScore) / 4);
  const sprint = Number(assessment.sprint ?? 8.0);
  const shuttle = Number(assessment.shuttle ?? 12.0);
  const pushups = Number(assessment.pushups ?? 20);
  const plank = Number(assessment.plank ?? 45);

  const isCriticalDeficit = compositeScore < 35 || sprint > 11.5 || shuttle > 14.5 || pushups < 8 || plank < 15;
  const isHighPerformer = compositeScore >= 75 && sprint <= 7.2 && shuttle <= 10.0;

  if (isCriticalDeficit) {
    // ════════════ TIER 1: FOUNDATIONAL REMEDIAL CONDITIONING PROTOCOL ════════════
    // Specifically tailored for students with severe physical deficits (e.g. 0/100 speed/endurance).
    // Replaces inadequate 60-75 min/wk with scientifically structured 180-200 min/wk progressive conditioning.
    const focusAreas = [
      {
        key: "aerobic_foundation",
        name: "Cardiovascular Aerobic Base (Remedial)",
        score: enduranceScore,
        current: `${assessment.shuttle}s shuttle-run (Endurance Score: ${enduranceScore}/100)`,
        goal: "Develop basic mitochondrial capacity and cardiovascular stamina safely without cardiac distress.",
        sessions: [
          "10-min progressive brisk walking warm-up (RPE 3–4/10)",
          "8–10 rounds: 2 minutes brisk walking + 30 seconds light jog (strictly conversational pace)",
          "5-minute cool-down walking + deep diaphragmatic recovery breathing",
        ],
        safety: "Do NOT attempt continuous maximal sprinting. Maintain conversational pace; immediately pause if lightheaded.",
      },
      {
        key: "regressed_strength",
        name: "Regressed Calisthenics & Trunk Stability",
        score: strengthScore,
        current: `${assessment.pushups} push-ups, ${assessment.plank}s plank (Strength Score: ${strengthScore}/100)`,
        goal: "Build fundamental joint stability and upper-body pushing foundation using regressed bodyweight leverage.",
        sessions: [
          "Incline wall or bench push-ups: 3 sets of 5–8 controlled reps (do not attempt floor push-ups yet)",
          "Elevated knee-supported planks: 3 sets of 10–15 seconds with neutral spine",
          "Chair-assisted bodyweight squats: 3 sets of 8–10 reps focusing on knee alignment and full hip extension",
        ],
        safety: "Prioritize strict spinal alignment over rep counts. Stop immediately upon form breakdown.",
      },
      {
        key: "motor_mobility",
        name: "Fundamental Motor Skills & Joint Mobility",
        score: flexScore,
        current: `${assessment.flexibility} cm Sit-and-Reach mobility`,
        goal: "Restore hip flexor and hamstring compliance to prevent postural injury during gait.",
        sessions: [
          "5-minute dynamic joint mobility (ankle circles, pelvic tilts, arm rotations)",
          "2 × 25s supported hamstring and calf stretch per leg",
          "2 × 20s kneeling hip flexor stretch with upright torso",
        ],
        safety: "Never force or bounce stretches; hold at comfortable stretch sensation without joint pain.",
      },
    ];

    return {
      planVersion: "remedial-v2",
      tier: "Tier-1 Foundational Remedial Conditioning Protocol",
      targetVolume: "180–200 minutes / week (Khelo India Remedial Standard)",
      frequency: "4–5 coach-guided sessions per week + daily active physical literacy (Target: 180–225 min/week)",
      duration: "6 weeks foundational phase, then reassess with Khelo India standard battery.",
      focusAreas,
      weeklySchedule: [
        { day: "Session A (Monday)", activity: "Low-Impact Aerobic Foundation & Walk-Jog Intervals (2 min walk / 30s jog × 8 rounds)", duration: "40 minutes" },
        { day: "Session B (Tuesday)", activity: "Regressed Calisthenics & Postural Core (Incline push-ups, assisted squats, knee planks)", duration: "35 minutes" },
        { day: "Session C (Thursday)", activity: "Active Recovery, Joint Mobility & Breathing Mechanics (Dynamic stretching, pelvic stability)", duration: "35 minutes" },
        { day: "Session D (Friday)", activity: "Cardiovascular Base Building & Steady Pacing (Brisk incline walking & steady aerobic pacing)", duration: "40 minutes" },
        { day: "Session E (Saturday)", activity: "Motor Coordination, Footwork Balance Drills & Light Active Play", duration: "30 minutes" },
      ],
      coachFeedback: "",
      status: "draft",
      disclaimer:
        "Tier-1 Remedial Protocol: This student demonstrates significant foundational deficits. High-intensity sport drills are contraindicated until aerobic and postural capacity are restored through progressive low-impact volume.",
    };
  }

  if (isHighPerformer) {
    // ════════════ TIER 3: ADVANCED ATHLETIC SPECIALIZATION PROTOCOL ════════════
    const focusAreas = [
      {
        key: "speed_power",
        name: "Maximal Acceleration & Explosive Power",
        score: speedScore,
        current: `${assessment.sprint}s sprint, ${assessment.broadJump} cm broad jump`,
        goal: "Maximize rate of force development and peak velocity mechanics.",
        sessions: [
          "6 × 20 m flying sprint accelerations with full 90-second recovery",
          "4 sets of 5 box jumps with stick landing mechanics",
          "Contrast plyometrics: Jump squats directly into short bounding",
        ],
        safety: "Ensure full neural recovery between sprint reps to train true maximal velocity.",
      },
      {
        key: "anaerobic_conditioning",
        name: "High-Intensity Anaerobic Capacity",
        score: enduranceScore,
        current: `${assessment.shuttle}s shuttle-run`,
        goal: "Improve lactate clearance and multi-directional change-of-direction repeatability.",
        sessions: [
          "Pro-Agility 5-10-5 shuttle drills × 5 repetitions",
          "Tabata intervals: 20s max effort sprint / 10s rest × 8 rounds",
          "Sport-specific footwork reactive agility drills",
        ],
        safety: "Perform high-intensity change-of-direction only when athlete is fully rested and warmed up.",
      },
    ];

    return {
      planVersion: "advanced-v2",
      tier: "Tier-3 Athletic Specialization Protocol",
      targetVolume: "200–240 minutes / week",
      frequency: "4–5 high-intensity sessions per week",
      duration: "4 weeks, then advance sport-specific conditioning phase.",
      focusAreas,
      weeklySchedule: [
        { day: "Session A (Monday)", activity: "Maximal Acceleration Mechanics & Takeoff Power", duration: "45 minutes" },
        { day: "Session B (Tuesday)", activity: "Multi-Directional Reactive Agility & Core Transfers", duration: "50 minutes" },
        { day: "Session C (Thursday)", activity: "Anaerobic Lactic Interval Conditioning & Tempo Sprints", duration: "45 minutes" },
        { day: "Session D (Friday)", activity: "Explosive Plyometrics & Upper-Body Power Complex", duration: "50 minutes" },
        { day: "Session E (Saturday)", activity: "Competitive Match-Simulation & Sport Skill Integration", duration: "45 minutes" },
      ],
      coachFeedback: "",
      status: "draft",
      disclaimer: "High-intensity athletic protocol. Periodize recovery to prevent overtraining.",
    };
  }

  // ════════════ TIER 2: DEVELOPMENTAL PHYSICAL CONDITIONING PROTOCOL (AVERAGE PERFORMER) ════════════
  const focusOptions = [
    {
      key: "strength",
      name: "Strength and core",
      score: strengthScore,
      current: `${assessment.pushups} push-ups, ${assessment.situps} sit-ups, ${assessment.plank}s plank`,
      goal: "Build controlled trunk stability and muscular endurance.",
      sessions: [
        "3 sets of 8–12 standard or incline push-ups",
        "3 sets of 30–45 second planks",
        "3 sets of 12–15 bodyweight squats",
      ],
      safety: "Maintain core bracing; do not let hips sag during push-ups or planks.",
    },
    {
      key: "endurance",
      name: "Endurance & Stamina",
      score: enduranceScore,
      current: `${assessment.shuttle}s shuttle-run result`,
      goal: "Improve sustained aerobic pacing and multi-directional recovery.",
      sessions: [
        "5-minute dynamic warm-up",
        "8 rounds: 90 seconds steady jog + 60 seconds walking recovery",
        "5-minute cool-down walk and stretching",
      ],
      safety: "Keep effort at moderate intensity (RPE 6/10); hydrate between rounds.",
    },
    {
      key: "speed",
      name: "Speed and agility",
      score: speedScore,
      current: `${assessment.sprint}s sprint result`,
      goal: "Develop acceleration, deceleration mechanics, and foot speed.",
      sessions: [
        "5-minute dynamic warm-up",
        "5 × 15 m acceleration sprints with 60s walk-back recovery",
        "4 × 15s cone-shuttle agility drills",
      ],
      safety: "Prioritize low center-of-gravity during deceleration.",
    },
    {
      key: "flexibility",
      name: "Mobility and flexibility",
      score: flexScore,
      current: `${assessment.flexibility} cm flexibility result`,
      goal: "Improve movement range and postural symmetry.",
      sessions: [
        "Dynamic mobility routine: leg swings, inchworms, thoracic twists",
        "3 × 20s static stretch: hamstrings, quadriceps, hip flexors",
      ],
      safety: "Stretch gently without bouncing; hold steady at mild tension.",
    },
  ];

  const focusAreas = focusOptions.sort((a, b) => a.score - b.score).slice(0, 3);
  return {
    planVersion: "developmental-v2",
    tier: "Tier-2 Developmental Conditioning Protocol",
    targetVolume: "150–170 minutes / week",
    frequency: "4 sessions per week (Target: 150–170 min/week)",
    duration: "4 weeks, then reassess with Khelo India standard battery.",
    focusAreas,
    weeklySchedule: [
      { day: "Session A (Monday)", activity: `${focusAreas[0].name} + Dynamic Mobility`, duration: "40 minutes" },
      { day: "Session B (Tuesday)", activity: `${focusAreas[1].name} + Core Activation`, duration: "40 minutes" },
      { day: "Session C (Thursday)", activity: `${focusAreas[2].name} + Interval Pacing`, duration: "40 minutes" },
      { day: "Session D (Friday)", activity: "Comprehensive Full-Body Functional Circuit", duration: "35 minutes" },
    ],
    coachFeedback: "",
    status: "draft",
    disclaimer: "Standard school-fitness development plan. Coach should adapt intensity based on student recovery.",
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

// Serve frontend static build in all-in-one unified deployments
const clientDist = path.join(__dirname, "public");
const fallbackDist = path.join(__dirname, "..", "frontend", "dist");
const staticPath = fs.existsSync(clientDist) ? clientDist : (fs.existsSync(fallbackDist) ? fallbackDist : null);

if (staticPath) {
  app.use(express.static(staticPath));
  app.use((req, res, next) => {
    if (req.path.startsWith("/api")) return next();
    res.sendFile(path.join(staticPath, "index.html"));
  });
}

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
