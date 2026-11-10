import { useEffect, useState } from "react";
import api from "../services/api";
import FitnessRadarChart from "../components/FitnessRadarChart";

export function StudentDashboard({ user, assessment: propAssessment }) {
  const [students, setStudents] = useState([]);
  const [selectedStudentCode, setSelectedStudentCode] = useState("");
  const [allAssessments, setAllAssessments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Check if account is bound to a specific student Roll No
  const isStrictStudent = Boolean(user?.studentCode);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [studentsRes, assessmentsRes] = await Promise.all([
          api.getStudents().catch(() => ({ students: [] })),
          api.getAssessments().catch(() => ({ assessments: [] })),
        ]);

        const studentList = studentsRes?.students || [];
        const assessmentList = assessmentsRes?.assessments || [];

        setStudents(studentList);
        setAllAssessments(assessmentList);

        // If user logged in via Roll No, lock to their code!
        if (user?.studentCode) {
          setSelectedStudentCode(user.studentCode);
        } else if (propAssessment?.studentCode) {
          setSelectedStudentCode(propAssessment.studentCode);
        } else if (studentList.length > 0) {
          const matched = studentList.find(
            (s) => s.name?.toLowerCase() === user?.name?.toLowerCase() || s.anonymous_code === user?.studentCode
          );
          setSelectedStudentCode(matched ? matched.anonymous_code : studentList[0].anonymous_code);
        } else if (assessmentList.length > 0) {
          setSelectedStudentCode(assessmentList[0].studentCode || assessmentList[0].student);
        }
      } catch (err) {
        console.error("Failed to load student portal data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, propAssessment]);

  // Current selected student profile
  const currentStudent = students.find((s) => s.anonymous_code === selectedStudentCode) || {
    name: selectedStudentCode || "Student",
    anonymous_code: selectedStudentCode || "STU-001",
  };

  // Filter assessments strictly for this student
  const studentAssessments = allAssessments
    .filter((a) => {
      if (!selectedStudentCode) return false;
      return (
        a.studentCode === selectedStudentCode ||
        a.student?.includes(selectedStudentCode) ||
        (currentStudent.name && a.student?.includes(currentStudent.name))
      );
    })
    .sort((a, b) => new Date(a.assessmentDate || a.createdAt || 0) - new Date(b.assessmentDate || b.createdAt || 0));

  // Latest assessment for this student
  const latestAssessment = studentAssessments.length > 0 ? studentAssessments[studentAssessments.length - 1] : null;

  const isApproved = latestAssessment?.coachApproved === true;
  const isOverride = latestAssessment?.coachDecision === "override";
  const isReviewed = isApproved || isOverride;

  const topSport = latestAssessment?.prediction?.recommended_sports?.[0];
  const finalSportName = isOverride
    ? latestAssessment.coachOverrideValue || "Cricket"
    : topSport?.name || latestAssessment?.prediction?.recommended_sport || "Athletics";

  return (
    <div className="assessment-page">
      {/* ATHLETIC HEADER BANNER */}
      <div className="assessment-header-banner">
        <div className="header-meta">
          <div className="header-badge">🎓 Student Athlete Profile</div>
          <span style={{ fontSize: "12px", color: "#94a3b8" }}>Khelo India &bull; National Physical Fitness Standard</span>
        </div>

        <div className="header-content">
          <h1>Student Fitness &amp; Sports Dossier</h1>
          <p>
            Review your physical capability testing metrics, AI-driven sport suitability matches, and coach feedback.
          </p>
        </div>
      </div>

      {/* STUDENT IDENTITY SECTION */}
      <section
        style={{
          background: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: "14px",
          padding: "16px 20px",
          marginBottom: "20px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <span style={{ fontSize: "28px" }}>🎓</span>
          <div>
            <strong style={{ color: "#0f172a", fontSize: "15px" }}>
              Athlete: {currentStudent.name}
            </strong>
            <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#64748b" }}>
              Student Roll No: <span style={{ color: "#2563eb", fontWeight: 700 }}>{currentStudent.anonymous_code}</span> &bull; {currentStudent.grade_level || "10th Grade"}
            </p>
          </div>
        </div>

        {!isStrictStudent && (
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ fontSize: "12px", color: "#64748b" }}>Switch Student (Demo Preview):</span>
            <select
              value={selectedStudentCode}
              onChange={(e) => setSelectedStudentCode(e.target.value)}
              style={{
                padding: "8px 14px",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                background: "#f8fafc",
                fontSize: "13px",
                fontWeight: "600",
                color: "#1e293b",
                cursor: "pointer",
              }}
            >
              {students.map((s) => (
                <option key={s.anonymous_code} value={s.anonymous_code}>
                  {s.anonymous_code} — {s.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </section>

      {loading && (
        <section className="recommendation-card" style={{ textAlign: "center", padding: "40px" }}>
          <p>Loading your student profile and assessment history...</p>
        </section>
      )}

      {!loading && !latestAssessment && (
        <section className="recommendation-card" style={{ textAlign: "center", padding: "40px" }}>
          <h2>No Assessments on Record for {currentStudent.name}</h2>
          <p className="section-description">
            Your physical education coach has not conducted an assessment for this student profile yet.
          </p>
        </section>
      )}

      {!loading && latestAssessment && (
        <>
          {/* STUDENT SUMMARY */}
          <section className="recommendation-card student-summary" style={{ display: "flex", alignItems: "center", gap: "20px" }}>
            <div className="student-avatar large" style={{
              width: "72px",
              height: "72px",
              borderRadius: "18px",
              background: "linear-gradient(135deg, #2563eb, #06b6d4)",
              color: "#fff",
              fontSize: "28px",
              fontWeight: "800",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 4px 14px rgba(37,99,235,0.3)"
            }}>
              {(currentStudent.name || "S").charAt(0).toUpperCase()}
            </div>
            <div>
              <span style={{ fontSize: "11px", fontWeight: "700", textTransform: "uppercase", color: "#64748b" }}>Athlete Profile</span>
              <h2 style={{ fontSize: "22px", margin: "2px 0 6px" }}>{currentStudent.name} <span style={{ color: "#2563eb" }}>({currentStudent.anonymous_code})</span></h2>
              <p style={{ fontSize: "13px", color: "#64748b" }}>
                Age: <strong>{latestAssessment.age || currentStudent.age || "--"} yrs</strong> &nbsp;|&nbsp;
                Gender: <strong>{latestAssessment.gender || currentStudent.gender || "--"}</strong> &nbsp;|&nbsp;
                Total Assessments: <strong>{studentAssessments.length} on record</strong>
              </p>
            </div>
          </section>

          {/* COACH REVIEW STATUS */}
          <section className="recommendation-card">
            <div className="card-title">
              <div>
                <h2>🏆 Sport Recommendation &amp; Coach Certification</h2>
                <p>Status of your AI assessment after PE coaching staff review.</p>
              </div>
              <span
                className={`status-pill ${
                  isApproved ? "status-approved" : isOverride ? "status-override" : "status-pending"
                }`}
              >
                {isApproved ? "✓ Coach Approved" : isOverride ? "✍️ Coach Override" : "⏳ Pending Coach Review"}
              </span>
            </div>

            {isApproved && (
              <div
                style={{
                  background: "#f0fdf4",
                  border: "1px solid #86efac",
                  borderRadius: "12px",
                  padding: "18px 22px",
                  marginTop: "12px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                  <span style={{ fontSize: "40px" }}>{topSport?.icon || "🏅"}</span>
                  <div>
                    <h3 style={{ margin: "0 0 4px", color: "#166534", fontSize: "19px" }}>
                      Certified Sport Placement: {finalSportName}
                    </h3>
                    <p style={{ margin: 0, fontSize: "13px", color: "#15803d", lineHeight: 1.5 }}>
                      ✓ Coach Rahul reviewed and confirmed your AI recommendation (Match: {topSport?.score || 75}%). Your athletic indicators show strong natural aptitude for {finalSportName}.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {isOverride && (
              <div
                style={{
                  background: "#fff7ed",
                  border: "1px solid #fb923c",
                  borderRadius: "12px",
                  padding: "18px 22px",
                  marginTop: "12px",
                }}
              >
                <div style={{ display: "flex", alignItems: "flex-start", gap: "16px" }}>
                  <span style={{ fontSize: "40px" }}>✍️</span>
                  <div>
                    <h3 style={{ margin: "0 0 4px", color: "#9a3412", fontSize: "19px" }}>
                      Coach Prescribed Sport: {finalSportName}
                    </h3>
                    <p style={{ margin: "0 0 6px", fontSize: "13px", color: "#7c2d12" }}>
                      <strong>Coach Note:</strong> Coach Rahul exercised professional override over AI recommendation ({topSport?.name || "Athletics"}):
                    </p>
                    <blockquote
                      style={{
                        margin: "6px 0 0",
                        padding: "10px 14px",
                        background: "#fed7aa",
                        borderRadius: "8px",
                        fontSize: "13px",
                        color: "#7c2d12",
                        fontStyle: "italic",
                      }}
                    >
                      &quot;{latestAssessment.coachFeedback || "Coach determined this sport best matches the student's athletic traits."}&quot;
                    </blockquote>
                  </div>
                </div>
              </div>
            )}

            {!isReviewed && (
              <div
                style={{
                  background: "#fefce8",
                  border: "1px solid #fde047",
                  borderRadius: "12px",
                  padding: "18px 22px",
                  marginTop: "12px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                  <span style={{ fontSize: "32px" }}>⏳</span>
                  <div>
                    <h3 style={{ margin: "0 0 4px", color: "#854d0e", fontSize: "17px" }}>
                      Recommendation Pending Coach Review
                    </h3>
                    <p style={{ margin: 0, fontSize: "13px", color: "#a16207" }}>
                      Your fitness test from {latestAssessment.assessmentDate || "recent session"} has been recorded. Your coach will review and approve your sport placement soon.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Test Metrics Summary Grid */}
            <div style={{ marginTop: "22px" }}>
              <h4 style={{ margin: "0 0 12px", color: "#0f172a", fontSize: "14px", fontWeight: "700" }}>
                Latest Recorded Fitness Battery Metrics ({latestAssessment.assessmentDate || "Recent"}):
              </h4>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
                  gap: "12px",
                }}
              >
                <div style={{ background: "#f8fafc", padding: "12px", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                  <span style={{ fontSize: "11px", color: "#64748b", fontWeight: "600" }}>⚡ 50m Sprint</span>
                  <div style={{ fontSize: "18px", fontWeight: "800", color: "#0f172a", marginTop: "2px" }}>{latestAssessment.sprint}s</div>
                </div>
                <div style={{ background: "#f8fafc", padding: "12px", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                  <span style={{ fontSize: "11px", color: "#64748b", fontWeight: "600" }}>🔄 Shuttle Run</span>
                  <div style={{ fontSize: "18px", fontWeight: "800", color: "#0f172a", marginTop: "2px" }}>{latestAssessment.shuttle}s</div>
                </div>
                <div style={{ background: "#f8fafc", padding: "12px", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                  <span style={{ fontSize: "11px", color: "#64748b", fontWeight: "600" }}>🦘 Broad Jump</span>
                  <div style={{ fontSize: "18px", fontWeight: "800", color: "#0f172a", marginTop: "2px" }}>{latestAssessment.broadJump} cm</div>
                </div>
                <div style={{ background: "#f8fafc", padding: "12px", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                  <span style={{ fontSize: "11px", color: "#64748b", fontWeight: "600" }}>🧘 Plank Time</span>
                  <div style={{ fontSize: "18px", fontWeight: "800", color: "#0f172a", marginTop: "2px" }}>{latestAssessment.plank}s</div>
                </div>
                <div style={{ background: "#f8fafc", padding: "12px", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                  <span style={{ fontSize: "11px", color: "#64748b", fontWeight: "600" }}>💪 Push-ups</span>
                  <div style={{ fontSize: "18px", fontWeight: "800", color: "#0f172a", marginTop: "2px" }}>{latestAssessment.pushups} reps</div>
                </div>
                <div style={{ background: "#f8fafc", padding: "12px", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                  <span style={{ fontSize: "11px", color: "#64748b", fontWeight: "600" }}>🏋️ Sit-ups</span>
                  <div style={{ fontSize: "18px", fontWeight: "800", color: "#0f172a", marginTop: "2px" }}>{latestAssessment.situps} reps</div>
                </div>
                <div style={{ background: "#f8fafc", padding: "12px", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                  <span style={{ fontSize: "11px", color: "#64748b", fontWeight: "600" }}>🤸 Flexibility</span>
                  <div style={{ fontSize: "18px", fontWeight: "800", color: "#0f172a", marginTop: "2px" }}>{latestAssessment.flexibility} cm</div>
                </div>
                <div style={{ background: "#f8fafc", padding: "12px", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                  <span style={{ fontSize: "11px", color: "#64748b", fontWeight: "600" }}>📏 Calculated BMI</span>
                  <div style={{ fontSize: "18px", fontWeight: "800", color: "#0f172a", marginTop: "2px" }}>{latestAssessment.bmi || "--"}</div>
                </div>
              </div>
            </div>
          </section>

          {/* ATHLETIC RADAR POLYGON */}
          <section className="recommendation-card">
            <h2>📊 Your Athletic Performance Polygon</h2>
            <p className="section-description">
              Six-axis fitness polygon showing your balance across Speed, Agility, Strength, Core, Power, and Mobility.
            </p>
            <FitnessRadarChart assessment={latestAssessment} size={320} />
          </section>

          {/* LONGITUDINAL HISTORY FOR THIS STUDENT ONLY */}
          <section className="recommendation-card">
            <h2>📈 Your Assessment History &amp; Progress</h2>
            <p className="section-description">
              Tracking your fitness journey across {studentAssessments.length} assessment session{studentAssessments.length > 1 ? "s" : ""} on record.
            </p>

            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "12px", fontSize: "13px" }}>
                <thead>
                  <tr style={{ background: "#f1f5f9", textAlign: "left", borderBottom: "2px solid #cbd5e1" }}>
                    <th style={{ padding: "10px 12px" }}>Test Date</th>
                    <th style={{ padding: "10px 12px" }}>Sprint (50m)</th>
                    <th style={{ padding: "10px 12px" }}>Broad Jump</th>
                    <th style={{ padding: "10px 12px" }}>Shuttle Run</th>
                    <th style={{ padding: "10px 12px" }}>Plank</th>
                    <th style={{ padding: "10px 12px" }}>Fitness Level</th>
                    <th style={{ padding: "10px 12px" }}>Sport Match</th>
                    <th style={{ padding: "10px 12px" }}>Coach Status</th>
                  </tr>
                </thead>
                <tbody>
                  {studentAssessments.map((a, idx) => {
                    const rowSport = a.prediction?.recommended_sports?.[0];
                    const isLatestRow = idx === studentAssessments.length - 1;
                    return (
                      <tr
                        key={a.id}
                        style={{
                          borderBottom: "1px solid #e2e8f0",
                          background: isLatestRow ? "#eff6ff" : idx % 2 === 0 ? "#fff" : "#f8fafc",
                        }}
                      >
                        <td style={{ padding: "10px 12px", fontWeight: 600 }}>
                          {a.assessmentDate || a.createdAt ? new Date(a.assessmentDate || a.createdAt).toLocaleDateString() : "Session " + (idx + 1)}
                          {isLatestRow && (
                            <span style={{ marginLeft: "6px", fontSize: "10px", background: "#2563eb", color: "#fff", padding: "1px 6px", borderRadius: "10px" }}>
                              Latest
                            </span>
                          )}
                        </td>
                        <td style={{ padding: "10px 12px" }}>{a.sprint}s</td>
                        <td style={{ padding: "10px 12px" }}>{a.broadJump} cm</td>
                        <td style={{ padding: "10px 12px" }}>{a.shuttle}s</td>
                        <td style={{ padding: "10px 12px" }}>{a.plank}s</td>
                        <td style={{ padding: "10px 12px" }}>{a.prediction?.predicted_fitness_level || "—"}</td>
                        <td style={{ padding: "10px 12px" }}>
                          {a.coachDecision === "override"
                            ? `✍️ ${a.coachOverrideValue}`
                            : `${rowSport?.name || "Athletics"} (${rowSport?.score || 70}%)`}
                        </td>
                        <td style={{ padding: "10px 12px" }}>
                          <span
                            className={`status-pill ${
                              a.coachApproved ? "status-approved" : a.coachDecision === "override" ? "status-override" : "status-pending"
                            }`}
                          >
                            {a.coachApproved ? "✓ Approved" : a.coachDecision === "override" ? "✍️ Override" : "⏳ Pending"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default StudentDashboard;
