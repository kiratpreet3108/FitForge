import { useEffect, useState } from "react";
import api from "../services/api";
import WhiteBoxExplanation from "../components/WhiteBoxExplanation";
import ProgressComparison from "../components/ProgressComparison";
import TrainingPlan from "../components/TrainingPlan";
import { calculateSportRecommendations } from "../utils/sportsRecommender";
import { generateFitnessReport } from "../utils/pdfGenerator";
import FitnessRadarChart from "../components/FitnessRadarChart";

export function RecommendationPage({ assessment, onBack, onReviewSaved }) {
  const [decision, setDecision] = useState(
    assessment?.coachDecision === "approved"
      ? "approved"
      : assessment?.coachDecision === "override"
        ? "override"
        : "pending",
  );

  const [reviewLoading, setReviewLoading] = useState(false);
  const [coachFeedback, setCoachFeedback] = useState(assessment?.trainingPlan?.coachFeedback || "");
  const [planSaving, setPlanSaving] = useState(false);
  const [previousAssessment, setPreviousAssessment] = useState(null);

  // Coach override details
  const [showOverrideForm, setShowOverrideForm] = useState(false);
  const [overrideSport, setOverrideSport] = useState(assessment?.coachOverrideValue || "Cricket");
  const [overrideReason, setOverrideReason] = useState(assessment?.coachFeedback || "");
  const [savedOverrideSport, setSavedOverrideSport] = useState(assessment?.coachOverrideValue || "");
  const [savedOverrideReason, setSavedOverrideReason] = useState(assessment?.coachFeedback || "");

  // What-If Simulator State
  const [showSimulator, setShowSimulator] = useState(false);
  const [simSprint, setSimSprint] = useState(Number(assessment?.sprint || 7.5));
  const [simBroadJump, setSimBroadJump] = useState(Number(assessment?.broadJump || 190));
  const [simShuttle, setSimShuttle] = useState(Number(assessment?.shuttle || 11.0));

  const topSports = calculateSportRecommendations(assessment);

  useEffect(() => {
    const loadPreviousAssessment = async () => {
      if (!assessment?.student) return;
      try {
        const data = await api.getAssessments();
        const earlier = data.assessments
          .filter((a) => a.student === assessment.student && a.id !== assessment.id)
          .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        if (earlier.length > 0) {
          setPreviousAssessment(earlier[0]);
        }
      } catch (err) {
        console.error("Failed to load previous assessment for comparison:", err);
      }
    };
    loadPreviousAssessment();
  }, [assessment]);

  const handleReview = async (selectedDecision, optSport = "", optReason = "") => {
    try {
      setReviewLoading(true);
      const resSport = optSport || overrideSport;
      const resReason = optReason || overrideReason;
      const result = await api.reviewAssessment(assessment.id, selectedDecision, resSport, resReason);
      setDecision(selectedDecision);
      if (selectedDecision === "override") {
        setSavedOverrideSport(resSport);
        setSavedOverrideReason(resReason);
        setShowOverrideForm(false);
      }
      onReviewSaved?.(result.assessment);
    } catch (err) {
      alert(`Review action failed: ${err.message}`);
    } finally {
      setReviewLoading(false);
    }
  };

  const handleApprove = () => handleReview("approved");
  const handleOpenOverride = () => setShowOverrideForm(true);
  const handleCancelOverride = () => setShowOverrideForm(false);
  const handleSubmitOverride = () => {
    if (!overrideReason.trim()) {
      alert("Please provide a brief justification / note explaining why you are overriding the AI recommendation.");
      return;
    }
    handleReview("override", overrideSport, overrideReason);
  };

  const handleSaveTrainingPlan = async () => {
    try {
      setPlanSaving(true);
      const result = await api.reviewTrainingPlan(assessment.id, coachFeedback);
      onReviewSaved?.(result.assessment);
    } catch (error) {
      alert(`Training plan error: ${error.message}`);
    } finally {
      setPlanSaving(false);
    }
  };

  const predictedLevel = assessment?.prediction?.predicted_fitness_level || "Pending";
  const confidence = assessment?.prediction?.model_confidence;
  const fitnessThreshold = assessment?.prediction?.fitness_threshold;
  const belowThreshold = fitnessThreshold?.below_threshold === true;

  // Student Identity parsing
  const studentStr = String(assessment?.student || "");
  const studentCode = assessment?.studentCode || (studentStr.startsWith("STU-") ? studentStr.split(" - ")[0] : "STU-001");
  const studentName = studentStr.includes(" - ") ? studentStr.split(" - ")[1] : (studentStr || "Student Athlete");
  const studentInitial = (studentName.replace(/[^a-zA-Z]/g, "") || "A").charAt(0).toUpperCase();

  const primarySportName = decision === "override"
    ? (savedOverrideSport || overrideSport || "Cricket")
    : (topSports[0]?.name || "To Be Reviewed");

  return (
    <div className="recommendation-page full-width-layout">
      {/* ── TOP HERO ATHLETIC DOSSIER BANNER ── */}
      <header className="rec-hero-dossier">
        <div className="rec-hero-top-row">
          <div className="rec-hero-identity">
            <button className="rec-back-btn" onClick={onBack} title="Return to Cohort Assessments">
              ← Back to Assessments
            </button>
            <div className="rec-athlete-badge-group">
              <div className="rec-avatar-orb">
                {studentInitial}
              </div>
              <div className="rec-athlete-info">
                <div className="rec-name-row">
                  <h1>{studentName}</h1>
                  <span className="rec-roll-pill">{studentCode}</span>
                  <span className="rec-khelo-tag">Khelo India Battery</span>
                </div>
                <div className="rec-meta-chips">
                  <span>🎂 <strong>{assessment?.age || 15} yrs</strong></span>
                  <span>⚧ <strong>{assessment?.gender || "Athlete"}</strong></span>
                  <span>🏫 <strong>{assessment?.gradeLevel || "Grade 10"}</strong></span>
                  <span>📅 <strong>{assessment?.assessmentDate || "Recent Session"}</strong></span>
                </div>
              </div>
            </div>
          </div>

          <div className="rec-hero-action-cluster">
            <div className="rec-status-chip-wrap">
              <span className={`status-pill ${
                decision === "approved" ? "status-approved" : decision === "override" ? "status-override" : "status-pending"
              }`}>
                {decision === "approved" ? "✓ Coach Approved" : decision === "override" ? "✍️ Coach Override" : "⏳ Pending Review"}
              </span>
            </div>
            <button
              className="rec-export-pdf-btn"
              onClick={() => generateFitnessReport(assessment)}
              title="Download high-resolution official PDF talent dossier"
            >
              📄 Export Dossier PDF
            </button>
          </div>
        </div>

        {/* ── INTEGRATED KPI PERFORMANCE STRIP ── */}
        <div className="rec-kpi-strip">
          <div className="rec-kpi-card">
            <span className="rec-kpi-label">⚡ Overall Fitness Level</span>
            <strong className="rec-kpi-val fitness-highlight">{predictedLevel}</strong>
            <span className="rec-kpi-sub">Standard Battery Classification</span>
          </div>

          <div className="rec-kpi-card">
            <span className="rec-kpi-label">🎯 ML Model Certainty</span>
            <div className="rec-kpi-confidence-row">
              <strong className="rec-kpi-val">
                {typeof confidence === "number" ? `${Math.round(confidence * 100)}%` : "--"}
              </strong>
              {typeof confidence === "number" && (
                <div className="rec-kpi-minitrack">
                  <div className="rec-kpi-minifill" style={{ width: `${Math.round(confidence * 100)}%` }} />
                </div>
              )}
            </div>
            <span className="rec-kpi-sub">Random Forest Class Probability</span>
          </div>

          <div className="rec-kpi-card primary-sport-kpi">
            <span className="rec-kpi-label">🏆 Primary Sport Suitability</span>
            <strong className="rec-kpi-val sport-highlight">
              {belowThreshold && (fitnessThreshold?.fail_count >= 3 || topSports[0]?.score <= 10)
                ? "Foundational Conditioning"
                : primarySportName}
            </strong>
            <span className="rec-kpi-sub">
              {decision === "override"
                ? "Coach Directed Specialization"
                : belowThreshold && (fitnessThreshold?.fail_count >= 3 || topSports[0]?.score <= 10)
                  ? "Sport Specialization Deferred (0% Readiness)"
                  : `Top Algorithmic Match (${topSports[0]?.score || 0}%)`}
            </span>
          </div>

          <div className="rec-kpi-card">
            <span className="rec-kpi-label">⚖️ Body Mass Index (BMI)</span>
            <strong className="rec-kpi-val">{assessment?.bmi || "--"}</strong>
            <span className="rec-kpi-sub">
              {Number(assessment?.bmi) < 18.5 ? "Underweight" : Number(assessment?.bmi) <= 24.9 ? "Optimal Athletic Range" : "Elevated"}
            </span>
          </div>
        </div>
      </header>

      {/* ── FITNESS THRESHOLD WARNING BANNER (If Applicable) ── */}
      {belowThreshold && (
        <section className="rec-threshold-alert">
          <span className="rec-alert-icon">⚠️</span>
          <div className="rec-alert-content">
            <h3>Foundational Fitness Training Recommended First</h3>
            <p>{fitnessThreshold.warning}</p>
            <div className="rec-alert-details">
              <strong>Tests below minimum threshold ({fitnessThreshold.fail_count} found):</strong>
              <ul>
                {fitnessThreshold.reasons?.map((r, i) => <li key={i}>{r}</li>)}
              </ul>
              <span className="rec-alert-note">
                📌 Physical battery scores show critical foundational deficits. Competitive sport specialization is <strong>deferred (0% readiness)</strong>. Focus on Tier-1 Remedial Conditioning before sport assignment.
              </span>
            </div>
          </div>
        </section>
      )}

      {/* ── 2-COLUMN ATHLETIC INTELLIGENCE GRID ── */}
      <div className="rec-dashboard-grid">
        {/* ════════ LEFT COLUMN: ANALYTICS & WHITE-BOX TALENT BATTERY ════════ */}
        <div className="rec-main-col">
          {/* 1. RECOMMENDED SPORTS — WHITE-BOX DECOMPOSITION */}
          <section className="recommendation-card">
            <div className="card-title">
              <div>
                <h2>🎯 Recommended Sports (Machine Learning Classifier)</h2>
                <p className="section-description">
                  Algorithmically classified by Random Forest trained on 1,050+ multi-sport youth athletic records.
                  Each sport match % is mathematically decomposed into <strong>exact physical test contributions</strong>.
                </p>
              </div>
              <span className="white-box-badge">Explainable ML Engine</span>
            </div>

            <div className="wb-math-note">
              <strong>📐 Mathematical Traceability:</strong> Every percentage point in overall suitability is directly traceable to the student's recorded physiological battery metrics (Sprint, Shuttle, Broad Jump, Pushups, Flexibility).
            </div>

            <div className="wb-sports-list">
              {topSports.map((sport, idx) => (
                <div className={`wb-sport-card ${idx === 0 && sport.score > 10 ? "wb-sport-top" : ""}`} key={sport.name}>
                  <div className="wb-sport-header">
                    <span className="wb-sport-icon">{sport.icon}</span>
                    <div className="wb-sport-title">
                      <strong>{sport.name}</strong>
                      {sport.score === 0 ? (
                        <span className="wb-rank-badge" style={{ background: "#fee2e2", color: "#991b1b" }}>
                          ⚠️ Specialization Deferred (0%)
                        </span>
                      ) : idx === 0 ? (
                        <span className="wb-rank-badge">🥇 Best Match</span>
                      ) : idx === 1 ? (
                        <span className="wb-rank-badge wb-rank-2">🥈 Strong Fit</span>
                      ) : (
                        <span className="wb-rank-badge wb-rank-3">🥉 Good Fit</span>
                      )}
                    </div>
                    <div className="wb-total-score">
                      <span className="wb-score-num" style={{ color: sport.score === 0 ? "#dc2626" : "#2563eb" }}>
                        {sport.score}%
                      </span>
                      <span className="wb-score-label">Overall Match</span>
                    </div>
                  </div>

                  <div className="wb-total-bar-wrap">
                    <div className="wb-total-bar" style={{ width: `${Math.min(sport.score, 100)}%`, background: sport.score === 0 ? "#ef4444" : "linear-gradient(90deg, #3b82f6, #06b6d4)" }} />
                  </div>

                  {sport.whiteBoxBreakdown && sport.whiteBoxBreakdown.length > 0 ? (
                    <div className="wb-breakdown">
                      <p className="wb-breakdown-title">Physical Battery Contributions → Total {sport.score}%</p>
                      {sport.whiteBoxBreakdown.map((item) => (
                        <div className="wb-row" key={item.component}>
                          <div className="wb-row-label">
                            <span className="wb-component">{item.component}</span>
                            <span className="wb-recorded">{item.recordedValue}</span>
                          </div>
                          <div className="wb-bar-wrap">
                            <div
                              className="wb-bar-fill"
                              style={{
                                width: sport.score > 0 ? `${Math.min((item.contribution / sport.score) * 100, 100)}%` : "0%",
                                background: item.contribution > 0 ? "#3b82f6" : "#cbd5e1",
                              }}
                            />
                          </div>
                          <span
                            className="wb-contribution"
                            style={{ color: item.contribution > 0 ? "#16a34a" : "#dc2626", fontSize: "11px" }}
                          >
                            {item.contributionLabel}
                          </span>
                          <span className="wb-weight">{item.modelWeight}</span>
                        </div>
                      ))}
                      <p className="wb-equation">
                        ∑ contributions = {sport.whiteBoxBreakdown.map(b => `${b.contribution}%`).join(" + ")} = <strong>{sport.score}%</strong>
                      </p>
                    </div>
                  ) : (
                    <p className="wb-no-breakdown">
                      Component-level breakdown generated from physical capability profile.
                    </p>
                  )}

                  <small className="sport-rule">
                    {sport.rule || sport.algorithm || "Random Forest ML Classifier (sports_recommendation_model.pkl)"}
                  </small>
                </div>
              ))}
            </div>
          </section>

          {/* 2. WHITE-BOX EXPLAINABILITY ENGINE */}
          <WhiteBoxExplanation
            explanation={assessment?.explanation}
            prediction={assessment?.prediction}
          />

          {/* 3. INTERACTIVE "WHAT-IF" TARGET SIMULATOR */}
          <section className="recommendation-card simulator-card">
            <div className="sim-header-row">
              <div>
                <h2 className="sim-title">
                  <span>🔮</span> Interactive &quot;What-If&quot; Performance Simulator
                </h2>
                <p className="section-description">
                  Test how hypothetical physical improvements alter mathematical sports suitability in real-time.
                </p>
              </div>
              <button
                className={`sim-toggle-btn ${showSimulator ? "active" : ""}`}
                onClick={() => setShowSimulator(!showSimulator)}
              >
                {showSimulator ? "Hide Target Simulator ▲" : "Launch Target Simulator ▼"}
              </button>
            </div>

            {showSimulator && (() => {
              const normSprint = Math.max(0.1, Math.min(1.0, (11.0 - simSprint) / (11.0 - 6.0)));
              const normJump = Math.max(0.1, Math.min(1.0, (simBroadJump - 140) / (240 - 140)));
              const normShuttle = Math.max(0.1, Math.min(1.0, (14.0 - simShuttle) / (14.0 - 8.5)));

              const weightedAthletics = normSprint * 0.45 + normJump * 0.35 + normShuttle * 0.20;
              const simScore = Math.min(95, Math.max(10, Math.round(weightedAthletics * 55)));

              const simSprintPart = Math.round((normSprint * 0.45 / weightedAthletics) * simScore);
              const simJumpPart = Math.round((normJump * 0.35 / weightedAthletics) * simScore);
              const simShuttlePart = simScore - simSprintPart - simJumpPart;

              return (
                <div className="sim-body">
                  <div className="sim-sliders-grid">
                    <div className="sim-slider-box">
                      <div className="sim-slider-labels">
                        <span>50m Sprint (Speed)</span>
                        <strong className="sim-val">{simSprint}s</strong>
                      </div>
                      <input
                        type="range"
                        min="5.8"
                        max="11.0"
                        step="0.1"
                        value={simSprint}
                        onChange={(e) => setSimSprint(Number(e.target.value))}
                        className="sim-slider"
                      />
                      <div className="sim-ticks">
                        <span>Fast (5.8s)</span>
                        <span>Slow (11.0s)</span>
                      </div>
                    </div>

                    <div className="sim-slider-box">
                      <div className="sim-slider-labels">
                        <span>Broad Jump (Power)</span>
                        <strong className="sim-val">{simBroadJump} cm</strong>
                      </div>
                      <input
                        type="range"
                        min="130"
                        max="240"
                        step="1"
                        value={simBroadJump}
                        onChange={(e) => setSimBroadJump(Number(e.target.value))}
                        className="sim-slider"
                      />
                      <div className="sim-ticks">
                        <span>130 cm</span>
                        <span>240 cm</span>
                      </div>
                    </div>

                    <div className="sim-slider-box">
                      <div className="sim-slider-labels">
                        <span>Shuttle Run (Agility)</span>
                        <strong className="sim-val">{simShuttle}s</strong>
                      </div>
                      <input
                        type="range"
                        min="8.5"
                        max="14.0"
                        step="0.1"
                        value={simShuttle}
                        onChange={(e) => setSimShuttle(Number(e.target.value))}
                        className="sim-slider"
                      />
                      <div className="sim-ticks">
                        <span>Agile (8.5s)</span>
                        <span>Slow (14.0s)</span>
                      </div>
                    </div>
                  </div>

                  <div className="sim-result-box">
                    <div className="sim-result-top">
                      <div>
                        <strong>🏃 Simulated Athletics Suitability:</strong>
                        <p>Dynamic recalculation based on target physical training metrics:</p>
                      </div>
                      <div className="sim-big-score">{simScore}%</div>
                    </div>

                    <div className="sim-chips-row">
                      <span>Sprint: <strong>+{simSprintPart}%</strong> (45% wt)</span>
                      <span>Broad Jump: <strong>+{simJumpPart}%</strong> (35% wt)</span>
                      <span>Shuttle Run: <strong>+{simShuttlePart}%</strong> (20% wt)</span>
                    </div>

                    <p className="sim-math-equation">
                      ∑ Decomposition: {simSprintPart}% + {simJumpPart}% + {simShuttlePart}% = <strong>{simScore}%</strong>
                    </p>
                  </div>
                </div>
              );
            })()}
          </section>

          {/* 4. LONGITUDINAL PROGRESS COMPARISON */}
          <section className="recommendation-card">
            <h2>📈 Progress Since Previous Assessment</h2>
            <p className="section-description">
              Direct delta tracking vs student's historical assessments. Sprint &amp; shuttle improve when decreasing; strength &amp; jump improve when increasing.
            </p>
            <ProgressComparison current={assessment} previous={previousAssessment} />
          </section>
        </div>

        {/* ════════ RIGHT SIDEBAR: RADAR POLYGON, IMPROVEMENTS & COACH GATE ════════ */}
        <div className="rec-side-col">
          {/* 1. ATHLETIC PERFORMANCE POLYGON (RADAR) */}
          <section className="recommendation-card sticky-card">
            <div className="card-title">
              <div>
                <h2>📊 Athletic Capability Polygon</h2>
                <p className="section-description">Six-axis physical balance assessment</p>
              </div>
            </div>
            <div className="rec-radar-wrap">
              <FitnessRadarChart assessment={assessment} size={310} />
            </div>
          </section>

          {/* 2. TARGETED IMPROVEMENT FOCUS AREAS */}
          <section className="recommendation-card">
            <div className="card-title">
              <div>
                <h2>🎯 Targeted Improvement Areas</h2>
                <p className="section-description">Recommended training priorities for coach</p>
              </div>
            </div>

            <div className="improvement-list-vertical">
              <div className="improvement-card-item sprint">
                <div className="improvement-icon-wrap sprint-bg">🏃</div>
                <div className="improvement-body">
                  <strong>Sprint Speed &amp; Acceleration</strong>
                  <p>Incorporate interval accelerations and flying 20m sprint drills.</p>
                </div>
              </div>

              <div className="improvement-card-item core">
                <div className="improvement-icon-wrap core-bg">💪</div>
                <div className="improvement-body">
                  <strong>Trunk &amp; Core Endurance</strong>
                  <p>Progressive plank holds and controlled bodyweight stability exercises.</p>
                </div>
              </div>

              <div className="improvement-card-item endurance">
                <div className="improvement-icon-wrap endurance-bg">🫁</div>
                <div className="improvement-body">
                  <strong>Aerobic Capacity</strong>
                  <p>Weekly continuous tempo running and shuttle circuit training.</p>
                </div>
              </div>
            </div>
          </section>

          {/* 3. PERSONALIZED 4-WEEK TRAINING PLAN */}
          <TrainingPlan
            plan={assessment?.trainingPlan}
            coachFeedback={coachFeedback}
            onFeedbackChange={setCoachFeedback}
            onSave={handleSaveTrainingPlan}
            saving={planSaving}
          />

          {/* 4. COACH AUTHORITY GATE & VALIDATION */}
          <section className="coach-review-card side-review-card">
            <div className="card-title">
              <div>
                <h2>🛡️ Coach Authority Gate</h2>
                <p className="section-description">Human-in-the-loop validation &amp; override</p>
              </div>
            </div>

            <p className="coach-review-prompt">
              As the certified physical education coach, your professional athletic assessment supersedes the ML model.
            </p>

            {decision === "pending" && !showOverrideForm && (
              <div className="review-actions-stacked">
                <button
                  className="approve-button full-width"
                  onClick={handleApprove}
                  disabled={reviewLoading}
                >
                  {reviewLoading ? "Saving..." : "✓ Approve AI Recommendation"}
                </button>
                <button
                  className="override-button full-width"
                  onClick={handleOpenOverride}
                  disabled={reviewLoading}
                >
                  ✍️ Apply Coach Override
                </button>
              </div>
            )}

            {/* OVERRIDE FORM */}
            {showOverrideForm && (
              <div className="override-form-box">
                <h4>✍️ Select Alternative Sport &amp; State Rationale</h4>
                <div className="form-group-compact">
                  <label>Select Alternative Sport:</label>
                  <select
                    value={overrideSport}
                    onChange={(e) => setOverrideSport(e.target.value)}
                  >
                    <option value="Cricket">🏏 Cricket</option>
                    <option value="Football">⚽ Football</option>
                    <option value="Athletics">🏃 Athletics (Track &amp; Field)</option>
                    <option value="Basketball">🏀 Basketball</option>
                    <option value="Badminton">🏸 Badminton</option>
                    <option value="Swimming">🏊 Swimming</option>
                    <option value="Volleyball">🏐 Volleyball</option>
                    <option value="Kabaddi">🤼 Kabaddi</option>
                    <option value="Table Tennis">🏓 Table Tennis</option>
                  </select>
                </div>

                <div className="form-group-compact">
                  <label>Coaching Rationale &amp; Notes: *</label>
                  <textarea
                    rows="3"
                    value={overrideReason}
                    onChange={(e) => setOverrideReason(e.target.value)}
                    placeholder="E.g., Student demonstrates superior hand-eye coordination and tactical awareness in cricket..."
                  />
                </div>

                <div className="override-btn-group">
                  <button type="button" className="btn-cancel" onClick={handleCancelOverride}>
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn-save-override"
                    onClick={handleSubmitOverride}
                    disabled={reviewLoading}
                  >
                    {reviewLoading ? "Saving..." : "Save Override"}
                  </button>
                </div>
              </div>
            )}

            {decision === "approved" && (
              <div className="decision-status-box approved">
                <strong>✓ Approved by Coach Rahul</strong>
                <p>AI sport guidance confirmed and published to student and parent dashboards.</p>
                <button className="text-link-btn" onClick={handleOpenOverride}>
                  Change to Override →
                </button>
              </div>
            )}

            {decision === "override" && !showOverrideForm && (
              <div className="decision-status-box override">
                <strong>✍️ Override Applied: {savedOverrideSport || overrideSport}</strong>
                <p>
                  <strong>AI Match:</strong> {topSports[0]?.name} ({topSports[0]?.score}%) → <strong>Coach Choice:</strong> {savedOverrideSport || overrideSport}
                </p>
                {(savedOverrideReason || overrideReason) && (
                  <p className="override-note-text">
                    &quot;{savedOverrideReason || overrideReason}&quot;
                  </p>
                )}
                <div className="decision-actions-row">
                  <button className="text-link-btn" onClick={handleOpenOverride}>
                    Edit Note
                  </button>
                  <button className="text-link-btn green" onClick={handleApprove}>
                    Switch to Approve
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default RecommendationPage;
