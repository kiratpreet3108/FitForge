export function TrainingPlan({ plan, coachFeedback, onFeedbackChange, onSave, saving }) {
  if (!plan) return null;

  return (
    <section className="recommendation-card training-plan-card">
      <div className="card-title">
        <div>
          <h2>📅 Personalized four-week training plan</h2>
          <p>{plan.frequency}</p>
        </div>
        <span className="plan-badge">{plan.status === "coach-reviewed" ? "Coach reviewed" : "Draft for coach"}</span>
      </div>

      <p className="plan-duration"><b>Plan duration:</b> {plan.duration}</p>
      <div className="training-focus-grid">
        {plan.focusAreas?.map((area) => (
          <article className="training-focus" key={area.key}>
            <div><strong>{area.name}</strong><b>{area.score}/100</b></div>
            <p><b>Starting point:</b> {area.current}</p>
            <p>{area.goal}</p>
            <ul>{area.sessions?.map((session) => <li key={session}>{session}</li>)}</ul>
            <small>{area.safety}</small>
          </article>
        ))}
      </div>

      <h3 className="schedule-title">Weekly rhythm</h3>
      <div className="weekly-schedule">
        {plan.weeklySchedule?.map((session) => (
          <div key={session.day}>
            <strong>{session.day}</strong>
            <span>{session.activity}</span>
            <small>{session.duration}</small>
          </div>
        ))}
      </div>

      <label className="coach-feedback-label" htmlFor="coach-feedback">Coach notes or adjustments</label>
      <textarea
        id="coach-feedback"
        value={coachFeedback}
        onChange={(event) => onFeedbackChange(event.target.value)}
        maxLength={1000}
        placeholder="For example: use incline push-ups, reduce running volume, or add a school-team drill."
      />
      <div className="plan-save-row">
        <small>{plan.disclaimer}</small>
        <button className="approve-button" onClick={onSave} disabled={saving}>
          {saving ? "Saving..." : "Save coach plan"}
        </button>
      </div>
    </section>
  );
}

export default TrainingPlan;
