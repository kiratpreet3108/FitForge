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

  // 3. Ensure core students from mockups exist with longitudinal assessments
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

  console.log("Database seeded successfully with coaches, admins, student profiles, and users.");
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
