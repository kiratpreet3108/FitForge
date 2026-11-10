export function ProgressComparison({ current, previous }) {
  if (!previous) {
    return (
      <p className="section-description">
        This is the first recorded assessment for this student. Complete the four-week plan, then reassess using the same tests to view progress.
      </p>
    );
  }

  const comparisonMetrics = [
    { label: "Push-ups", current: current.pushups, previous: previous.pushups, unit: "", higherIsBetter: true },
    { label: "Plank", current: current.plank, previous: previous.plank, unit: " sec", higherIsBetter: true },
    { label: "Sprint", current: current.sprint, previous: previous.sprint, unit: " sec", higherIsBetter: false },
    { label: "Shuttle run", current: current.shuttle, previous: previous.shuttle, unit: " sec", higherIsBetter: false },
  ];

  return (
    <div className="progress-grid">
      {comparisonMetrics.map((metric) => {
        const change = Number(metric.current) - Number(metric.previous);
        const improved = metric.higherIsBetter ? change > 0 : change < 0;
        const unchanged = change === 0;
        return (
          <div className="progress-item" key={metric.label}>
            <span>{metric.label}</span>
            <strong>{metric.current}{metric.unit}</strong>
            <small>Previous: {metric.previous}{metric.unit}</small>
            <b className={unchanged ? "neutral" : improved ? "positive" : "needs-review"}>
              {unchanged ? "No change" : `${improved ? "Improved" : "Review"}: ${Math.abs(change).toFixed(1)}${metric.unit}`}
            </b>
          </div>
        );
      })}
    </div>
  );
}

export default ProgressComparison;
