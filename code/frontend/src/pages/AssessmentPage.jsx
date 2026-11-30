import { useState } from "react";
import api from "../services/api";

export function AssessmentPage({ onBack, onAnalyze }) {
  const [entryMode, setEntryMode] = useState("roster"); // "roster" | "custom"
  const [formData, setFormData] = useState({
    student: "",
    customName: "",
    customRollNo: "",
    customCategory: "College / University",
    assessmentDate: new Date().toISOString().split("T")[0],
    age: "",
    height: "",
    weight: "",
    sprint: "",
    shuttle: "",
    pushups: "",
    situps: "",
    plank: "",
    broadJump: "",
    flexibility: "",
    attendance: "95",
    coachRating: "9",
    gender: "",
    gradeLevel: "",
    classParticipationLevel: "High",
    motivationLevel: "High",
    previousSemesterPeGrade: "A",
    healthFitnessKnowledgeScore: "85",
    physicalActivityHours: "10",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const heightInMeters = Number(formData.height) / 100;
  const bmiNum =
    formData.height && formData.weight && heightInMeters > 0
      ? Number(formData.weight) / (heightInMeters * heightInMeters)
      : null;
  const bmi = bmiNum ? bmiNum.toFixed(1) : "--";

  const getBmiCategory = (val) => {
    if (!val) return null;
    if (val < 18.5) return { label: "Underweight", color: "#38bdf8", bg: "#e0f2fe" };
    if (val < 25) return { label: "Optimal / Athletic", color: "#16a34a", bg: "#dcfce7" };
    if (val < 30) return { label: "Overweight", color: "#d97706", bg: "#fef3c7" };
    return { label: "High Risk / Obese", color: "#dc2626", bg: "#fee2e2" };
  };

  const bmiCat = getBmiCategory(bmiNum);

  const loadPreset = (type) => {
    if (type === "elite_sprinter") {
      setFormData({
        student: "STU-001 - Arjun Sharma",
        assessmentDate: new Date().toISOString().split("T")[0],
        age: "15",
        height: "172",
        weight: "62",
        sprint: "6.8",
        shuttle: "9.2",
        pushups: "38",
        situps: "42",
        plank: "115",
        broadJump: "215",
        flexibility: "32",
        attendance: "96",
        coachRating: "9",
        gender: "Male",
        gradeLevel: "10th",
        classParticipationLevel: "High",
        motivationLevel: "High",
        previousSemesterPeGrade: "A",
        healthFitnessKnowledgeScore: "88",
        physicalActivityHours: "12",
      });
    } else if (type === "football_talent") {
      setFormData({
        student: "STU-004 - Rahul Verma",
        assessmentDate: new Date().toISOString().split("T")[0],
        age: "16",
        height: "178",
        weight: "68",
        sprint: "7.1",
        shuttle: "9.6",
        pushups: "35",
        situps: "38",
        plank: "105",
        broadJump: "205",
        flexibility: "28",
        attendance: "94",
        coachRating: "9",
        gender: "Male",
        gradeLevel: "11th",
        classParticipationLevel: "High",
        motivationLevel: "High",
        previousSemesterPeGrade: "A",
        healthFitnessKnowledgeScore: "85",
        physicalActivityHours: "14",
      });
    } else if (type === "badminton_agility") {
      setFormData({
        student: "STU-003 - Simran Kaur",
        assessmentDate: new Date().toISOString().split("T")[0],
        age: "14",
        height: "162",
        weight: "50",
        sprint: "7.9",
        shuttle: "9.1",
        pushups: "24",
        situps: "32",
        plank: "90",
        broadJump: "175",
        flexibility: "36",
        attendance: "92",
        coachRating: "8",
        gender: "Female",
        gradeLevel: "9th",
        classParticipationLevel: "High",
        motivationLevel: "High",
        previousSemesterPeGrade: "A",
        healthFitnessKnowledgeScore: "82",
        physicalActivityHours: "10",
      });
    } else if (type === "college_talent") {
      setEntryMode("custom");
      setFormData({
        student: "Kiratpreet Kaur",
        customName: "Kiratpreet Kaur",
        customRollNo: "COL-101",
        customCategory: "College / University",
        assessmentDate: new Date().toISOString().split("T")[0],
        age: "20",
        height: "168",
        weight: "58",
        sprint: "7.3",
        shuttle: "9.5",
        pushups: "28",
        situps: "35",
        plank: "95",
        broadJump: "195",
        flexibility: "34",
        attendance: "96",
        coachRating: "9",
        gender: "Female",
        gradeLevel: "College 2nd Year",
        classParticipationLevel: "High",
        motivationLevel: "High",
        previousSemesterPeGrade: "A",
        healthFitnessKnowledgeScore: "90",
        physicalActivityHours: "10",
      });
    } else if (type === "developing") {
      setFormData({
        student: "STU-002 - Aman Singh",
        assessmentDate: new Date().toISOString().split("T")[0],
        age: "15",
        height: "165",
        weight: "74",
        sprint: "10.2",
        shuttle: "14.5",
        pushups: "12",
        situps: "15",
        plank: "35",
        broadJump: "140",
        flexibility: "16",
        attendance: "78",
        coachRating: "6",
        gender: "Male",
        gradeLevel: "10th",
        classParticipationLevel: "Medium",
        motivationLevel: "Medium",
        previousSemesterPeGrade: "C",
        healthFitnessKnowledgeScore: "60",
        physicalActivityHours: "3",
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const athleteName = entryMode === "custom"
        ? (formData.customName?.trim() || "Direct Athlete")
        : (formData.student.includes(" - ") ? formData.student.split(" - ")[1] : formData.student);
      
      const athleteCode = entryMode === "custom"
        ? (formData.customRollNo?.trim() || `COL-${Math.floor(100 + Math.random() * 900)}`)
        : (formData.student.split(" - ")[0] || "STU-001");

      const payload = {
        ...formData,
        student: athleteName,
        studentName: athleteName,
        studentCode: athleteCode,
      };

      const assessmentResult = await api.createAssessment(payload);
      const savedAssessment = assessmentResult.assessment;
      const predictionResult = await api.predictAssessment(savedAssessment.id);

      onAnalyze(predictionResult.assessment || savedAssessment);
    } catch (error) {
      console.error("ASSESSMENT / ML ERROR:", error);
      alert(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="assessment-page">
      {/* HEADER SECTION */}
      <div className="assessment-header-banner">
        <div className="header-meta">
          <button className="back-button" onClick={onBack}>
            ← Back to Cohort Dashboard
          </button>
          <div className="header-badge">🏅 Khelo India / CBSE Standard Battery</div>
        </div>

        <div className="header-content">
          <h1>Student Physical Fitness Assessment</h1>
          <p>
            Capture biometric data and physical test battery to generate explainable AI sports talent recommendations.
          </p>
        </div>

        {/* 1-CLICK DEMO FILLER TOOLBAR */}
        <div className="preset-toolbar">
          <span className="preset-label">⚡ Fast Demo Presets:</span>
          <button type="button" className="preset-btn sprinter" onClick={() => loadPreset("elite_sprinter")}>
            🏃 Elite Sprinter (Arjun)
          </button>
          <button type="button" className="preset-btn football" onClick={() => loadPreset("football_talent")}>
            ⚽ Football Prospect (Rahul)
          </button>
          <button type="button" className="preset-btn badminton" onClick={() => loadPreset("badminton_agility")}>
            🏸 Agility Star (Simran)
          </button>
          <button type="button" className="preset-btn college" onClick={() => loadPreset("college_talent")}>
            🎓 College Athlete (Direct Entry)
          </button>
          <button type="button" className="preset-btn dev" onClick={() => loadPreset("developing")}>
            📈 Baseline Performer (Aman)
          </button>
        </div>
      </div>

      <form className="assessment-form" onSubmit={handleSubmit}>
        {/* SECTION 1: STUDENT IDENTIFICATION */}
        <section className="form-card athletic-card">
          <div className="card-header-flex">
            <div>
              <h2><span className="section-step-num">01</span> Athlete Identification</h2>
              <p className="section-description">Select student from school roster or enter custom candidate metrics directly.</p>
            </div>
            <span className="section-badge">Demographics</span>
          </div>

          <div className="athlete-mode-toggle">
            <button
              type="button"
              className={`athlete-mode-btn ${entryMode === "roster" ? "active" : ""}`}
              onClick={() => setEntryMode("roster")}
            >
              🏫 School Roster Candidates
            </button>
            <button
              type="button"
              className={`athlete-mode-btn ${entryMode === "custom" ? "active" : ""}`}
              onClick={() => setEntryMode("custom")}
            >
              ✍️ Direct Entry (Any Student / College Athlete)
            </button>
          </div>

          <div className="form-grid">
            {entryMode === "roster" ? (
              <div className="field full-width">
                <label>Select Student Roster Candidate *</label>
                <select
                  name="student"
                  value={formData.student}
                  onChange={handleChange}
                  required={entryMode === "roster"}
                >
                  <option value="">-- Choose Student --</option>
                  <option value="STU-001 - Arjun Sharma">STU-001 - Arjun Sharma (Class 10-A)</option>
                  <option value="STU-002 - Aman Singh">STU-002 - Aman Singh (Class 10-B)</option>
                  <option value="STU-003 - Simran Kaur">STU-003 - Simran Kaur (Class 9-C)</option>
                  <option value="STU-004 - Rahul Verma">STU-004 - Rahul Verma (Class 11-A)</option>
                  <option value="STU-005 - Neha Patel">STU-005 - Neha Patel (Class 8-B)</option>
                  <option value="STU-006 - Karan Johar">STU-006 - Karan Johar (Class 11-C)</option>
                </select>
              </div>
            ) : (
              <>
                <div className="field">
                  <label>Athlete / Candidate Full Name *</label>
                  <input
                    type="text"
                    name="customName"
                    placeholder="e.g. Kiratpreet Kaur"
                    value={formData.customName || ""}
                    onChange={handleChange}
                    required={entryMode === "custom"}
                  />
                </div>

                <div className="field">
                  <label>Athlete ID / College Roll No (Optional)</label>
                  <input
                    type="text"
                    name="customRollNo"
                    placeholder="e.g. COL-101 / Roll No"
                    value={formData.customRollNo || ""}
                    onChange={handleChange}
                  />
                </div>

                <div className="field">
                  <label>Cohort / Institution Category *</label>
                  <select
                    name="customCategory"
                    value={formData.customCategory || "College / University"}
                    onChange={handleChange}
                  >
                    <option value="Middle School">Middle School (6th - 8th)</option>
                    <option value="High School">High School (9th - 10th)</option>
                    <option value="Senior Secondary">Senior Secondary (11th - 12th)</option>
                    <option value="College / University">College / University (Undergraduate)</option>
                    <option value="Open / Adult Athlete">Open / Adult Athlete</option>
                  </select>
                </div>
              </>
            )}

            <div className="field">
              <label>Assessment Date *</label>
              <input
                type="date"
                name="assessmentDate"
                value={formData.assessmentDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="field">
              <label>Athlete Age (Years) *</label>
              <input
                type="number"
                name="age"
                placeholder="e.g. 19"
                min="6"
                max="50"
                value={formData.age}
                onChange={handleChange}
                required
              />
            </div>

            <div className="field">
              <label>Gender *</label>
              <select name="gender" value={formData.gender} onChange={handleChange} required>
                <option value="">Select gender</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="field">
              <label>Grade / Study Year *</label>
              <select name="gradeLevel" value={formData.gradeLevel} onChange={handleChange} required>
                <option value="">Select level</option>
                {[
                  "8th Grade",
                  "9th Grade",
                  "10th Grade",
                  "11th Grade",
                  "12th Grade",
                  "College 1st Year",
                  "College 2nd Year",
                  "College 3rd Year",
                  "College 4th Year",
                  "Open Athlete"
                ].map((grade) => (
                  <option key={grade} value={grade}>{grade}</option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* SECTION 2: ANTHROPOMETRY & BMI */}
        <section className="form-card athletic-card">
          <div className="card-header-flex">
            <div>
              <h2><span className="section-step-num">02</span> Anthropometry &amp; Biometrics</h2>
              <p className="section-description">Stature and mass measurements automatically compute body composition.</p>
            </div>
            <span className="section-badge">Biometrics</span>
          </div>

          <div className="form-grid three-columns">
            <div className="field">
              <label>Standing Height (cm) *</label>
              <div className="input-with-unit">
                <input
                  type="number"
                  name="height"
                  placeholder="e.g. 172"
                  min="50"
                  max="250"
                  step="0.1"
                  value={formData.height}
                  onChange={handleChange}
                  required
                />
                <span className="unit-tag">cm</span>
              </div>
            </div>

            <div className="field">
              <label>Body Weight (kg) *</label>
              <div className="input-with-unit">
                <input
                  type="number"
                  name="weight"
                  placeholder="e.g. 62"
                  min="10"
                  max="200"
                  step="0.1"
                  value={formData.weight}
                  onChange={handleChange}
                  required
                />
                <span className="unit-tag">kg</span>
              </div>
            </div>

            {/* LIVE DYNAMIC BMI GAUGE */}
            <div className="bmi-live-card">
              <div className="bmi-header-text">
                <span>Calculated BMI</span>
                {bmiCat && (
                  <span className="bmi-category-badge" style={{ color: bmiCat.color, background: bmiCat.bg }}>
                    {bmiCat.label}
                  </span>
                )}
              </div>
              <div className="bmi-metric-val">{bmi}</div>
              <div className="bmi-spectrum-bar">
                <div className="bar-segment under" title="Underweight (&lt;18.5)"></div>
                <div className="bar-segment normal" title="Normal (18.5 - 24.9)"></div>
                <div className="bar-segment over" title="Overweight (25 - 29.9)"></div>
                <div className="bar-segment obese" title="Obese (&ge;30)"></div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: PHYSICAL FITNESS BATTERY TESTS */}
        <section className="form-card athletic-card">
          <div className="card-header-flex">
            <div>
              <h2><span className="section-step-num">03</span> National Sports Fitness Battery</h2>
              <p className="section-description">
                Standard Khelo India physical capability tests evaluating speed, power, core, and agility.
              </p>
            </div>
            <span className="section-badge highlighted">ML Input Features</span>
          </div>

          <div className="form-grid three-columns">
            <div className="field test-card-box">
              <div className="test-icon-header">
                <span className="test-emoji">⚡</span>
                <label>50m Dash (Sprint)</label>
              </div>
              <div className="input-with-unit">
                <input
                  type="number"
                  name="sprint"
                  placeholder="e.g. 7.2"
                  min="1"
                  max="60"
                  step="0.01"
                  value={formData.sprint}
                  onChange={handleChange}
                  required
                />
                <span className="unit-tag">sec</span>
              </div>
              <small className="field-hint">Lower time = greater acceleration</small>
            </div>

            <div className="field test-card-box">
              <div className="test-icon-header">
                <span className="test-emoji">🔄</span>
                <label>4x10m Shuttle Run</label>
              </div>
              <div className="input-with-unit">
                <input
                  type="number"
                  name="shuttle"
                  placeholder="e.g. 10.2"
                  min="1"
                  max="120"
                  step="0.01"
                  value={formData.shuttle}
                  onChange={handleChange}
                  required
                />
                <span className="unit-tag">sec</span>
              </div>
              <small className="field-hint">Lateral agility &amp; decelerative change of direction</small>
            </div>

            <div className="field test-card-box">
              <div className="test-icon-header">
                <span className="test-emoji">🦘</span>
                <label>Standing Broad Jump</label>
              </div>
              <div className="input-with-unit">
                <input
                  type="number"
                  name="broadJump"
                  placeholder="e.g. 200"
                  min="0"
                  max="500"
                  step="0.1"
                  value={formData.broadJump}
                  onChange={handleChange}
                  required
                />
                <span className="unit-tag">cm</span>
              </div>
              <small className="field-hint">Explosive lower body power</small>
            </div>

            <div className="field test-card-box">
              <div className="test-icon-header">
                <span className="test-emoji">💪</span>
                <label>Push-ups (1 Min)</label>
              </div>
              <div className="input-with-unit">
                <input
                  type="number"
                  name="pushups"
                  placeholder="e.g. 28"
                  min="0"
                  max="200"
                  value={formData.pushups}
                  onChange={handleChange}
                  required
                />
                <span className="unit-tag">reps</span>
              </div>
              <small className="field-hint">Upper-body muscular endurance</small>
            </div>

            <div className="field test-card-box">
              <div className="test-icon-header">
                <span className="test-emoji">🏋️</span>
                <label>Sit-ups (1 Min)</label>
              </div>
              <div className="input-with-unit">
                <input
                  type="number"
                  name="situps"
                  placeholder="e.g. 35"
                  min="0"
                  max="200"
                  value={formData.situps}
                  onChange={handleChange}
                  required
                />
                <span className="unit-tag">reps</span>
              </div>
              <small className="field-hint">Abdominal endurance &amp; trunk stability</small>
            </div>

            <div className="field test-card-box">
              <div className="test-icon-header">
                <span className="test-emoji">🧘</span>
                <label>Core Isometric Plank</label>
              </div>
              <div className="input-with-unit">
                <input
                  type="number"
                  name="plank"
                  placeholder="e.g. 90"
                  min="0"
                  max="600"
                  value={formData.plank}
                  onChange={handleChange}
                  required
                />
                <span className="unit-tag">sec</span>
              </div>
              <small className="field-hint">Static core &amp; spine stabilization</small>
            </div>

            <div className="field test-card-box full-width-sm">
              <div className="test-icon-header">
                <span className="test-emoji">🤸</span>
                <label>Sit &amp; Reach Flexibility</label>
              </div>
              <div className="input-with-unit">
                <input
                  type="number"
                  name="flexibility"
                  placeholder="e.g. 28"
                  min="0"
                  max="100"
                  step="0.1"
                  value={formData.flexibility}
                  onChange={handleChange}
                  required
                />
                <span className="unit-tag">cm</span>
              </div>
              <small className="field-hint">Hamstring &amp; lower lumbar mobility</small>
            </div>
          </div>
        </section>

        {/* SECTION 4: BEHAVIORAL & PE PARTICIPATION */}
        <section className="form-card athletic-card">
          <div className="card-header-flex">
            <div>
              <h2><span className="section-step-num">04</span> Academic &amp; Behavioral Engagement</h2>
              <p className="section-description">Holistic school indicators that influence long-term athletic discipline.</p>
            </div>
            <span className="section-badge">Holistic Score</span>
          </div>

          <div className="form-grid three-columns">
            <div className="field">
              <label>Attendance Rate (%) *</label>
              <div className="input-with-unit">
                <input
                  type="number"
                  name="attendance"
                  placeholder="e.g. 95"
                  min="0"
                  max="100"
                  step="0.1"
                  value={formData.attendance}
                  onChange={handleChange}
                  required
                />
                <span className="unit-tag">%</span>
              </div>
            </div>

            <div className="field">
              <label>PE Coach Rating (1–10) *</label>
              <input
                type="number"
                name="coachRating"
                placeholder="e.g. 9"
                min="1"
                max="10"
                value={formData.coachRating}
                onChange={handleChange}
                required
              />
            </div>

            <div className="field">
              <label>Class Participation *</label>
              <select name="classParticipationLevel" value={formData.classParticipationLevel} onChange={handleChange} required>
                <option value="">Select level</option>
                {["Low", "Medium", "High"].map((level) => (
                  <option key={level} value={level}>{level}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>Motivation Level *</label>
              <select name="motivationLevel" value={formData.motivationLevel} onChange={handleChange} required>
                <option value="">Select level</option>
                {["Low", "Medium", "High"].map((level) => (
                  <option key={level} value={level}>{level}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>Previous PE Grade *</label>
              <select name="previousSemesterPeGrade" value={formData.previousSemesterPeGrade} onChange={handleChange} required>
                <option value="">Select grade</option>
                {["A", "B", "C", "D"].map((grade) => (
                  <option key={grade} value={grade}>{grade}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>Weekly Physical Activity (Hours) *</label>
              <div className="input-with-unit">
                <input
                  type="number"
                  name="physicalActivityHours"
                  placeholder="e.g. 10"
                  min="0"
                  max="80"
                  step="0.5"
                  value={formData.physicalActivityHours}
                  onChange={handleChange}
                  required
                />
                <span className="unit-tag">hrs/wk</span>
              </div>
            </div>

            <div className="field full-width">
              <label>Fitness Knowledge Score (0–100) *</label>
              <input
                type="number"
                name="healthFitnessKnowledgeScore"
                placeholder="e.g. 85"
                min="0"
                max="100"
                value={formData.healthFitnessKnowledgeScore}
                onChange={handleChange}
                required
              />
            </div>
          </div>
        </section>

        {/* SUBMISSION FOOTER ACTIONS */}
        <div className="assessment-actions-bar">
          <button
            type="button"
            className="secondary-athletic-btn"
            onClick={onBack}
            disabled={loading}
          >
            Cancel Assessment
          </button>

          <button type="submit" className="primary-athletic-btn glow-pulse" disabled={loading}>
            {loading ? (
              <>
                <span className="btn-spinner"></span> Running Random Forest Talent Classifier...
              </>
            ) : (
              <>
                ⚡ Run FitForge AI Diagnostics &amp; Talent Match →
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AssessmentPage;
