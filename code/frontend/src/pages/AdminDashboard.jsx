import { useEffect, useState } from "react";
import api from "../services/api";

export function AdminDashboard() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalAssessments: 0,
    approvedCount: 0,
    overrideCount: 0,
    pendingReviews: 0,
  });
  const [students, setStudents] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [sportDistribution, setSportDistribution] = useState({});
  const [fitnessDistribution, setFitnessDistribution] = useState({});

  useEffect(() => {
    Promise.all([
      api.getStudents().catch(() => ({ students: [] })),
      api.getAssessments().catch(() => ({ assessments: [] })),
    ]).then(([studentsRes, assessmentsRes]) => {
      const studentList = studentsRes?.students || [];
      const assessmentList = assessmentsRes?.assessments || [];

      setStudents(studentList);
      setAssessments(assessmentList);

      const approved = assessmentList.filter((a) => a.coachApproved).length;
      const overridden = assessmentList.filter((a) => a.coachDecision === "override").length;
      const pending = assessmentList.length - approved - overridden;

      setStats({
        totalStudents: studentList.length,
        totalAssessments: assessmentList.length,
        approvedCount: approved,
        overrideCount: overridden,
        pendingReviews: pending > 0 ? pending : 0,
      });

      // Compute Sport Distribution
      const sportsCount = {};
      const fitnessCount = { "High Performer": 0, "Average Performer": 0, "Developing": 0 };

      assessmentList.forEach((a) => {
        // Sport
        const topSport = a.prediction?.recommended_sports?.[0];
        const sportName = a.coachDecision === "override" && a.coachOverrideValue
          ? a.coachOverrideValue
          : topSport?.name || a.prediction?.recommended_sport || "Athletics";
        sportsCount[sportName] = (sportsCount[sportName] || 0) + 1;

        // Fitness Level
        const fLevel = a.prediction?.predicted_fitness_level || "Average Performer";
        if (fLevel.includes("High") || fLevel.includes("Excellent")) {
          fitnessCount["High Performer"] = (fitnessCount["High Performer"] || 0) + 1;
        } else if (fLevel.includes("Developing") || fLevel.includes("Low")) {
          fitnessCount["Developing"] = (fitnessCount["Developing"] || 0) + 1;
        } else {
          fitnessCount["Average Performer"] = (fitnessCount["Average Performer"] || 0) + 1;
        }
      });

      setSportDistribution(sportsCount);
      setFitnessDistribution(fitnessCount);
    });
  }, []);

  const totalAssessed = assessments.length || 1;

  return (
    <div className="assessment-page">
      {/* ADMIN HEADER BANNER */}
      <div className="assessment-header-banner">
        <div className="header-meta">
          <div className="header-badge" style={{ background: "rgba(139, 92, 246, 0.2)", color: "#c4b5fd", borderColor: "rgba(139, 92, 246, 0.3)" }}>
            ⚙️ School Administration &amp; PE Department
          </div>
          <span style={{ fontSize: "12px", color: "#94a3b8" }}>Executive Oversight &amp; Audit Trail</span>
        </div>

        <div className="header-content">
          <h1>Sports Talent Governance &amp; Analytics</h1>
          <p>
            School-wide physical education metrics, sport aptitude talent pipeline, and coaching staff review audit.
          </p>
        </div>
      </div>

      {/* STATS OVERVIEW */}
      <section className="athletic-stats-grid">
        <div className="metric-card card-cyan">
          <div className="metric-icon-wrap">👨‍🎓</div>
          <div className="metric-content">
            <span className="metric-label">Enrolled Athletes</span>
            <strong className="metric-number">{stats.totalStudents}</strong>
            <span className="metric-trend">Total Roster</span>
          </div>
        </div>

        <div className="metric-card card-emerald">
          <div className="metric-icon-wrap">⚡</div>
          <div className="metric-content">
            <span className="metric-label">Assessments Run</span>
            <strong className="metric-number">{stats.totalAssessments}</strong>
            <span className="metric-trend">Batteries Logged</span>
          </div>
        </div>

        <div className="metric-card card-amber">
          <div className="metric-icon-wrap">⏳</div>
          <div className="metric-content">
            <span className="metric-label">Pending Sign-off</span>
            <strong className="metric-number">{stats.pendingReviews}</strong>
            <span className="metric-trend text-amber">Awaiting Review</span>
          </div>
        </div>

        <div className="metric-card card-purple">
          <div className="metric-icon-wrap">✅</div>
          <div className="metric-content">
            <span className="metric-label">Coach Validated</span>
            <strong className="metric-number">{stats.approvedCount + stats.overrideCount}</strong>
            <span className="metric-trend text-emerald">Audit Verified</span>
          </div>
        </div>
      </section>

      {/* COHORT ANALYTICS SECTION */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "20px", marginBottom: "20px" }}>
        {/* SPORT TALENT BREAKDOWN */}
        <section className="recommendation-card" style={{ marginBottom: 0 }}>
          <div className="card-title">
            <div>
              <h2>🏆 School-Wide Sports Talent Distribution</h2>
              <p className="section-description">
                Aggregated primary sport placement across all evaluated students.
              </p>
            </div>
          </div>

          <div style={{ marginTop: "16px", display: "flex", flexDirection: "column", gap: "14px" }}>
            {Object.keys(sportDistribution).length === 0 && (
              <p style={{ color: "#64748b", fontStyle: "italic" }}>No sport assessment data recorded yet.</p>
            )}

            {Object.entries(sportDistribution)
              .sort((a, b) => b[1] - a[1])
              .map(([sport, count]) => {
                const pct = Math.round((count / totalAssessed) * 100);
                return (
                  <div key={sport}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: "6px" }}>
                      <strong>{sport}</strong>
                      <span style={{ color: "#2563eb", fontWeight: "700" }}>{count} students ({pct}%)</span>
                    </div>
                    <div style={{ height: "10px", background: "#e2e8f0", borderRadius: "5px", overflow: "hidden" }}>
                      <div
                        style={{
                          height: "100%",
                          width: `${pct}%`,
                          background: "linear-gradient(90deg, #2563eb, #06b6d4)",
                          borderRadius: "5px",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </section>

        {/* FITNESS CATEGORY & REVIEW COMPLETION */}
        <section className="recommendation-card" style={{ marginBottom: 0 }}>
          <div className="card-title">
            <div>
              <h2>📊 Cohort Fitness &amp; Review Governance</h2>
              <p className="section-description">
                Overall physical readiness split and coaching staff verification progress.
              </p>
            </div>
          </div>

          <div style={{ marginTop: "16px" }}>
            <h4 style={{ margin: "0 0 12px", fontSize: "13px", color: "#334155" }}>Fitness Category Split:</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", marginBottom: "4px" }}>
                  <span>🌟 High Performers (Top Tier)</span>
                  <strong>{fitnessDistribution["High Performer"] || 0} students</strong>
                </div>
                <div style={{ height: "8px", background: "#e2e8f0", borderRadius: "4px", overflow: "hidden" }}>
                  <div
                    style={{
                      height: "100%",
                      width: `${Math.round(((fitnessDistribution["High Performer"] || 0) / totalAssessed) * 100)}%`,
                      background: "#10b981",
                    }}
                  />
                </div>
              </div>

              <div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", marginBottom: "4px" }}>
                  <span>⚡ Average Performers (Developing Tier)</span>
                  <strong>{fitnessDistribution["Average Performer"] || 0} students</strong>
                </div>
                <div style={{ height: "8px", background: "#e2e8f0", borderRadius: "4px", overflow: "hidden" }}>
                  <div
                    style={{
                      height: "100%",
                      width: `${Math.round(((fitnessDistribution["Average Performer"] || 0) / totalAssessed) * 100)}%`,
                      background: "#3b82f6",
                    }}
                  />
                </div>
              </div>

              <div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", marginBottom: "4px" }}>
                  <span>📈 Developing (Foundational Tier)</span>
                  <strong>{fitnessDistribution["Developing"] || 0} students</strong>
                </div>
                <div style={{ height: "8px", background: "#e2e8f0", borderRadius: "4px", overflow: "hidden" }}>
                  <div
                    style={{
                      height: "100%",
                      width: `${Math.round(((fitnessDistribution["Developing"] || 0) / totalAssessed) * 100)}%`,
                      background: "#f59e0b",
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Coach Review Audit */}
            <div style={{ marginTop: "24px", paddingTop: "18px", borderTop: "1px solid #e2e8f0" }}>
              <h4 style={{ margin: "0 0 10px", fontSize: "13px", color: "#334155" }}>Coach Validation Velocity:</h4>
              <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
                <div style={{ flex: 1, minWidth: "120px", background: "#f0fdf4", border: "1px solid #bbf7d0", padding: "10px", borderRadius: "8px" }}>
                  <span style={{ fontSize: "11px", color: "#166534" }}>Approved AI Matches</span>
                  <div style={{ fontSize: "20px", fontWeight: "800", color: "#15803d" }}>{stats.approvedCount}</div>
                </div>
                <div style={{ flex: 1, minWidth: "120px", background: "#fff7ed", border: "1px solid #fed7aa", padding: "10px", borderRadius: "8px" }}>
                  <span style={{ fontSize: "11px", color: "#9a3412" }}>Coach Overrides</span>
                  <div style={{ fontSize: "20px", fontWeight: "800", color: "#c2410c" }}>{stats.overrideCount}</div>
                </div>
                <div style={{ flex: 1, minWidth: "120px", background: "#fefce8", border: "1px solid #fef08a", padding: "10px", borderRadius: "8px" }}>
                  <span style={{ fontSize: "11px", color: "#854d0e" }}>Pending Audits</span>
                  <div style={{ fontSize: "20px", fontWeight: "800", color: "#b45309" }}>{stats.pendingReviews}</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* DETAILED STUDENT ROSTER TABLE */}
      <section className="recommendation-card">
        <div className="card-title">
          <div>
            <h2>📋 Master Student Roster &amp; Evaluation Audit</h2>
            <p className="section-description">Complete log of all registered students and their latest review status.</p>
          </div>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "12px", fontSize: "13px" }}>
            <thead>
              <tr style={{ background: "#f8fafc", textAlign: "left", borderBottom: "2px solid #e2e8f0" }}>
                <th style={{ padding: "12px 14px", color: "#475569" }}>Code</th>
                <th style={{ padding: "12px 14px", color: "#475569" }}>Student Name</th>
                <th style={{ padding: "12px 14px", color: "#475569" }}>Age</th>
                <th style={{ padding: "12px 14px", color: "#475569" }}>Gender</th>
                <th style={{ padding: "12px 14px", color: "#475569" }}>Grade</th>
                <th style={{ padding: "12px 14px", color: "#475569" }}>Assessments</th>
                <th style={{ padding: "12px 14px", color: "#475569" }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student, idx) => {
                const sAssessments = assessments.filter(
                  (a) => a.studentCode === student.anonymous_code || a.student?.includes(student.name)
                );
                const latest = sAssessments[sAssessments.length - 1];
                const isApproved = latest?.coachApproved;
                const isOverride = latest?.coachDecision === "override";

                return (
                  <tr
                    key={student.id || student.anonymous_code}
                    style={{
                      borderBottom: "1px solid #f1f5f9",
                      background: idx % 2 === 0 ? "#fff" : "#fafbfd",
                    }}
                  >
                    <td style={{ padding: "12px 14px", fontWeight: 700, color: "#2563eb" }}>
                      {student.anonymous_code}
                    </td>
                    <td style={{ padding: "12px 14px", fontWeight: 600, color: "#0f172a" }}>
                      {student.name}
                    </td>
                    <td style={{ padding: "12px 14px" }}>{student.age || "--"}</td>
                    <td style={{ padding: "12px 14px" }}>{student.gender || "--"}</td>
                    <td style={{ padding: "12px 14px" }}>{student.grade_level || "10th"}</td>
                    <td style={{ padding: "12px 14px", fontWeight: 600 }}>{sAssessments.length} logged</td>
                    <td style={{ padding: "12px 14px" }}>
                      <span
                        className={`status-pill ${
                          isApproved ? "status-approved" : isOverride ? "status-override" : "status-pending"
                        }`}
                      >
                        {isApproved ? "✓ Approved" : isOverride ? "✍️ Override" : "⏳ Pending"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default AdminDashboard;
