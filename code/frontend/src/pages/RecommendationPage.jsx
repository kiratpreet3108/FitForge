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

  // Interactive White-Box "What-If" Target Simulator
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
          .filter((item) => item.student === assessment.student && item.id !== assessment.id)
          .sort((a, b) => new Date(b.assessmentDate || b.createdAt) - new Date(a.assessmentDate || a.createdAt))[0];
        setPreviousAssessment(earlier || null);
      } catch (error) {
        console.error("PROGRESS HISTORY ERROR:", error);
      }
    };
    loadPreviousAssessment();
  }, [assessment?.id, assessment?.student]);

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

      if (onReviewSaved) {
        onReviewSaved({
          ...result.assessment,
          prediction: assessment.prediction,
          coachDecision: selectedDecision,
          coachOverrideValue: resSport,
          coachFeedback: resReason,
        });
      }
    } catch (error) {
      console.error("REVIEW ERROR:", error);
      alert(`Review error: ${error.message}`);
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

  return (
    <div className="recommendation-page">
      <div className="recommendation-header">
        <button className="back-button" onClick={onBack}>
          ← Back to Assessment
        </button>

        <h1>AI Fitness &amp; Sports Analysis</h1>
        <p>Machine learning predictions for fitness category and sport suitability.</p>
      </div>

      {/* ── FITNESS THRESHOLD WARNING ── */}
      {belowThreshold && (
        <section style={{
          background: "#fff7ed", border: "2px solid #fb923c",
          borderRadius: "14px", padding: "20px 24px",
        }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: "14px" }}>
            <span style={{ fontSize: "32px", flexShrink: 0 }}>⚠️</span>
            <div>
              <h2 style={{ color: "#9a3412", margin: "0 0 8px" }}>
                Foundational Fitness Training Recommended First
              </h2>
              <p style={{ color: "#7c2d12", fontSize: "14px", lineHeight: 1.6, margin: "0 0 12px" }}>
                {fitnessThreshold.warning}
              </p>
              <strong style={{ fontSize: "13px", color: "#9a3412" }}>
                Tests below minimum threshold ({fitnessThreshold.fail_count} found):
              </strong>
              <ul style={{ margin: "6px 0 12px 18px", color: "#7c2d12", fontSize: "13px", lineHeight: 1.8 }}>
                {fitnessThreshold.reasons?.map((r, i) => <li key={i}>{r}</li>)}
              </ul>
              <p style={{
                fontSize: "13px", color: "#7c2d12",
                background: "#fed7aa", padding: "8px 12px", borderRadius: "8px", margin: 0,
              }}>
                📌 Sport match percentages below have been <strong>scaled down by 50%</strong> to
                reflect current readiness, not aspirational potential.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* STUDENT */}
      <section className="recommendation-card student-summary">
        <div className="student-avatar large">
          {assessment?.student
            ? assessment.student.split(" - ")[1]?.charAt(0) || assessment.student.charAt(0)
            : "S"}
        </div>

        <div>
          <span>Student</span>
          <h2>{assessment?.student || "Student"}</h2>
          <p>Age: {assessment?.age || "--"} years</p>
        </div>
      </section>

      {/* AI RESULT */}
      <section className="recommendation-card">
        <div className="card-title">
          <div>
            <h2>🤖 AI Recommendation</h2>
            <p>Preliminary result generated by the guidance system.</p>
          </div>

          <span className="pending-badge">
            {decision === "pending"
              ? "Pending Coach Review"
              : decision === "approved"
                ? "Coach Approved"
                : "Coach Override"}
          </span>
        </div>

        <div className="result-grid">
          <div className="result-box">
            <span>Fitness Level</span>
            <strong className="fitness-result">{predictedLevel}</strong>
          </div>

          <div className="result-box">
            <span>Model Confidence</span>
            <strong>
              {typeof confidence === "number"
                ? `${Math.round(confidence * 100)}%`
                : "--"}
            </strong>
          </div>

          <div className="result-box sport-result">
            <span>Primary Sport Match</span>
            <strong>{topSports[0]?.name || "To Be Reviewed"}</strong>
          </div>
        </div>
      </section>

      <WhiteBoxExplanation
        explanation={assessment?.explanation}
        prediction={assessment?.prediction}
      />

      <TrainingPlan
        plan={assessment?.trainingPlan}
        coachFeedback={coachFeedback}
        onFeedbackChange={setCoachFeedback}
        onSave={handleSaveTrainingPlan}
        saving={planSaving}
      />

      <section className="recommendation-card">
        <h2>📈 Progress since the previous assessment</h2>
        <p className="section-description">
          Comparison uses the previous record for the same student. Sprint and shuttle times improve when they decrease; other displayed test values improve when they increase.
        </p>
        <ProgressComparison current={assessment} previous={previousAssessment} />
      </section>

      {/* SPORTS — White-Box breakdown */}
      <section className="recommendation-card">
        <div className="card-title">
          <div>
            <h2>🎯 Recommended Sports (Machine Learning Classifier)</h2>
            <p className="section-description">
              Algorithmically predicted by Random Forest trained on 1,050 multi-sport youth athletic performance records.
              Each sport&apos;s total match % is broken down into <strong>exact physical-test contributions</strong> below.
            </p>
          </div>
          <span className="white-box-badge">White-box model</span>
        </div>

        <div className="wb-math-note">
          <strong>📐 How the % is calculated:</strong> The Random Forest model assigns a posterior probability to each
          sport. That probability is then split back into additive component contributions using each test&apos;s
          physiological weight — so every percentage point is traceable to a specific physical measurement.
        </div>

        <div className="wb-sports-list">
          {topSports.map((sport, idx) => (
            <div className={`wb-sport-card ${idx === 0 ? "wb-sport-top" : ""}`} key={sport.name}>
              {/* Header row */}
              <div className="wb-sport-header">
                <span className="wb-sport-icon">{sport.icon}</span>
                <div className="wb-sport-title">
                  <strong>{sport.name}</strong>
                  {idx === 0 && <span className="wb-rank-badge">🥇 Best Match</span>}
                  {idx === 1 && <span className="wb-rank-badge wb-rank-2">🥈 Strong Fit</span>}
                  {idx === 2 && <span className="wb-rank-badge wb-rank-3">🥉 Good Fit</span>}
                </div>
                <div className="wb-total-score">
                  <span className="wb-score-num">{sport.score}%</span>
                  <span className="wb-score-label">Overall Match</span>
                </div>
              </div>

              {/* Total bar */}
              <div className="wb-total-bar-wrap">
                <div className="wb-total-bar" style={{ width: `${Math.min(sport.score, 100)}%` }} />
              </div>

              {/* White-box breakdown bars */}
              {sport.whiteBoxBreakdown && sport.whiteBoxBreakdown.length > 0 ? (
                <div className="wb-breakdown">
                  <p className="wb-breakdown-title">Physical Test Contributions → Total {sport.score}%</p>
                  {sport.whiteBoxBreakdown.map((item) => (
                    <div className="wb-row" key={item.component}>
                      <div className="wb-row-label">
                        <span className="wb-component">{item.component}</span>
                        <span className="wb-recorded">{item.recordedValue}</span>
                      </div>
                      <div className="wb-bar-wrap">
                        <div
                          className="wb-bar-fill"
                          style={{ width: `${Math.min((item.contribution / sport.score) * 100, 100)}%` }}
                        />
                      </div>
                      <span className="wb-contribution">{item.contributionLabel}</span>
                      <span className="wb-weight">{item.modelWeight}</span>
                    </div>
                  ))}
                  <p className="wb-equation">
                    ∑ contributions = {sport.whiteBoxBreakdown.map(b => `${b.contribution}%`).join(" + ")} = <strong>{sport.score}%</strong>
                  </p>
                </div>
              ) : (
                <p className="wb-no-breakdown">
                  Run AI Predict to see component-level breakdown for {sport.name}.
                </p>
              )}

              <small className="sport-rule">
                {sport.rule || sport.algorithm || "Random Forest ML Classifier (sports_recommendation_model.pkl)"}
              </small>
            </div>
          ))}
        </div>
      </section>

      {/* WHAT-IF SIMULATOR */}
      <section className="recommendation-card" style={{ border: "1px solid #c7d2fe", background: "#fbfcfe" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
          <div>
            <h2 style={{ color: "#3730a3", display: "flex", alignItems: "center", gap: "8px" }}>
              <span>🔮</span> White-Box &quot;What-If&quot; Target Simulator
            </h2>
            <p className="section-description" style={{ margin: "4px 0 0" }}>
              Test how training improvements dynamically alter the mathematical white-box suitability percentage in real time.
            </p>
          </div>
          <button
            onClick={() => setShowSimulator(!showSimulator)}
            style={{
              background: showSimulator ? "#e0e7ff" : "#4f46e5",
              color: showSimulator ? "#3730a3" : "#fff",
              border: "none",
              borderRadius: "8px",
              padding: "7px 14px",
              fontSize: "13px",
              fontWeight: "600",
              cursor: "pointer",
            }}
          >
            {showSimulator ? "Hide Simulator ▲" : "Launch Simulator ▼"}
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
            <div style={{ marginTop: "16px", padding: "16px", background: "#fff", borderRadius: "10px", border: "1px solid #e0e7ff" }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px", marginBottom: "16px" }}>
                <div>
                  <label style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", fontWeight: "600", color: "#334155" }}>
                    <span>50m Sprint (Speed):</span>
                    <strong style={{ color: "#4f46e5" }}>{simSprint}s</strong>
                  </label>
                  <input
                    type="range"
                    min="5.8"
                    max="11.0"
                    step="0.1"
                    value={simSprint}
                    onChange={(e) => setSimSprint(Number(e.target.value))}
                    style={{ width: "100%", marginTop: "6px" }}
                  />
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", color: "#94a3b8" }}>
                    <span>Fast (5.8s)</span>
                    <span>Slow (11.0s)</span>
                  </div>
                </div>

                <div>
                  <label style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", fontWeight: "600", color: "#334155" }}>
                    <span>Broad Jump (Takeoff Power):</span>
                    <strong style={{ color: "#4f46e5" }}>{simBroadJump} cm</strong>
                  </label>
                  <input
                    type="range"
                    min="130"
                    max="240"
                    step="1"
                    value={simBroadJump}
                    onChange={(e) => setSimBroadJump(Number(e.target.value))}
                    style={{ width: "100%", marginTop: "6px" }}
                  />
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", color: "#94a3b8" }}>
                    <span>130 cm</span>
                    <span>240 cm</span>
                  </div>
                </div>

                <div>
                  <label style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", fontWeight: "600", color: "#334155" }}>
                    <span>Shuttle Run (Agility):</span>
                    <strong style={{ color: "#4f46e5" }}>{simShuttle}s</strong>
                  </label>
                  <input
                    type="range"
                    min="8.5"
                    max="14.0"
                    step="0.1"
                    value={simShuttle}
                    onChange={(e) => setSimShuttle(Number(e.target.value))}
                    style={{ width: "100%", marginTop: "6px" }}
                  />
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", color: "#94a3b8" }}>
                    <span>Agile (8.5s)</span>
                    <span>Slow (14.0s)</span>
                  </div>
                </div>
              </div>

              {/* Dynamic Real-time Calculation Result */}
              <div style={{ background: "#eef2ff", borderRadius: "8px", padding: "14px 18px", border: "1px solid #c7d2fe" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <strong style={{ fontSize: "15px", color: "#312e81" }}>🏃 Simulated Athletics Match Score:</strong>
                    <p style={{ margin: "2px 0 0", fontSize: "12px", color: "#4338ca" }}>
                      Dynamic mathematical decomposition based on target slider adjustments:
                    </p>
                  </div>
                  <div style={{ fontSize: "28px", fontWeight: "800", color: "#4338ca" }}>
                    {simScore}%
                  </div>
                </div>

                <div style={{ marginTop: "12px", display: "flex", gap: "12px", flexWrap: "wrap", fontSize: "12px", color: "#3730a3" }}>
                  <span style={{ background: "#fff", padding: "4px 8px", borderRadius: "6px", border: "1px solid #c7d2fe" }}>
                    Sprint: <strong>+{simSprintPart}%</strong> (45% weight)
                  </span>
                  <span style={{ background: "#fff", padding: "4px 8px", borderRadius: "6px", border: "1px solid #c7d2fe" }}>
                    Broad Jump: <strong>+{simJumpPart}%</strong> (35% weight)
                  </span>
                  <span style={{ background: "#fff", padding: "4px 8px", borderRadius: "6px", border: "1px solid #c7d2fe" }}>
                    Shuttle Run: <strong>+{simShuttlePart}%</strong> (20% weight)
                  </span>
                </div>

                <p style={{ margin: "10px 0 0", fontSize: "12px", fontFamily: "monospace", color: "#4f46e5" }}>
                  ∑ Decomposition: {simSprintPart}% + {simJumpPart}% + {simShuttlePart}% = {simScore}%
                </p>
              </div>
            </div>
          );
        })()}
      </section>

      {/* IMPROVEMENT */}
      <section className="recommendation-card">
        <div className="card-title">
          <div>
            <h2>🎯 Improvement Focus Areas</h2>
            <p>Areas that may benefit from additional targeted training this semester.</p>
          </div>
        </div>

        <div className="improvement-grid">
          <div className="improvement-item" style={{ borderColor: "#bfdbfe", background: "#eff6ff" }}>
            <div className="improvement-icon-wrap" style={{ background: "#dbeafe" }}>🏃</div>
            <div className="improvement-body">
              <strong>Sprint Speed</strong>
              <p>Work on acceleration and running technique with interval drills.</p>
            </div>
          </div>

          <div className="improvement-item" style={{ borderColor: "#bbf7d0", background: "#f0fdf4" }}>
            <div className="improvement-icon-wrap" style={{ background: "#dcfce7" }}>💪</div>
            <div className="improvement-body">
              <strong>Core Strength</strong>
              <p>Improve plank endurance and trunk stability with progressive exercises.</p>
            </div>
          </div>

          <div className="improvement-item" style={{ borderColor: "#fed7aa", background: "#fff7ed" }}>
            <div className="improvement-icon-wrap" style={{ background: "#ffedd5" }}>🫁</div>
            <div className="improvement-body">
              <strong>Endurance</strong>
              <p>Include regular aerobic conditioning sessions to build base capacity.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ATHLETIC RADAR POLYGON — moved lower as requested */}
      <section className="recommendation-card">
        <h2>📊 Athletic Performance Polygon</h2>
        <p className="section-description">
          Six-axis fitness polygon showing the student&apos;s physical capability across Speed, Agility, Muscular Strength, Core, Explosive Power, and Mobility.
        </p>
        <FitnessRadarChart assessment={assessment} size={340} />
      </section>

      {/* COACH REVIEW */}
      <section className="coach-review-card">
        <div>
          <h2>Coach Review &amp; Human-in-the-Loop Validation</h2>
          <p>
            This AI-assisted recommendation requires coach validation. As an educator/coach, you have the final authority to either approve the AI recommendation or override it based on your athletic judgment.
          </p>
        </div>

        {decision === "pending" && !showOverrideForm && (
          <div className="review-actions">
            <button
              className="override-button"
              onClick={handleOpenOverride}
              disabled={reviewLoading}
            >
              ✍️ Override Recommendation
            </button>

            <button
              className="approve-button"
              onClick={handleApprove}
              disabled={reviewLoading}
            >
              {reviewLoading ? "Saving..." : "✓ Approve AI Recommendation"}
            </button>
          </div>
        )}

        {/* OVERRIDE FORM */}
        {showOverrideForm && (
          <div style={{
            background: "#fff",
            border: "1px solid #f97316",
            borderRadius: "12px",
            padding: "20px",
            marginTop: "16px",
            boxShadow: "0 4px 12px rgba(249, 115, 22, 0.1)",
          }}>
            <h3 style={{ margin: "0 0 10px", color: "#c2410c", fontSize: "16px" }}>
              ✍️ Coach Override: Select Alternative Sport &amp; State Reason
            </h3>
            <p style={{ fontSize: "13px", color: "#64748b", margin: "0 0 14px" }}>
              Explain your coaching rationale. This feedback will be recorded in the database and displayed on the student and parent portals.
            </p>

            <div style={{ marginBottom: "14px" }}>
              <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#334155", marginBottom: "6px" }}>
                Select Alternative Recommended Sport:
              </label>
              <select
                value={overrideSport}
                onChange={(e) => setOverrideSport(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  fontSize: "14px",
                  background: "#fff",
                }}
              >
                <option value="Cricket">🏏 Cricket</option>
                <option value="Football">⚽ Football</option>
                <option value="Athletics">🏃 Athletics (Track & Field)</option>
                <option value="Basketball">🏀 Basketball</option>
                <option value="Badminton">🏸 Badminton</option>
                <option value="Swimming">🏊 Swimming</option>
                <option value="Volleyball">🏐 Volleyball</option>
                <option value="Kabaddi">🤼 Kabaddi</option>
                <option value="Table Tennis">🏓 Table Tennis</option>
              </select>
            </div>

            <div style={{ marginBottom: "16px" }}>
              <label style={{ display: "block", fontSize: "13px", fontWeight: "600", color: "#334155", marginBottom: "6px" }}>
                Coach Justification / Notes for Student &amp; Parents: *
              </label>
              <textarea
                rows="3"
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                placeholder="E.g., Student demonstrates exceptional hand-eye coordination and tactical awareness in cricket; advised cricket training despite higher sprint metric."
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  fontSize: "13px",
                  fontFamily: "inherit",
                  resize: "vertical",
                }}
              />
            </div>

            <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
              <button
                type="button"
                onClick={handleCancelOverride}
                style={{
                  padding: "8px 16px",
                  borderRadius: "8px",
                  border: "1px solid #cbd5e1",
                  background: "#f1f5f9",
                  color: "#475569",
                  cursor: "pointer",
                  fontWeight: "600",
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmitOverride}
                disabled={reviewLoading}
                style={{
                  padding: "8px 18px",
                  borderRadius: "8px",
                  border: "none",
                  background: "#ea580c",
                  color: "#fff",
                  cursor: "pointer",
                  fontWeight: "600",
                }}
              >
                {reviewLoading ? "Saving..." : "Save Coach Override"}
              </button>
            </div>
          </div>
        )}

        {decision === "approved" && (
          <div className="decision-success" style={{ marginTop: "16px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <strong>✓ Recommendation approved by coach</strong>
                <p style={{ margin: "4px 0 0", fontSize: "13px", opacity: 0.9 }}>
                  AI Guidance ({topSports[0]?.name || "Sport"}) confirmed and published to student and parent dashboards.
                </p>
              </div>
              <button
                onClick={handleOpenOverride}
                style={{
                  background: "#fff",
                  border: "1px solid #16a34a",
                  color: "#16a34a",
                  borderRadius: "6px",
                  padding: "6px 12px",
                  fontSize: "12px",
                  fontWeight: "600",
                  cursor: "pointer",
                }}
              >
                Change to Override
              </button>
            </div>
          </div>
        )}

        {decision === "override" && !showOverrideForm && (
          <div className="decision-warning" style={{ marginTop: "16px", background: "#fff7ed", border: "1px solid #fb923c" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <strong style={{ color: "#9a3412" }}>
                  ⚠️ Coach Override Applied: {savedOverrideSport || overrideSport}
                </strong>
                <p style={{ margin: "6px 0", fontSize: "13px", color: "#7c2d12" }}>
                  <strong>AI Suggestion:</strong> {topSports[0]?.name || "Athletics"} ({topSports[0]?.score}%) → <strong>Coach Selected:</strong> {savedOverrideSport || overrideSport}
                </p>
                {(savedOverrideReason || overrideReason) && (
                  <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#7c2d12", fontStyle: "italic" }}>
                    &quot;{savedOverrideReason || overrideReason}&quot;
                  </p>
                )}
                <small style={{ display: "block", marginTop: "8px", color: "#9a3412" }}>
                  Impact: Student and parent portals will display the coach&apos;s chosen sport alongside this professional note.
                </small>
              </div>
              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  onClick={handleOpenOverride}
                  style={{
                    background: "#fff",
                    border: "1px solid #ea580c",
                    color: "#ea580c",
                    borderRadius: "6px",
                    padding: "6px 10px",
                    fontSize: "12px",
                    fontWeight: "600",
                    cursor: "pointer",
                  }}
                >
                  Edit Note
                </button>
                <button
                  onClick={handleApprove}
                  style={{
                    background: "#fff",
                    border: "1px solid #16a34a",
                    color: "#16a34a",
                    borderRadius: "6px",
                    padding: "6px 10px",
                    fontSize: "12px",
                    fontWeight: "600",
                    cursor: "pointer",
                  }}
                >
                  Switch to Approve
                </button>
              </div>
            </div>
          </div>
        )}

        <button
          onClick={() => generateFitnessReport(assessment)}
          style={{
            marginTop: "20px",
            padding: "12px 20px",
            borderRadius: "8px",
            border: "none",
            cursor: "pointer",
            fontWeight: "600",
          }}
        >
          📄 Download Fitness Report
        </button>
      </section>
    </div>
  );
}

export default RecommendationPage;
