const API_BASE_URL = import.meta.env.VITE_API_BASE_URL !== undefined
  ? import.meta.env.VITE_API_BASE_URL
  : "http://localhost:5000";

function getAuthHeader() {
  const token = localStorage.getItem("fitforge_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request(endpoint, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...getAuthHeader(),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }
  return data;
}

export const api = {
  baseUrl: API_BASE_URL,

  async login(identifier, password, role) {
    // Backend reads `email` OR `rollNo` field — send the right one
    // Roll numbers match pattern STU-001, STU-002, etc.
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
    return request("/api/assessments", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async batchUploadAssessments(assessments, autoPredict = true) {
    return request("/api/assessments/batch", {
      method: "POST",
      body: JSON.stringify({ assessments, autoPredict }),
    });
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
