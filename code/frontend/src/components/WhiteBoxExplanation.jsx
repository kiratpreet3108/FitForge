export function WhiteBoxExplanation({ explanation, prediction }) {
  const probabilities = prediction?.class_probabilities || {};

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
      <div className="card-title">
        <div>
          <h2>🔎 Why this fitness result?</h2>
          <p>Every displayed score comes from a visible calculation using this student&apos;s assessment.</p>
        </div>
        <span className="white-box-badge">White-box explanation</span>
      </div>

      <p className="explanation-summary">{explanation.resultExplanation}</p>

      <div className="evidence-grid">
        {explanation.modelInputs?.map((item) => (
          <article className="evidence-item" key={item.name}>
            <div className="evidence-heading">
              <strong>{item.name}</strong>
              <b>{item.derivedScore}/100</b>
            </div>
            <p><b>Recorded:</b> {item.value} {item.unit}</p>
            <p><b>Calculation:</b> {item.formula}</p>
            <small>{item.meaning}</small>
          </article>
        ))}
      </div>

      <div className="probability-section">
        <h3>Calibrated class probabilities</h3>
        <p>These show the model&apos;s relative certainty between fitness classes; they are not a talent rating.</p>
        {Object.entries(probabilities).map(([label, probability]) => (
          <div className="probability-row" key={label}>
            <span>{label}</span>
            <div className="probability-track">
              <div style={{ width: `${Math.round(Number(probability) * 100)}%` }} />
            </div>
            <b>{Math.round(Number(probability) * 100)}%</b>
          </div>
        ))}
      </div>

      <div className="context-inputs">
        <h3>Other recorded context</h3>
        <ul>{explanation.contextualInputs?.map((item) => <li key={item}>{item}</li>)}</ul>
      </div>

      <div className="explanation-notice">
        <strong>Important limits</strong>
        <ul>{explanation.limitations?.map((item) => <li key={item}>{item}</li>)}</ul>
      </div>
    </section>
  );
}

export default WhiteBoxExplanation;
