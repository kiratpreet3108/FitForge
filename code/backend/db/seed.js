const bcrypt = require("bcryptjs");
const { initDatabase, query } = require("./database");

async function seedDatabase() {
  console.log("Seeding FitForge relational database...");
  await initDatabase();

  // 1. Seed Coaches
  const coaches = [
    { name: "Rahul Coach", email: "rahul@sportsathi.edu", assigned_sports: "Athletics, Football, Cricket" },
    { name: "Priya Sharma", email: "priya@sportsathi.edu", assigned_sports: "Badminton, Swimming" },
    { name: "Amit Verma", email: "amit@sportsathi.edu", assigned_sports: "Basketball, Volleyball" },
  ];

  for (const coach of coaches) {
    const existing = await query("SELECT coach_id FROM Coaches WHERE email = $1 LIMIT 1;", [coach.email]);
    if (existing.rows.length === 0) {
      await query(
        "INSERT INTO Coaches (name, email, assigned_sports) VALUES ($1, $2, $3);",
        [coach.name, coach.email, coach.assigned_sports]
      );
    }
  }

  // 2. Seed Default Admins
  const admins = [
    { name: "Principal Office", email: "admin@sportsathi.edu", role: "admin" },
    { name: "PE Coordinator", email: "coordinator@sportsathi.edu", role: "coach" },
  ];

  for (const admin of admins) {
    const existing = await query("SELECT admin_id FROM Admins WHERE email = $1 LIMIT 1;", [admin.email]);
    if (existing.rows.length === 0) {
      await query("INSERT INTO Admins (name, email, role) VALUES ($1, $2, $3);", [admin.name, admin.email, admin.role]);
    }
  }

  // 3. Ensure core students exist
  const mockStudents = [
    { code: "STU-001", name: "Arjun Sharma", age: 16, gender: "Male", grade: "10th", sport: "Football" },
    { code: "STU-002", name: "Aman Singh", age: 15, gender: "Male", grade: "9th", sport: "Basketball" },
    { code: "STU-003", name: "Simran Kaur", age: 16, gender: "Female", grade: "10th", sport: "Athletics" },
    { code: "STU-004", name: "Rahul Verma", age: 15, gender: "Male", grade: "9th", sport: "Cricket" },
    { code: "STU-005", name: "Neha Patel", age: 14, gender: "Female", grade: "8th", sport: "Badminton" },
    { code: "STU-006", name: "Karan Johar", age: 17, gender: "Male", grade: "11th", sport: "Swimming" },
  ];

  for (const stu of mockStudents) {
    const existing = await query("SELECT student_id FROM Students WHERE anonymous_code = $1 LIMIT 1;", [stu.code]);
    if (existing.rows.length === 0) {
      await query(
        `INSERT INTO Students (anonymous_code, name, age, gender, grade_level, sport_interest)
         VALUES ($1, $2, $3, $4, $5, $6);`,
        [stu.code, stu.name, stu.age, stu.gender, stu.grade, stu.sport]
      );
    }
  }

  // 4. Seed Authentication Users for each role
  const defaultPasswordHash = bcrypt.hashSync("password123", 10);
  const stu1 = await query("SELECT student_id FROM Students WHERE anonymous_code = 'STU-001' LIMIT 1;");
  const stu1Id = stu1.rows[0]?.student_id || null;

  const users = [
    { name: "Rahul Coach", email: "coach@fitforge.edu", role: "coach", studentId: null },
    { name: "Arjun Sharma", email: "student@fitforge.edu", role: "student", studentId: stu1Id },
    { name: "Mr. Sharma (Parent)", email: "parent@fitforge.edu", role: "parent", studentId: stu1Id },
    { name: "School Administrator", email: "admin@fitforge.edu", role: "admin", studentId: null },
  ];

  for (const u of users) {
    const existing = await query("SELECT user_id FROM Users WHERE email = $1 LIMIT 1;", [u.email]);
    if (existing.rows.length === 0) {
      await query(
        `INSERT INTO Users (name, email, password_hash, role, student_id)
         VALUES ($1, $2, $3, $4, $5);`,
        [u.name, u.email, defaultPasswordHash, u.role, u.studentId]
      );
    }
  }

  // 5. Seed Core Khelo India Assessments & ML Recommendations for Cohort View
  const assessmentsToSeed = [
    {
      code: "ASM-101", studentCode: "STU-001", date: "2026-11-15",
      age: 16, gender: "Male", height: 174, weight: 64, bmi: 21.1,
      sprint: 6.8, shuttle: 9.8, pushups: 38, situps: 45, plank: 90, broadJump: 210, flexibility: 28,
      attendance: 96, coachRating: 9, gradeLevel: "10th",
      sports: [
        { name: "Football", score: 92.4 },
        { name: "Track & Field", score: 85.1 },
        { name: "Basketball", score: 78.6 },
      ],
      fitnessLevel: "Advanced", confidence: 0.92,
      probabilities: { Advanced: 0.92, Intermediate: 0.07, Novice: 0.01 },
      approved: 1, decision: "approved", feedback: "Exceptional sprint acceleration and high tactical game sense."
    },
    {
      code: "ASM-102", studentCode: "STU-002", date: "2026-11-18",
      age: 15, gender: "Male", height: 182, weight: 72, bmi: 21.7,
      sprint: 7.2, shuttle: 10.2, pushups: 32, situps: 40, plank: 75, broadJump: 215, flexibility: 22,
      attendance: 92, coachRating: 8, gradeLevel: "9th",
      sports: [
        { name: "Basketball", score: 88.7 },
        { name: "Volleyball", score: 84.3 },
        { name: "Handball", score: 76.5 },
      ],
      fitnessLevel: "Advanced", confidence: 0.89,
      probabilities: { Advanced: 0.89, Intermediate: 0.10, Novice: 0.01 },
      approved: 0, decision: "pending", feedback: null
    },
    {
      code: "ASM-103", studentCode: "STU-003", date: "2026-11-20",
      age: 16, gender: "Female", height: 165, weight: 52, bmi: 19.1,
      sprint: 7.0, shuttle: 9.9, pushups: 26, situps: 38, plank: 85, broadJump: 195, flexibility: 34,
      attendance: 98, coachRating: 9, gradeLevel: "10th",
      sports: [
        { name: "Track & Field", score: 94.2 },
        { name: "Badminton", score: 82.0 },
      ],
      fitnessLevel: "Advanced", confidence: 0.94,
      probabilities: { Advanced: 0.94, Intermediate: 0.05, Novice: 0.01 },
      approved: 1, decision: "approved", feedback: "National athletics championship contender."
    },
    {
      code: "ASM-104", studentCode: "STU-004", date: "2026-11-22",
      age: 15, gender: "Male", height: 170, weight: 60, bmi: 20.8,
      sprint: 7.5, shuttle: 10.8, pushups: 28, situps: 34, plank: 60, broadJump: 185, flexibility: 25,
      attendance: 88, coachRating: 7, gradeLevel: "9th",
      sports: [
        { name: "Cricket", score: 86.5 },
        { name: "Football", score: 71.0 },
      ],
      fitnessLevel: "Intermediate", confidence: 0.86,
      probabilities: { Advanced: 0.15, Intermediate: 0.82, Novice: 0.03 },
      approved: 0, decision: "override", feedback: "Coach override to Football based on strong positional intelligence."
    },
    {
      code: "ASM-105", studentCode: "STU-005", date: "2026-11-24",
      age: 14, gender: "Female", height: 158, weight: 46, bmi: 18.4,
      sprint: 7.8, shuttle: 10.1, pushups: 22, situps: 32, plank: 65, broadJump: 175, flexibility: 36,
      attendance: 94, coachRating: 8, gradeLevel: "8th",
      sports: [
        { name: "Badminton", score: 89.1 },
        { name: "Table Tennis", score: 81.4 },
      ],
      fitnessLevel: "Advanced", confidence: 0.89,
      probabilities: { Advanced: 0.85, Intermediate: 0.13, Novice: 0.02 },
      approved: 0, decision: "pending", feedback: null
    },
    {
      code: "ASM-106", studentCode: "STU-006", date: "2026-11-25",
      age: 17, gender: "Male", height: 185, weight: 78, bmi: 22.8,
      sprint: 7.3, shuttle: 10.5, pushups: 35, situps: 42, plank: 90, broadJump: 210, flexibility: 27,
      attendance: 90, coachRating: 8, gradeLevel: "11th",
      sports: [
        { name: "Swimming", score: 91.5 },
        { name: "Water Polo", score: 84.0 },
      ],
      fitnessLevel: "Advanced", confidence: 0.91,
      probabilities: { Advanced: 0.91, Intermediate: 0.08, Novice: 0.01 },
      approved: 1, decision: "approved", feedback: "Strong upper body pulling power and lung volume."
    }
  ];

  for (const item of assessmentsToSeed) {
    const existing = await query("SELECT assessment_id FROM Assessments WHERE assessment_code = $1 LIMIT 1;", [item.code]);
    if (existing.rows.length === 0) {
      const stu = await query("SELECT student_id FROM Students WHERE anonymous_code = $1 LIMIT 1;", [item.studentCode]);
      const studentId = stu.rows[0]?.student_id;
      if (!studentId) continue;

      const asmRes = await query(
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
          $19, $20, $21, $22, $23
        );`,
        [
          item.code, studentId, item.date, item.age, item.gender,
          item.height, item.weight, item.bmi, item.sprint, item.shuttle,
          item.pushups, item.situps, item.plank, item.broadJump,
          item.flexibility, item.attendance, item.coachRating, item.gradeLevel,
          "High", "High", "A", 85, 7
        ]
      );

      const newAsm = await query("SELECT assessment_id FROM Assessments WHERE assessment_code = $1 LIMIT 1;", [item.code]);
      const newAsmId = newAsm.rows[0]?.assessment_id;

      if (newAsmId) {
        await query(
          `INSERT INTO Recommendations (
            assessment_id, predicted_fitness_level, model_confidence,
            class_probabilities, recommended_sport, coach_approved,
            coach_decision, coach_feedback, predicted_at, reviewed_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, datetime('now'), datetime('now'));`,
          [
            newAsmId,
            item.fitnessLevel,
            item.confidence,
            JSON.stringify(item.probabilities),
            JSON.stringify(item.sports),
            item.approved,
            item.decision,
            item.feedback
          ]
        );
      }
    }
  }

  console.log("Database seeded successfully with coaches, admins, student profiles, users, and full Khelo India assessments.");
}

if (require.main === module) {
  seedDatabase()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("Seeding failed:", err);
      process.exit(1);
    });
}

module.exports = { seedDatabase };
