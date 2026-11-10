export function TrainingPlan({ plan, coachFeedback, onFeedbackChange, onSave, saving }) {
  if (!plan) return null;

  const areaColors = [
    { bg: "#eff6ff", border: "#bfdbfe", accent: "#2563eb", icon: "🏃" },
    { bg: "#f0fdf4", border: "#bbf7d0", accent: "#16a34a", icon: "💪" },
    { bg: "#fdf4ff", border: "#e9d5ff", accent: "#9333ea", icon: "⚡" },
    { bg: "#fff7ed", border: "#fed7aa", accent: "#ea580c", icon: "🎯" },
  ];

  const sessionDayColor = {
    "Session A": { bg: "#eff6ff", text: "#1d4ed8", border: "#bfdbfe" },
    "Session B": { bg: "#f0fdf4", text: "#15803d", border: "#bbf7d0" },
    "Session C": { bg: "#fdf4ff", text: "#7e22ce", border: "#e9d5ff" },
  };

  return (
    <section className="recommendation-card training-plan-card">
      {/* Header */}
      <div className="card-title">
        <div>
          <h2>📅 Personalized 4-Week Training Plan</h2>
          <p>{plan.frequency}</p>
        </div>
        <span className={`plan-badge ${plan.status === "coach-reviewed" ? "reviewed" : "draft"}`}>
          {plan.status === "coach-reviewed" ? "✓ Coach Reviewed" : "📝 Draft for Coach"}
        </span>
      </div>

      {/* Duration Banner */}
      <div className="tp-duration-banner">
        <span className="tp-duration-icon">📆</span>
        <span><strong>Duration:</strong> {plan.duration}</span>
      </div>

      {/* Focus Area Cards */}
      <div className="tp-focus-grid">
        {plan.focusAreas?.map((area, idx) => {
          const colors = areaColors[idx % areaColors.length];
          const pct = Math.min(100, Math.max(0, area.score));
          return (
            <div
              key={area.key}
              className="tp-focus-card"
              style={{ background: colors.bg, borderColor: colors.border }}
            >
              <div className="tp-focus-header">
                <div className="tp-focus-title">
                  <span className="tp-focus-icon">{colors.icon}</span>
                  <strong>{area.name}</strong>
                </div>
                <span className="tp-focus-score" style={{ color: colors.accent }}>
                  {area.score}<span style={{ fontSize: "11px", fontWeight: 500 }}>/100</span>
                </span>
              </div>

              {/* Mini score bar */}
              <div className="tp-score-track">
                <div className="tp-score-fill" style={{ width: `${pct}%`, background: colors.accent }} />
              </div>

              <div className="tp-focus-info">
                <div className="tp-starting-point">
                  <span className="tp-sp-label">Starting point</span>
                  <span className="tp-sp-val">{area.current}</span>
                </div>
                <p className="tp-goal-text">{area.goal}</p>
              </div>

              {area.sessions?.length > 0 && (
                <ul className="tp-session-list">
                  {area.sessions.map((session) => (
                    <li key={session}>
                      <span className="tp-session-dot" style={{ background: colors.accent }} />
                      {session}
                    </li>
                  ))}
                </ul>
              )}

              {area.safety && (
                <div className="tp-safety-note">
                  <span>⚠️</span> {area.safety}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Weekly Schedule */}
      {plan.weeklySchedule?.length > 0 && (
        <div className="tp-schedule-section">
          <h3 className="tp-section-title">🗓️ Weekly Session Rhythm</h3>
          <div className="tp-schedule-grid">
            {plan.weeklySchedule.map((session) => {
              const c = sessionDayColor[session.day] || { bg: "#f8fafc", text: "#1e293b", border: "#e2e8f0" };
              return (
                <div
                  key={session.day}
                  className="tp-schedule-card"
                  style={{ background: c.bg, borderColor: c.border }}
                >
                  <div className="tp-sday" style={{ color: c.text }}>{session.day}</div>
                  <div className="tp-sactivity">{session.activity}</div>
                  <div className="tp-sduration">{session.duration}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Coach Feedback */}
      {onFeedbackChange && (
        <div className="tp-coach-feedback">
          <label className="tp-feedback-label" htmlFor="coach-feedback">
            💬 Coach Notes &amp; Adjustments
          </label>
          <textarea
            id="coach-feedback"
            className="tp-feedback-textarea"
            value={coachFeedback}
            onChange={(e) => onFeedbackChange(e.target.value)}
            maxLength={1000}
            placeholder="e.g. Use incline push-ups, reduce running volume, add school-team drills..."
          />
        </div>
      )}

      {/* Footer */}
      <div className="tp-footer">
        <p className="tp-disclaimer">
          <span>ℹ️</span> {plan.disclaimer}
        </p>
        {onSave && (
          <button className="tp-save-btn" onClick={onSave} disabled={saving}>
            {saving ? "Saving..." : "💾 Save Coach Plan"}
          </button>
        )}
      </div>
    </section>
  );
}

export default TrainingPlan;
