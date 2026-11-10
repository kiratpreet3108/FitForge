import { useEffect, useState } from "react";
import api from "../services/api";
import FitnessRadarChart from "../components/FitnessRadarChart";

export function ParentDashboard({ user, assessment: propAssessment }) {
  const [students, setStudents] = useState([]);
  const [selectedStudentCode, setSelectedStudentCode] = useState("");
  const [allAssessments, setAllAssessments] = useState([]);
  const [loading, setLoading] = useState(true);

  const isStrictParent = Boolean(user?.studentCode);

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

        if (user?.studentCode) {
          setSelectedStudentCode(user.studentCode);
        } else if (propAssessment?.studentCode) {
          setSelectedStudentCode(propAssessment.studentCode);
        } else if (studentList.length > 0) {
          setSelectedStudentCode(studentList[0].anonymous_code);
        }
      } catch (err) {
        console.error("Failed to load parent portal data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, propAssessment]);

  const currentStudent = students.find((s) => s.anonymous_code === selectedStudentCode) || {
    name: selectedStudentCode || "Child",
    anonymous_code: selectedStudentCode || "STU-001",
  };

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
      {/* PARENT HEADER BANNER */}
      <div className="assessment-header-banner">
        <div className="header-meta">
          <div className="header-badge" style={{ background: "rgba(245, 158, 11, 0.2)", color: "#fbbf24", borderColor: "rgba(245, 158, 11, 0.3)" }}>
            👨‍👩‍👧 Parent &amp; Guardian Portal
          </div>
          <span style={{ fontSize: "12px", color: "#94a3b8" }}>Health &amp; Athletic Developmental Guidance</span>
        </div>

        <div className="header-content">
          <h1>Child Sports &amp; Physical Guidance</h1>
          <p>
            Review your child&apos;s physical fitness evaluation, AI talent recommendations, and verified coaching feedback.
          </p>
        </div>
      </div>

      {/* CHILD IDENTITY SECTION */}
      <section
        style={{
          background: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: "14px",
          padding: "16px 24px",
          marginBottom: "20px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <span style={{ fontSize: "28px" }}>👨‍👩‍👦</span>
          <div>
            <strong style={{ color: "#0f172a", fontSize: "15px" }}>
              {isStrictParent ? `Your Child: ${currentStudent.name}` : "Select Child:"}
            </strong>
            <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#64748b" }}>
              {isStrictParent
                ? <>Roll No: <span style={{ color: "#d97706", fontWeight: 700 }}>{currentStudent.anonymous_code}</span> · Parent Portal (Locked to Your Child)</>
                : "Switch student profile to view their coach-verified athletic recommendations"}
            </p>
          </div>
        </div>

        {/* Only show selector in demo / coach mode; parents logged in via Roll No see only their child */}
        {!isStrictParent && (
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
        )}
      </section>

      {loading && (
        <section className="recommendation-card" style={{ textAlign: "center", padding: "40px" }}>
          <p>Loading child assessment data...</p>
        </section>
      )}

      {!loading && !latestAssessment && (
        <section className="recommendation-card" style={{ textAlign: "center", padding: "40px" }}>
          <h2>No Assessments on Record for {currentStudent.name}</h2>
          <p className="section-description">
            Your child does not have any recorded fitness assessments from this semester yet.
          </p>
        </section>
      )}

      {!loading && latestAssessment && (
        <>
          {/* CHILD SUMMARY */}
          <section className="recommendation-card student-summary" style={{ display: "flex", alignItems: "center", gap: "20px" }}>
            <div className="student-avatar large" style={{
              width: "72px",
              height: "72px",
              borderRadius: "18px",
              background: "linear-gradient(135deg, #f59e0b, #d97706)",
              color: "#fff",
              fontSize: "28px",
              fontWeight: "800",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 4px 14px rgba(245, 158, 11, 0.3)"
            }}>
              {(currentStudent.name || "C").charAt(0).toUpperCase()}
            </div>
            <div>
              <span style={{ fontSize: "11px", fontWeight: "700", textTransform: "uppercase", color: "#64748b" }}>Child Profile</span>
              <h2 style={{ fontSize: "22px", margin: "2px 0 6px" }}>{currentStudent.name} <span style={{ color: "#d97706" }}>({currentStudent.anonymous_code})</span></h2>
              <p style={{ fontSize: "13px", color: "#64748b" }}>
                Age: <strong>{latestAssessment.age || currentStudent.age || "--"} yrs</strong> &nbsp;|&nbsp;
                Assessment Date: <strong>{latestAssessment.assessmentDate || "Recent"}</strong> &nbsp;|&nbsp;
                Sessions on record: <strong>{studentAssessments.length} total</strong>
              </p>
            </div>
          </section>

          {/* COACH VERIFIED RECOMMENDATION */}
          <section className="recommendation-card">
            <div className="card-title">
              <div>
                <h2>🏆 Official PE Coach Recommendation</h2>
                <p>Reviewed and signed off by Coach Rahul.</p>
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
                      Recommended Sport: {finalSportName}
                    </h3>
                    <p style={{ margin: 0, fontSize: "13px", color: "#15803d", lineHeight: 1.5 }}>
                      Coach Rahul reviewed your child&apos;s physical testing battery and confirmed {finalSportName} as their primary sports talent match.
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
                      <strong>Coach Note:</strong> Coach Rahul exercised educational judgment over the automated model:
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
                      &quot;{latestAssessment.coachFeedback || "Coach recommended this sport based on classroom observation and athlete development."}&quot;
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
                      Evaluation Awaiting Coach Review
                    </h3>
                    <p style={{ margin: 0, fontSize: "13px", color: "#a16207" }}>
                      Your child&apos;s tests from {latestAssessment.assessmentDate || "recent session"} have been recorded. Once Coach Rahul validates the recommendation, the full certified report will appear here.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* ATHLETIC RADAR POLYGON */}
          <section className="recommendation-card">
            <h2>📊 Child&apos;s Athletic Profile Radar</h2>
            <p className="section-description">
              Six-axis physical capability polygon showing your child&apos;s balance across Speed, Agility, Muscular Strength, Core, Explosive Power, and Mobility.
            </p>
            <FitnessRadarChart assessment={latestAssessment} size={320} />
          </section>

          {/* PARENT GUIDANCE & HEALTH TIPS */}
          <section className="recommendation-card">
            <h2>💡 Parental Fitness &amp; Nutrition Guidance</h2>
            <p className="section-description">
              Actionable recommendations from the Physical Education Department to support your child&apos;s development:
            </p>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "16px", marginTop: "14px" }}>
              <div style={{ background: "#f8fafc", padding: "16px", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                <span style={{ fontSize: "24px" }}>💧</span>
                <strong style={{ display: "block", margin: "6px 0 4px", color: "#0f172a" }}>Hydration &amp; Recovery</strong>
                <p style={{ fontSize: "13px", color: "#64748b", margin: 0, lineHeight: 1.5 }}>
                  Ensure 2-3 liters of water daily, especially before and after PE sessions. Active recovery and 8-9 hours of sleep are vital for muscle growth.
                </p>
              </div>

              <div style={{ background: "#f8fafc", padding: "16px", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                <span style={{ fontSize: "24px" }}>🥗</span>
                <strong style={{ display: "block", margin: "6px 0 4px", color: "#0f172a" }}>Balanced Athletic Nutrition</strong>
                <p style={{ fontSize: "13px", color: "#64748b", margin: 0, lineHeight: 1.5 }}>
                  Incorporate whole grains, lean proteins, pulses, and colorful vegetables to sustain energy for agility drills and strength development.
                </p>
              </div>

              <div style={{ background: "#f8fafc", padding: "16px", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                <span style={{ fontSize: "24px" }}>👟</span>
                <strong style={{ display: "block", margin: "6px 0 4px", color: "#0f172a" }}>Encourage Sport Exploration</strong>
                <p style={{ fontSize: "13px", color: "#64748b", margin: 0, lineHeight: 1.5 }}>
                  Support your child in playing {finalSportName} both during school sports hours and recreational weekend activities to foster confidence.
                </p>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default ParentDashboard;
