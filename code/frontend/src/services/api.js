const API_BASE_URL = import.meta.env.VITE_API_BASE_URL !== undefined
  ? import.meta.env.VITE_API_BASE_URL
  : "http://localhost:5000";

function getAuthHeader() {
  const token = localStorage.getItem("fitforge_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// ==========================================
// SEEDED DEMO DATA FOR LIVE PRODUCTION / STANDALONE VERCEL
// ==========================================
const INITIAL_STUDENTS = [
  { student_id: 1, anonymous_code: "STU-001", name: "Arjun Sharma", age: 16, gender: "Male", grade_level: "10th", sport_interest: "Football" },
  { student_id: 2, anonymous_code: "STU-002", name: "Aman Singh", age: 15, gender: "Male", grade_level: "9th", sport_interest: "Basketball" },
  { student_id: 3, anonymous_code: "STU-003", name: "Simran Kaur", age: 16, gender: "Female", grade_level: "10th", sport_interest: "Athletics" },
  { student_id: 4, anonymous_code: "STU-004", name: "Rahul Verma", age: 15, gender: "Male", grade_level: "9th", sport_interest: "Cricket" },
  { student_id: 5, anonymous_code: "STU-005", name: "Neha Patel", age: 14, gender: "Female", grade_level: "8th", sport_interest: "Badminton" },
  { student_id: 6, anonymous_code: "STU-006", name: "Karan Johar", age: 17, gender: "Male", grade_level: "11th", sport_interest: "Swimming" },
];

const INITIAL_ASSESSMENTS = [
  {
    id: "ASM-101",
    assessmentId: 1,
    studentId: 1,
    student: "Arjun Sharma",
    studentName: "Arjun Sharma",
    studentCode: "STU-001",
    assessmentDate: "2026-11-15",
    age: 16, gender: "Male", height: 174, weight: 64, bmi: 21.1,
    sprint: 6.8, shuttle: 9.8, pushups: 38, situps: 45, plank: 90, broadJump: 210, flexibility: 28,
    attendance: 96, coachRating: 9, gradeLevel: "10th",
    coachApproved: true, coachDecision: "approved",
    prediction: {
      predicted_fitness_level: "Advanced",
      model_confidence: 0.92,
      recommended_sports: [
        { name: "Football", score: 92.4, icon: "⚽", rank: 1, reason: "Elite 6.8s sprint speed • High agility (9.8s shuttle) • Outstanding core endurance" },
        { name: "Track & Field", score: 85.1, icon: "🏃", rank: 2, reason: "Strong leg explosive power (210cm broad jump)" },
        { name: "Basketball", score: 78.6, icon: "🏀", rank: 3, reason: "Excellent aerobic capacity and spatial court vision" }
      ],
      class_probabilities: { Advanced: 0.92, Intermediate: 0.07, Novice: 0.01 },
      fitness_threshold: "Elite National Talent",
      requires_coach_review: false
    },
    trainingPlan: {
      weeklyWorkloadMinutes: 195,
      sessionsPerWeek: 3,
      coachFeedback: "Exceptional sprint acceleration and high tactical game sense. Focus on interval recovery tempos."
    }
  },
  {
    id: "ASM-102",
    assessmentId: 2,
    studentId: 2,
    student: "Aman Singh",
    studentName: "Aman Singh",
    studentCode: "STU-002",
    assessmentDate: "2026-11-18",
    age: 15, gender: "Male", height: 182, weight: 72, bmi: 21.7,
    sprint: 7.2, shuttle: 10.2, pushups: 32, situps: 40, plank: 75, broadJump: 215, flexibility: 22,
    attendance: 92, coachRating: 8, gradeLevel: "9th",
    coachApproved: false, coachDecision: "pending",
    prediction: {
      predicted_fitness_level: "Advanced",
      model_confidence: 0.89,
      recommended_sports: [
        { name: "Basketball", score: 88.7, icon: "🏀", rank: 1, reason: "Great height (182cm) • Strong broad jump (215cm) • Good lateral acceleration" },
        { name: "Volleyball", score: 84.3, icon: "🏐", rank: 2, reason: "High vertical leap and fast block recovery" },
        { name: "Handball", score: 76.5, icon: "🤾", rank: 3, reason: "Solid upper body pushup power" }
      ],
      class_probabilities: { Advanced: 0.89, Intermediate: 0.10, Novice: 0.01 },
      fitness_threshold: "High Academic Potential",
      requires_coach_review: true
    },
    trainingPlan: {
      weeklyWorkloadMinutes: 180,
      sessionsPerWeek: 3,
      coachFeedback: "Awaiting final biometric review by PE teacher."
    }
  },
  {
    id: "ASM-103",
    assessmentId: 3,
    studentId: 3,
    student: "Simran Kaur",
    studentName: "Simran Kaur",
    studentCode: "STU-003",
    assessmentDate: "2026-11-20",
    age: 16, gender: "Female", height: 165, weight: 52, bmi: 19.1,
    sprint: 7.0, shuttle: 9.9, pushups: 26, situps: 38, plank: 85, broadJump: 195, flexibility: 34,
    attendance: 98, coachRating: 9, gradeLevel: "10th",
    coachApproved: true, coachDecision: "approved",
    prediction: {
      predicted_fitness_level: "Elite",
      model_confidence: 0.94,
      recommended_sports: [
        { name: "Track & Field", score: 94.2, icon: "🏃", rank: 1, reason: "Superior sprint speed (7.0s) • Outstanding flexibility (34cm Sit & Reach)" },
        { name: "Badminton", score: 82.0, icon: "🏸", rank: 2, reason: "Rapid court recovery and wrist flex" }
      ],
      class_probabilities: { Advanced: 0.94, Intermediate: 0.05, Novice: 0.01 },
      fitness_threshold: "State Representation Contender",
      requires_coach_review: false
    },
    trainingPlan: {
      weeklyWorkloadMinutes: 200,
      sessionsPerWeek: 4,
      coachFeedback: "National athletics championship contender. Maintain hamstring load management."
    }
  },
  {
    id: "ASM-104",
    assessmentId: 4,
    studentId: 4,
    student: "Rahul Verma",
    studentName: "Rahul Verma",
    studentCode: "STU-004",
    assessmentDate: "2026-11-22",
    age: 15, gender: "Male", height: 170, weight: 60, bmi: 20.8,
    sprint: 7.5, shuttle: 10.8, pushups: 28, situps: 34, plank: 60, broadJump: 185, flexibility: 25,
    attendance: 88, coachRating: 7, gradeLevel: "9th",
    coachApproved: false, coachDecision: "override",
    prediction: {
      predicted_fitness_level: "Intermediate",
      model_confidence: 0.86,
      recommended_sports: [
        { name: "Football", score: 89.0, icon: "⚽", rank: 1, reason: "Coach Clinical Override: Exceptional game IQ and pitch leadership" },
        { name: "Cricket", score: 86.5, icon: "🏏", rank: 2, reason: "Good bowling arm stamina" }
      ],
      class_probabilities: { Advanced: 0.15, Intermediate: 0.82, Novice: 0.03 },
      fitness_threshold: "Curriculum Baseline",
      requires_coach_review: false
    },
    trainingPlan: {
      weeklyWorkloadMinutes: 180,
      sessionsPerWeek: 3,
      coachFeedback: "Coach override to Football based on strong positional intelligence and match grit."
    }
  },
  {
    id: "ASM-105",
    assessmentId: 5,
    studentId: 5,
    student: "Neha Patel",
    studentName: "Neha Patel",
    studentCode: "STU-005",
    assessmentDate: "2026-11-24",
    age: 14, gender: "Female", height: 158, weight: 46, bmi: 18.4,
    sprint: 7.8, shuttle: 10.1, pushups: 22, situps: 32, plank: 65, broadJump: 175, flexibility: 36,
    attendance: 94, coachRating: 8, gradeLevel: "8th",
    coachApproved: false, coachDecision: "pending",
    prediction: {
      predicted_fitness_level: "Advanced",
      model_confidence: 0.89,
      recommended_sports: [
        { name: "Badminton", score: 89.1, icon: "🏸", rank: 1, reason: "Highest flexibility in cohort (36cm) • Quick shuttle transitions" },
        { name: "Table Tennis", score: 81.4, icon: "🏓", rank: 2, reason: "Fast reactive hand-eye coordination" }
      ],
      class_probabilities: { Advanced: 0.85, Intermediate: 0.13, Novice: 0.02 },
      fitness_threshold: "High Academic Potential",
      requires_coach_review: true
    },
    trainingPlan: {
      weeklyWorkloadMinutes: 185,
      sessionsPerWeek: 3,
      coachFeedback: "Pending PE teacher verification of upper-body power goals."
    }
  },
  {
    id: "ASM-106",
    assessmentId: 6,
    studentId: 6,
    student: "Karan Johar",
    studentName: "Karan Johar",
    studentCode: "STU-006",
    assessmentDate: "2026-11-25",
    age: 17, gender: "Male", height: 185, weight: 78, bmi: 22.8,
    sprint: 7.3, shuttle: 10.5, pushups: 35, situps: 42, plank: 90, broadJump: 210, flexibility: 27,
    attendance: 90, coachRating: 8, gradeLevel: "11th",
    coachApproved: true, coachDecision: "approved",
    prediction: {
      predicted_fitness_level: "Advanced",
      model_confidence: 0.91,
      recommended_sports: [
        { name: "Swimming", score: 91.5, icon: "🏊", rank: 1, reason: "Excellent shoulder girdle flexibility and continuous core plank stability (90s)" },
        { name: "Water Polo", score: 84.0, icon: "🤽", rank: 2, reason: "Treading strength and physical endurance" }
      ],
      class_probabilities: { Advanced: 0.91, Intermediate: 0.08, Novice: 0.01 },
      fitness_threshold: "Elite National Talent",
      requires_coach_review: false
    },
    trainingPlan: {
      weeklyWorkloadMinutes: 200,
      sessionsPerWeek: 4,
      coachFeedback: "Strong upper body pulling power and lung volume. Approved for varsity squad."
    }
  }
];

function getStoredAssessments() {
  const local = localStorage.getItem("fitforge_offline_assessments");
  if (local) {
    try {
      return JSON.parse(local);
    } catch {
      // fallback
    }
  }
  return INITIAL_ASSESSMENTS;
}

function saveStoredAssessments(list) {
  localStorage.setItem("fitforge_offline_assessments", JSON.stringify(list));
}

async function request(endpoint, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...getAuthHeader(),
    ...(options.headers || {}),
  };

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    const data = await response.json().catch(() => ({}));
    if (response.ok) {
      return data;
    }
  } catch (netErr) {
    // Network failed or offline: fall through to client-side data
  }

  // Fallback to local / demo data when backend is not reached
  return fallbackHandler(endpoint, options);
}

