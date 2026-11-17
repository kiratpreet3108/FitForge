import { useEffect, useState } from "react";
import api from "../services/api";
import BatchUploadModal from "../components/BatchUploadModal";

// Group all assessments by student (by code), sort each group newest first
function groupByStudent(assessments) {
  const map = {};
  assessments.forEach((a) => {
    const key = a.studentCode || a.student || a.id;
    if (!map[key]) map[key] = { key, name: a.student || a.studentName || key, assessments: [] };
    map[key].assessments.push(a);
  });

  return Object.values(map).map((entry) => {
    entry.assessments.sort(
      (x, y) =>
        new Date(y.assessmentDate || y.createdAt || 0) -
        new Date(x.assessmentDate || x.createdAt || 0)
    );
    return entry;
  });
}

function StatusBadge({ approved, decision }) {
  const isApproved = approved === true;
  const isOverride = decision === "override";

  return (
    <span
      className={`status-pill ${
        isApproved ? "status-approved" : isOverride ? "status-override" : "status-pending"
      }`}
    >
      {isApproved ? "✓ Approved" : isOverride ? "✍️ Override" : "⏳ Pending"}
    </span>
  );
}

export function CoachDashboard({ onLogout, onNewAssessment, onViewAssessment }) {
  const [rawAssessments, setRawAssessments] = useState([]);
  const [studentGroups, setStudentGroups] = useState([]);
  const [stats, setStats] = useState({ totalStudents: 0, totalAssessments: 0, pendingStudents: 0, approvedStudents: 0 });
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [expandedStudents, setExpandedStudents] = useState(new Set());
  const [batchBanner, setBatchBanner] = useState(null);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // "all" | "pending" | "approved" | "override"

  const loadDashboardData = () => {
    api
      .getAssessments()
      .then((data) => {
        if (!data?.assessments) return;
        const all = data.assessments;
        setRawAssessments(all);

        const groups = groupByStudent(all);

        // Sort groups by most recent assessment date
        groups.sort(
          (a, b) =>
            new Date(b.assessments[0].assessmentDate || b.assessments[0].createdAt || 0) -
            new Date(a.assessments[0].assessmentDate || a.assessments[0].createdAt || 0)
        );

        setStudentGroups(groups);

        const pending = groups.filter((g) => !g.assessments[0].coachApproved && g.assessments[0].coachDecision !== "override").length;
        setStats({
          totalStudents: groups.length,
          totalAssessments: all.length,
          pendingStudents: pending,
          approvedStudents: groups.length - pending,
        });
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const toggleHistory = (key) => {
    setExpandedStudents((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  };

  const handleBatchSuccess = (newAssessments) => {
    loadDashboardData();
    if (newAssessments?.length > 0) {
      setBatchBanner({
        count: newAssessments.length,
        names: newAssessments.map((a) => a.student || a.id),
      });
      setTimeout(() => setBatchBanner(null), 10000);
    }
  };

  // Export entire evaluated cohort to CSV
  const handleExportCohortCSV = () => {
    if (!rawAssessments || rawAssessments.length === 0) {
      alert("No assessments available to export.");
      return;
    }

    const headers = [
      "Student Code",
      "Student Name",
      "Assessment Date",
      "Age",
      "Gender",
      "50m Sprint (s)",
      "Shuttle Run (s)",
      "Push-ups (reps)",
      "Sit-ups (reps)",
      "Plank (s)",
      "Broad Jump (cm)",
      "Flexibility (cm)",
      "BMI",
      "AI Predicted Fitness Level",
      "AI Recommended Sport",
      "AI Sport Score (%)",
      "Coach Decision",
      "Final Prescribed Sport",
      "Coach Feedback / Notes",
    ];

    const rows = rawAssessments.map((a) => {
      const topSport = a.prediction?.recommended_sports?.[0];
      const finalSport =
        a.coachDecision === "override"
          ? a.coachOverrideValue || "Overridden"
          : topSport?.name || a.prediction?.recommended_sport || "N/A";
      const decisionStr =
        a.coachApproved
          ? "Approved"
          : a.coachDecision === "override"
          ? "Override"
          : "Pending";

      return [
        `"${a.studentCode || ""}"`,
        `"${(a.student || "").replace(/"/g, '""')}"`,
        a.assessmentDate || a.createdAt || "",
        a.age || "",
        `"${a.gender || ""}"`,
        a.sprint || "",
        a.shuttle || "",
        a.pushups || "",
        a.situps || "",
        a.plank || "",
        a.broadJump || "",
        a.flexibility || "",
        a.bmi || "",
        `"${a.prediction?.predicted_fitness_level || ""}"`,
        `"${topSport?.name || a.prediction?.recommended_sport || ""}"`,
        topSport?.score || "",
        `"${decisionStr}"`,
        `"${finalSport}"`,
        `"${(a.coachFeedback || "").replace(/"/g, '""')}"`,
      ].join(",");
    });

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `fitforge_evaluated_cohort_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter student groups
  const filteredGroups = studentGroups.filter(({ name, assessments: group }) => {
    const latest = group[0];
    const isApproved = latest.coachApproved === true;
    const isOverride = latest.coachDecision === "override";
    const isPending = !isApproved && !isOverride;

    // Filter by Status
    if (statusFilter === "pending" && !isPending) return false;
    if (statusFilter === "approved" && !isApproved) return false;
    if (statusFilter === "override" && !isOverride) return false;

    // Filter by Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const topSport = latest.prediction?.recommended_sports?.[0]?.name?.toLowerCase() || "";
      const studentName = name.toLowerCase();
      const code = (latest.studentCode || "").toLowerCase();
      return studentName.includes(q) || code.includes(q) || topSport.includes(q);
    }

    return true;
  });

  return (
    <div className="dashboard-content-wrapper">
      <BatchUploadModal
        isOpen={isBatchModalOpen}
        onClose={() => setIsBatchModalOpen(false)}
        onUploadSuccess={handleBatchSuccess}
      />

      {/* ATHLETIC HERO COMMAND BANNER */}
      <section className="coach-hero-banner">
        <div className="hero-text-block">
          <div className="hero-tag">
            <span className="pulse-indicator"></span> PE Athletic Command Center
          </div>
          <h1>Physical Education Coach Portal</h1>
          <p>
            Assess student athletic batteries, review Random Forest sports recommendations, and provide certified coach validations.
          </p>
        </div>

        <div className="hero-actions-cluster">
          <button className="athletic-btn primary-glow" onClick={onNewAssessment}>
            ⚡ + New Assessment Form
          </button>
          <button className="athletic-btn secondary-glass" onClick={() => setIsBatchModalOpen(true)}>
            📂 Batch CSV Upload
          </button>
          <button className="athletic-btn cyan-accent" onClick={handleExportCohortCSV} title="Export evaluated cohort to CSV">
            📥 Export Cohort (CSV)
          </button>
        </div>
      </section>

      {/* BATCH UPLOAD SUCCESS BANNER */}
      {batchBanner && (
        <div className="batch-alert-banner">
          <div className="alert-icon">✅</div>
          <div className="alert-body">
            <strong>Batch Upload Complete: {batchBanner.count} Student Assessment{batchBanner.count > 1 ? "s" : ""} Processed!</strong>
            <p>Assessments mapped into the database with transparent feature attribution. Click &quot;View AI Analysis&quot; below to review.</p>
          </div>
        </div>
      )}

      {/* STATS METRIC CARDS */}
      <section className="athletic-stats-grid">
        <div className="metric-card card-cyan">
          <div className="metric-icon-wrap">👥</div>
          <div className="metric-content">
            <span className="metric-label">Athletes Evaluated</span>
            <strong className="metric-number">{stats.totalStudents}</strong>
            <span className="metric-trend">Roster Total</span>
          </div>
        </div>

        <div className="metric-card card-emerald">
          <div className="metric-icon-wrap">⚡</div>
          <div className="metric-content">
            <span className="metric-label">Battery Tests Logged</span>
            <strong className="metric-number">{stats.totalAssessments}</strong>
            <span className="metric-trend">Physical Batteries</span>
          </div>
        </div>

        <div className="metric-card card-amber">
          <div className="metric-icon-wrap">⏳</div>
          <div className="metric-content">
            <span className="metric-label">Awaiting Coach Review</span>
            <strong className="metric-number">{stats.pendingStudents}</strong>
            <span className="metric-trend text-amber">Pending Verification</span>
          </div>
        </div>

        <div className="metric-card card-purple">
          <div className="metric-icon-wrap">🏆</div>
          <div className="metric-content">
            <span className="metric-label">Reviewed &amp; Certified</span>
            <strong className="metric-number">{stats.approvedStudents}</strong>
            <span className="metric-trend text-emerald">Official PE Signoff</span>
          </div>
        </div>
      </section>

      {/* ATHLETE ROSTER & COHORT MANAGEMENT */}
      <section className="cohort-section-card">
        <div className="cohort-toolbar-flex">
          <div>
            <h2>Student Athlete Cohort Management</h2>
            <p className="toolbar-subtext">
              Inspect test metrics, AI sports classifications, and manage individual approvals or historical trends.
            </p>
          </div>

          <div className="cohort-filter-controls">
            {/* Search Input */}
            <div className="search-input-wrapper">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                placeholder="Search athlete, code, or sport..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="athletic-search-input"
              />
              {searchQuery && (
                <button className="clear-search-btn" onClick={() => setSearchQuery("")}>✕</button>
              )}
            </div>

            {/* Status Filter Tabs */}
            <div className="filter-pill-group">
              <button
                className={`filter-pill ${statusFilter === "all" ? "active" : ""}`}
                onClick={() => setStatusFilter("all")}
              >
                All ({studentGroups.length})
              </button>
              <button
                className={`filter-pill ${statusFilter === "pending" ? "active" : ""}`}
                onClick={() => setStatusFilter("pending")}
              >
                ⏳ Pending ({stats.pendingStudents})
              </button>
              <button
                className={`filter-pill ${statusFilter === "approved" ? "active" : ""}`}
                onClick={() => setStatusFilter("approved")}
              >
                ✓ Approved
              </button>
              <button
                className={`filter-pill ${statusFilter === "override" ? "active" : ""}`}
                onClick={() => setStatusFilter("override")}
              >
                ✍️ Overrides
              </button>
            </div>
          </div>
        </div>

        {/* Empty State */}
        {filteredGroups.length === 0 && (
          <div className="empty-cohort-state">
            <span className="empty-icon">📋</span>
            <h3>No matching student assessments found</h3>
            <p>Try adjusting your search query or status filter, or create a new assessment form.</p>
            <button className="athletic-btn primary-glow" style={{ marginTop: 12 }} onClick={onNewAssessment}>
              + Start New Assessment
            </button>
          </div>
        )}

        {/* Cohort Student Cards List */}
        <div className="student-cards-stream">
          {filteredGroups.map(({ key, name, assessments: group }) => {
            const latest = group[0];
            const older = group.slice(1);
            const isExpanded = expandedStudents.has(key);
            const fitnessLevel = latest.prediction?.predicted_fitness_level || "Pending Prediction";

            return (
              <div key={key} className="student-cohort-card">
                {/* Athlete Card Header */}
                <div className="student-card-header">
                  <div className="avatar-chip">
                    {(name || "S").charAt(0).toUpperCase()}
                  </div>

                  <div className="student-identity">
                    <strong className="student-title">{name}</strong>
                    <div className="student-meta-tags">
                      <span className="meta-tag">{latest.studentCode || key}</span>
                      <span className="meta-tag">{group.length} Assessment{group.length > 1 ? "s" : ""}</span>
                      <span className="meta-tag">{latest.gradeLevel || "Grade 10"}</span>
                      {latest.gender && <span className="meta-tag">{latest.gender}</span>}
                    </div>
                  </div>

                  {older.length > 0 && (
                    <button
                      className="history-toggle-btn"
                      onClick={() => toggleHistory(key)}
                    >
                      {isExpanded ? "▲ Hide History" : `📋 Show History (${older.length} prior)`}
                    </button>
                  )}
                </div>

                {/* Latest Assessment Row */}
                <AssessmentRow
                  item={latest}
                  isLatest
                  fitnessLevel={fitnessLevel}
                  onView={() => onViewAssessment && onViewAssessment(latest)}
                />

                {/* Historical Prior Rows */}
                {isExpanded && older.length > 0 && (
                  <div className="historical-assessments-tray">
                    <div className="tray-label">
                      <span>📅 Historical Assessment Records for {name}</span>
                    </div>
                    {older.map((old, idx) => (
                      <AssessmentRow
                        key={old.id}
                        item={old}
                        isLatest={false}
                        fitnessLevel={old.prediction?.predicted_fitness_level || "—"}
                        onView={() => onViewAssessment && onViewAssessment(old)}
                        rowIndex={idx}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

// Single assessment row component
function AssessmentRow({ item, isLatest, fitnessLevel, onView }) {
  const topSport = item.prediction?.recommended_sports?.[0];
  const isOverride = item.coachDecision === "override";
  const displaySport = isOverride
    ? `✍️ Override: ${item.coachOverrideValue || "Alternative Sport"}`
    : topSport
    ? `${topSport.icon || "🏅"} ${topSport.name} (${topSport.score}%)`
    : item.prediction?.recommended_sport || "Analyzing…";

  const dateStr = item.assessmentDate
    ? new Date(item.assessmentDate).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : item.createdAt
    ? new Date(item.createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "Recent";

  return (
    <div className={`assessment-row-grid ${isLatest ? "latest-row" : "historical-row"}`}>
      {/* Date & Tag */}
      <div className="row-col col-date">
        <span className="row-date-badge">{dateStr}</span>
        {isLatest && <span className="latest-pill">Current</span>}
      </div>

      {/* Fitness Level */}
      <div className="row-col col-fitness">
        <span className="fitness-tag-chip">{fitnessLevel}</span>
      </div>

      {/* Key Battery Tests */}
      <div className="row-col col-metrics">
        <div className="metrics-micro-pills">
          <span title="50m Sprint">⚡ {item.sprint ? `${item.sprint}s` : "--"}</span>
          <span title="Broad Jump">🦘 {item.broadJump ? `${item.broadJump}cm` : "--"}</span>
          <span title="Shuttle Run">🔄 {item.shuttle ? `${item.shuttle}s` : "--"}</span>
        </div>
      </div>

      {/* Recommended Sport */}
      <div className="row-col col-sport">
        <strong className="sport-highlight-name">{displaySport}</strong>
      </div>

      {/* Status Badge */}
      <div className="row-col col-status">
        <StatusBadge approved={item.coachApproved} decision={item.coachDecision} />
      </div>

      {/* Action CTA */}
      <div className="row-col col-action">
        <button className="inspect-btn-glow" onClick={onView}>
          🔎 Review AI &amp; Report →
        </button>
      </div>
    </div>
  );
}
export default CoachDashboard;
