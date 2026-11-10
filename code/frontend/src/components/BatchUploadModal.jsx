import { useState } from "react";
import api from "../services/api";

export function BatchUploadModal({ isOpen, onClose, onUploadSuccess }) {
  const [csvFile, setCsvFile] = useState(null);
  const [parsedRows, setParsedRows] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState(null);

  if (!isOpen) return null;

  const handleDownloadTemplate = () => {
    window.open(`${api.baseUrl}/api/assessments/template.csv`, "_blank");
  };

  const parseCsvText = (text) => {
    const lines = text.trim().split(/\r?\n/);
    if (lines.length < 2) throw new Error("CSV file must contain a header row and at least one data row.");

    const headers = lines[0].split(",").map((h) => h.trim());
    const items = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      const values = line.split(",").map((v) => v.trim());
      const row = {};
      headers.forEach((h, idx) => {
        row[h] = values[idx] || "";
      });
      items.push(row);
    }
    return items;
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setCsvFile(file);
    setMessage(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const rows = parseCsvText(event.target.result);
        setParsedRows(rows);
      } catch (err) {
        setMessage({ type: "error", text: err.message });
      }
    };
    reader.readAsText(file);
  };

  const handleUpload = async () => {
    if (parsedRows.length === 0) return;
    setUploading(true);
    setMessage(null);

    try {
      const res = await api.batchUploadAssessments(parsedRows);
      setMessage({
        type: "success",
        text: `Successfully imported & processed ${res.savedCount} assessments with ML sport predictions!`,
      });
      if (onUploadSuccess) onUploadSuccess(res.assessments);
    } catch (err) {
      setMessage({ type: "error", text: err.message || "Batch upload failed" });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(15, 23, 42, 0.65)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        padding: "20px",
      }}
    >
      <div
        style={{
          background: "#ffffff",
          borderRadius: "14px",
          width: "100%",
          maxWidth: "680px",
          padding: "28px",
          boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.2)",
          maxHeight: "90vh",
          overflowY: "auto",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
          <h2 style={{ margin: 0, fontSize: "1.4rem", color: "#1e293b" }}>📂 Batch CSV Assessment Import</h2>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              fontSize: "1.5rem",
              cursor: "pointer",
              color: "#64748b",
            }}
          >
            ×
          </button>
        </div>

        <p style={{ color: "#64748b", fontSize: "0.95rem", marginBottom: "18px" }}>
          Assess entire sports classes or team cohorts in bulk. Upload a standardized CSV of Khelo India fitness test records.
        </p>

        <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
          <button
            type="button"
            onClick={handleDownloadTemplate}
            style={{
              padding: "9px 15px",
              background: "#f1f5f9",
              border: "1px solid #cbd5e1",
              borderRadius: "8px",
              fontSize: "0.9rem",
              cursor: "pointer",
              fontWeight: "600",
              color: "#334155",
            }}
          >
            📥 Download Sample Template (.csv)
          </button>
        </div>

        <div
          style={{
            border: "2px dashed #cbd5e1",
            borderRadius: "10px",
            padding: "24px",
            textAlign: "center",
            background: "#f8fafc",
            marginBottom: "20px",
          }}
        >
          <input
            type="file"
            accept=".csv"
            id="csv-file-input"
            onChange={handleFileChange}
            style={{ display: "none" }}
          />
          <label
            htmlFor="csv-file-input"
            style={{
              cursor: "pointer",
              display: "inline-block",
              padding: "10px 20px",
              background: "#2563eb",
              color: "#ffffff",
              borderRadius: "8px",
              fontWeight: "600",
              fontSize: "0.95rem",
            }}
          >
            {csvFile ? `Selected: ${csvFile.name}` : "Choose CSV File"}
          </label>
          <p style={{ marginTop: "10px", fontSize: "0.85rem", color: "#64748b" }}>
            Accepts standard Khelo India test records (.csv)
          </p>
        </div>

        {message && (
          <div
            style={{
              padding: "14px 18px",
              borderRadius: "8px",
              marginBottom: "16px",
              fontSize: "0.95rem",
              background: message.type === "success" ? "#ecfdf5" : "#fef2f2",
              color: message.type === "success" ? "#065f46" : "#991b1b",
              border: `1px solid ${message.type === "success" ? "#a7f3d0" : "#fecaca"}`,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span>{message.text}</span>
            {message.type === "success" && (
              <button
                type="button"
                onClick={onClose}
                style={{
                  padding: "6px 12px",
                  background: "#059669",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "6px",
                  fontWeight: "600",
                  cursor: "pointer",
                }}
              >
                View in Dashboard →
              </button>
            )}
          </div>
        )}

        {parsedRows.length > 0 && (
          <div style={{ marginBottom: "20px" }}>
            <h4 style={{ margin: "0 0 10px 0", color: "#334155" }}>
              Preview ({parsedRows.length} students detected)
            </h4>
            <div style={{ maxHeight: "160px", overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "8px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
                <thead>
                  <tr style={{ background: "#f8fafc", textAlign: "left", color: "#475569" }}>
                    <th style={{ padding: "8px 12px" }}>Student</th>
                    <th style={{ padding: "8px 12px" }}>Sprint</th>
                    <th style={{ padding: "8px 12px" }}>Jump</th>
                    <th style={{ padding: "8px 12px" }}>Push-ups</th>
                    <th style={{ padding: "8px 12px" }}>Plank</th>
                  </tr>
                </thead>
                <tbody>
                  {parsedRows.slice(0, 5).map((row, idx) => (
                    <tr key={idx} style={{ borderTop: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "8px 12px", fontWeight: "600" }}>{row.student}</td>
                      <td style={{ padding: "8px 12px" }}>{row.sprint}s</td>
                      <td style={{ padding: "8px 12px" }}>{row.broadJump} cm</td>
                      <td style={{ padding: "8px 12px" }}>{row.pushups}</td>
                      <td style={{ padding: "8px 12px" }}>{row.plank}s</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
          <button
            type="button"
            onClick={onClose}
            disabled={uploading}
            style={{
              padding: "10px 18px",
              borderRadius: "8px",
              border: "1px solid #cbd5e1",
              background: "#ffffff",
              cursor: "pointer",
              fontWeight: "600",
            }}
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleUpload}
            disabled={uploading || parsedRows.length === 0}
            style={{
              padding: "10px 20px",
              borderRadius: "8px",
              border: "none",
              background: "#2563eb",
              color: "#ffffff",
              cursor: uploading || parsedRows.length === 0 ? "not-allowed" : "pointer",
              fontWeight: "600",
            }}
          >
            {uploading ? "Processing Batch..." : `Import & Predict (${parsedRows.length})`}
          </button>
        </div>
      </div>
    </div>
  );
}

export default BatchUploadModal;