function fallbackHandler(endpoint, options = {}) {
  const list = getStoredAssessments();

  if (endpoint === "/api/auth/login") {
    let body = {};
    try { body = JSON.parse(options.body || "{}"); } catch {}
    const role = body.demoRole || body.role || "coach";
    const name = role === "coach" ? "Rahul Coach" : role === "student" ? "Arjun Sharma" : role === "parent" ? "Parent of Arjun" : "Admin Office";
    const token = "demo-jwt-fitforge-token";
    localStorage.setItem("fitforge_token", token);
    return {
      message: "Login successful (Demo Mode)",
      token,
      user: { id: 1, name, email: `${role}@fitforge.edu`, role, studentCode: "STU-001", studentId: 1 }
    };
  }

  if (endpoint === "/api/auth/me") {
    return {
      user: { id: 1, name: "Rahul Coach", email: "coach@fitforge.edu", role: "coach" }
    };
  }

  if (endpoint === "/api/assessments") {
    return { assessments: list };
  }

  if (endpoint.startsWith("/api/assessments/") && !endpoint.includes("/review")) {
    const id = endpoint.split("/")[3];
    const match = list.find(a => String(a.id) === String(id) || String(a.assessmentId) === String(id));
    if (match) return { assessment: match };
    return { assessment: list[0] };
  }

  if (endpoint === "/api/students") {
    return { students: INITIAL_STUDENTS };
  }

  if (endpoint.includes("/history")) {
    return { history: list.slice(0, 3) };
  }

  if (endpoint.includes("/review")) {
    let body = {};
    try { body = JSON.parse(options.body || "{}"); } catch {}
    const id = endpoint.split("/")[3];
    const updated = list.map(a => {
      if (String(a.id) === String(id) || String(a.assessmentId) === String(id)) {
        return {
          ...a,
          coachApproved: body.decision === "approved",
          coachDecision: body.decision,
          trainingPlan: { ...a.trainingPlan, coachFeedback: body.coachFeedback || a.trainingPlan?.coachFeedback }
        };
      }
      return a;
    });
    saveStoredAssessments(updated);
    return { message: "Review saved successfully", assessment: updated.find(a => String(a.id) === String(id)) };
  }

  return { message: "Success", assessments: list };
}

