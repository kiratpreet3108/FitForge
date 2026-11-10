export function FitnessRadarChart({ assessment, size = 320 }) {
  if (!assessment) return null;

  // Extract or calculate 0-100 scores for the 6 core athletic dimensions
  const pushups = Number(assessment.pushups || 25);
  const situps = Number(assessment.situps || 30);
  const plank = Number(assessment.plank || 60);
  const shuttle = Number(assessment.shuttle || 11.5);
  const sprint = Number(assessment.sprint || 8.0);
  const broadJump = Number(assessment.broadJump || 185);
  const flexibility = Number(assessment.flexibility || 25);

  const clamp = (v) => Math.max(10, Math.min(100, Math.round(v)));

  const axes = [
    {
      label: "Speed",
      score: clamp(100 - ((sprint - 6.0) / 6.0) * 100),
      raw: `${sprint}s (Sprint)`,
    },
    {
      label: "Agility",
      score: clamp(100 - ((shuttle - 8.5) / 10.0) * 100),
      raw: `${shuttle}s (Shuttle)`,
    },
    {
      label: "Strength",
      score: clamp(((pushups / 40) * 100 + (situps / 40) * 100) / 2),
      raw: `${pushups} push-ups`,
    },
    {
      label: "Core",
      score: clamp((plank / 120) * 100),
      raw: `${plank}s plank`,
    },
    {
      label: "Power",
      score: clamp((broadJump / 230) * 100),
      raw: `${broadJump} cm jump`,
    },
    {
      label: "Mobility",
      score: clamp(flexibility * 2.5),
      raw: `${flexibility} cm reach`,
    },
  ];

  const center = size / 2;
  const radius = center - 45;
  const numAxes = axes.length;
  const angleStep = (Math.PI * 2) / numAxes;

  // Generate concentric grid rings (20%, 40%, 60%, 80%, 100%)
  const rings = [0.2, 0.4, 0.6, 0.8, 1.0];

  const getCoordinates = (valueRatio, index) => {
    const angle = index * angleStep - Math.PI / 2;
    const r = radius * valueRatio;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
    };
  };

  const polygonPoints = axes
    .map((axis, i) => {
      const { x, y } = getCoordinates(axis.score / 100, i);
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", margin: "1rem 0" }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ overflow: "visible" }}>
        {/* Background Rings */}
        {rings.map((ring) => {
          const points = axes
            .map((_, i) => {
              const { x, y } = getCoordinates(ring, i);
              return `${x},${y}`;
            })
            .join(" ");
          return (
            <polygon
              key={ring}
              points={points}
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="1"
              strokeDasharray={ring === 1.0 ? "none" : "3,3"}
            />
          );
        })}

        {/* Axis Spokes */}
        {axes.map((axis, i) => {
          const { x, y } = getCoordinates(1.0, i);
          const labelAngle = i * angleStep - Math.PI / 2;
          const labelRadius = radius + 22;
          const lx = center + labelRadius * Math.cos(labelAngle);
          const ly = center + labelRadius * Math.sin(labelAngle);

          return (
            <g key={axis.label}>
              <line x1={center} y1={center} x2={x} y2={y} stroke="#cbd5e1" strokeWidth="1" />
              <text
                x={lx}
                y={ly}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="11"
                fontWeight="600"
                fill="#334155"
              >
                {axis.label}
              </text>
            </g>
          );
        })}

        {/* Athlete Data Polygon */}
        <polygon
          points={polygonPoints}
          fill="rgba(37, 99, 235, 0.25)"
          stroke="#2563eb"
          strokeWidth="2.5"
        />

        {/* Vertex Markers with Score Tooltips */}
        {axes.map((axis, i) => {
          const { x, y } = getCoordinates(axis.score / 100, i);
          return (
            <g key={axis.label}>
              <circle cx={x} cy={y} r="4.5" fill="#2563eb" stroke="#ffffff" strokeWidth="1.5" />
              <text
                x={x}
                y={y - 8}
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="#1e40af"
              >
                {axis.score}
              </text>
            </g>
          );
        })}
      </svg>

      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", justifyContent: "center", marginTop: "10px" }}>
        {axes.map((axis) => (
          <div
            key={axis.label}
            style={{
              fontSize: "0.78rem",
              background: "#f1f5f9",
              padding: "4px 8px",
              borderRadius: "6px",
              color: "#475569",
            }}
          >
            <strong>{axis.label}:</strong> {axis.raw}
          </div>
        ))}
      </div>
    </div>
  );
}

export default FitnessRadarChart;
