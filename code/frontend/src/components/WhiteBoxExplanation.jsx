export function WhiteBoxExplanation({ explanation, prediction }) {
  const probabilities = prediction?.class_probabilities || {};

  const getScoreColor = (score) => {
    if (score >= 75) return { bg: "#f0fdf4", border: "#86efac", bar: "#22c55e", text: "#15803d" };
    if (score >= 50) return { bg: "#fffbeb", border: "#fcd34d", bar: "#f59e0b", text: "#b45309" };
    return { bg: "#fef2f2", border: "#fca5a5", bar: "#ef4444", text: "#b91c1c" };
  };

  if (!explanation) {
    return (
      <section className="recommendation-card explanation-card">
        <h2>🔎 Why this result?</h2>
        <p className="section-description">
          This assessment was created before transparent explanations were enabled.
          Run the assessment again to generate its evidence panel.
        </p>
      </section>
    );
  }

  return (
    <section className="recommendation-card explanation-card">
      {/* Header */}
      <div className="card-title">
        <div>
          <h2>🔎 Why this fitness result?</h2>
          <p>Every score comes from a visible calculation using this student's recorded data.</p>
        </div>
        <span className="white-box-badge">White-box · Transparent ML</span>
      </div>

      {explanation.resultExplanation && (
        <div className="wb-summary-box">
          <span className="wb-summary-icon">💡</span>
          <p>{explanation.resultExplanation}</p>
        </div>
      )}

      {/* Metric Cards Grid */}
      {explanation.modelInputs?.length > 0 && (
        <div className="wb-metrics-grid">
          {explanation.modelInputs.map((item) => {
            const colors = getScoreColor(item.derivedScore);
            const pct = Math.min(100, Math.max(0, item.derivedScore));
            return (
              <div
                key={item.name}
                className="wb-metric-card"
                style={{ background: colors.bg, borderColor: colors.border }}
              >
                <div className="wb-metric-header">
                  <span className="wb-metric-name">{item.name}</span>
                  <span className="wb-metric-score" style={{ color: colors.text }}>
                    {item.derivedScore}<span style={{ fontSize: "11px", fontWeight: 500 }}>/100</span>
                  </span>
                </div>

                {/* Score Bar */}
                <div className="wb-score-bar-track">
                  <div
                    className="wb-score-bar-fill"
                    style={{ width: `${pct}%`, background: colors.bar }}
                  />
                </div>

                <div className="wb-metric-detail">
                  <div className="wb-detail-row">
                    <span className="wb-detail-label">📏 Recorded</span>
                    <span className="wb-detail-val">{item.value} {item.unit}</span>
                  </div>
                  <div className="wb-formula-box">
                    <span className="wb-formula-label">Formula</span>
                    <span className="wb-formula-text">{item.formula}</span>
                  </div>
                  {item.meaning && (
                    <p className="wb-metric-meaning">{item.meaning}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Class Probabilities */}
      {Object.keys(probabilities).length > 0 && (
        <div className="wb-prob-section">
          <h3 className="wb-section-title">📊 Model Confidence Distribution</h3>
          <p className="wb-section-sub">Model's relative certainty between fitness classes — not a talent rating.</p>
          <div className="wb-prob-bars">
            {Object.entries(probabilities)
              .sort(([, a], [, b]) => Number(b) - Number(a))
              .map(([label, probability]) => {
                const pct = Math.round(Number(probability) * 100);
                const isTop = pct === Math.max(...Object.values(probabilities).map((v) => Math.round(Number(v) * 100)));
                return (
                  <div key={label} className="wb-prob-row">
                    <div className="wb-prob-label-row">
                      <span className="wb-prob-label">
                        {isTop && <span className="wb-prob-star">★ </span>}
                        {label}
                      </span>
                      <span className="wb-prob-pct" style={{ color: isTop ? "#2563eb" : "#64748b" }}>
                        {pct}%
                      </span>
                    </div>
                    <div className="wb-prob-track">
                      <div
                        className="wb-prob-fill"
                        style={{
                          width: `${pct}%`,
                          background: isTop
                            ? "linear-gradient(90deg, #2563eb, #06b6d4)"
                            : "linear-gradient(90deg, #94a3b8, #cbd5e1)",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Context Inputs */}
      {explanation.contextualInputs?.length > 0 && (
        <div className="wb-context-section">
          <h3 className="wb-section-title">📋 Other Recorded Context</h3>
          <div className="wb-context-chips">
            {explanation.contextualInputs.map((item) => (
              <span key={item} className="wb-context-chip">{item}</span>
            ))}
          </div>
        </div>
      )}

      {/* Limitations */}
      {explanation.limitations?.length > 0 && (
        <div className="wb-limits-box">
          <span className="wb-limits-icon">⚠️</span>
          <div>
            <strong>Important Limits</strong>
            <ul className="wb-limits-list">
              {explanation.limitations.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}

export default WhiteBoxExplanation;