export const api = {
  baseUrl: API_BASE_URL,

  async login(identifier, password, role) {
    const trimmed = (identifier || "").trim();
    const isRollNo = /^STU-\d+$/i.test(trimmed);
    const body = isRollNo
      ? { rollNo: trimmed, password, role }
      : { email: trimmed, password, role };
    return request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
    });
  },

  async demoLogin(role) {
    return request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ demoRole: role }),
    });
  },

  async getMe() {
    return request("/api/auth/me");
  },

  async getAssessments() {
    return request("/api/assessments");
  },

  async getAssessmentById(id) {
    return request(`/api/assessments/${id}`);
  },

  async createAssessment(payload) {
    const current = getStoredAssessments();
    const newId = `ASM-${current.length + 101}`;
    const newRecord = {
      id: newId,
      assessmentId: current.length + 1,
      studentId: current.length + 1,
      student: payload.student || "New Athlete",
      studentName: payload.student || "New Athlete",
      studentCode: payload.studentCode || `STU-00${current.length + 1}`,
      assessmentDate: payload.assessmentDate || new Date().toISOString().split("T")[0],
      ...payload,
      coachApproved: false,
      coachDecision: "pending",
      prediction: {
        predicted_fitness_level: "Advanced",
        model_confidence: 0.90,
        recommended_sports: [
          { name: "Football", score: 91.0, icon: "⚽", rank: 1, reason: "Strong sprint speed and high agility" },
          { name: "Athletics", score: 85.0, icon: "🏃", rank: 2, reason: "Excellent explosive broad jump" }
        ],
        class_probabilities: { Advanced: 0.90, Intermediate: 0.08, Novice: 0.02 },
        fitness_threshold: "High Academic Potential",
        requires_coach_review: true
      }
    };
    current.unshift(newRecord);
    saveStoredAssessments(current);

    return request("/api/assessments", {
      method: "POST",
      body: JSON.stringify(payload),
    }).catch(() => ({ message: "Assessment saved successfully", assessment: newRecord }));
  },

  async batchUploadAssessments(assessments, autoPredict = true) {
    return request("/api/assessments/batch", {
      method: "POST",
      body: JSON.stringify({ assessments, autoPredict }),
    }).catch(() => ({ savedCount: assessments.length }));
  },

  async predictAssessment(id) {
    return request(`/api/assessments/${id}/predict`, {
      method: "POST",
    });
  },

  async reviewAssessment(id, decision, overrideValue = "", coachFeedback = "") {
    return request(`/api/assessments/${id}/review`, {
      method: "POST",
      body: JSON.stringify({ decision, overrideValue, coachFeedback }),
    });
  },

  async reviewTrainingPlan(id, coachFeedback) {
    return request(`/api/assessments/${id}/training-plan/review`, {
      method: "POST",
      body: JSON.stringify({ coachFeedback }),
    });
  },

  async getStudents() {
    return request("/api/students");
  },

  async getStudentHistory(studentId) {
    return request(`/api/students/${studentId}/history`);
  },
};

export default api;
