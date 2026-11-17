export function ProgressComparison({ current, previous }) {
  if (!previous) {
    return (
      <div className="progress-empty-state">
        <span className="progress-empty-icon">ℹ️</span>
        <div>
          <strong>Baseline Assessment Established</strong>
          <p>
            This is the initial recorded battery assessment for this student. As future PE assessments are recorded, dynamic delta metrics and longitudinal performance progress will be tracked here.
          </p>
        </div>
      </div>
    );
  }

  const comparisonMetrics = [
    {
      label: "Push-ups (Muscular Strength)",
      shortLabel: "Push-ups",
      current: Number(current.pushups ?? 0),
      previous: Number(previous.pushups ?? 0),
      unit: " reps",
      icon: "💪",
      higherIsBetter: true,
    },
    {
      label: "Core Plank (Trunk Endurance)",
      shortLabel: "Plank",
      current: Number(current.plank ?? 0),
      previous: Number(previous.plank ?? 0),
      unit: " sec",
      icon: "🧘",
      higherIsBetter: true,
    },
    {
      label: "50m Sprint (Speed Acceleration)",
      shortLabel: "Sprint",
      current: Number(current.sprint ?? 0),
      previous: Number(previous.sprint ?? 0),
      unit: "s",
      icon: "⚡",
      higherIsBetter: false,
    },
    {
      label: "Shuttle Run (Agility & Stamina)",
      shortLabel: "Shuttle Run",
      current: Number(current.shuttle ?? 0),
      previous: Number(previous.shuttle ?? 0),
      unit: "s",
      icon: "🏃",
      higherIsBetter: false,
    },
  ];

  return (
    <div className="progress-cards-grid">
      {comparisonMetrics.map((metric) => {
        const diff = metric.current - metric.previous;
        const diffAbs = Math.abs(diff).toFixed(1).replace(/\.0$/, "");
        const improved = metric.higherIsBetter ? diff > 0 : diff < 0;
        const declined = metric.higherIsBetter ? diff < 0 : diff > 0;
        const unchanged = diff === 0;

        return (
          <div
            className={`progress-metric-card ${
              unchanged ? "neutral" : improved ? "improved" : "declined"
            }`}
            key={metric.label}
          >
            <div className="progress-card-top">
              <div className="progress-title-wrap">
                <span className="progress-metric-icon">{metric.icon}</span>
                <span className="progress-metric-name">{metric.shortLabel}</span>
              </div>
              <span
                className={`progress-delta-pill ${
                  unchanged ? "neutral" : improved ? "improved" : "declined"
                }`}
              >
                {unchanged
                  ? "▬ No change"
                  : improved
                  ? `▲ Improved ${diffAbs}${metric.unit}`
                  : `▼ Regressed ${diffAbs}${metric.unit}`}
              </span>
            </div>

            <div className="progress-values-row">
              <div className="progress-val-block current">
                <span className="progress-val-lbl">Current Test</span>
                <strong className="progress-val-num">
                  {metric.current}
                  <span className="unit">{metric.unit}</span>
                </strong>
              </div>

              <span className="progress-vs-arrow">vs</span>

              <div className="progress-val-block previous">
                <span className="progress-val-lbl">Prior Session</span>
                <strong className="progress-val-num muted">
                  {metric.previous}
                  <span className="unit">{metric.unit}</span>
                </strong>
              </div>
            </div>

            <div className="progress-bar-track">
              <div
                className="progress-bar-fill"
                style={{
                  width: unchanged
                    ? "50%"
                    : improved
                    ? "75%"
                    : "35%",
                  background: unchanged
                    ? "#94a3b8"
                    : improved
                    ? "linear-gradient(90deg, #10b981, #059669)"
                    : "linear-gradient(90deg, #f59e0b, #ef4444)",
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default ProgressComparison;
