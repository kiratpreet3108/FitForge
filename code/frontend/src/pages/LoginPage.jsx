import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export function LoginPage({ onLoginSuccess }) {
  const { login, demoLogin, loading } = useAuth();
  const [role, setRole] = useState("Coach"); // Coach | Student | Parent | Admin
  const [identifier, setIdentifier] = useState("coach@fitforge.edu");
  const [password, setPassword] = useState("password123");
  const [error, setError] = useState("");

  const handleRoleSelect = (selectedRole) => {
    setRole(selectedRole);
    setError("");

    if (selectedRole === "Coach") {
      setIdentifier("coach@fitforge.edu");
      setPassword("password123");
    } else if (selectedRole === "Admin") {
      setIdentifier("admin@fitforge.edu");
      setPassword("password123");
    } else if (selectedRole === "Student") {
      setIdentifier("STU-001");
      setPassword("password123");
    } else if (selectedRole === "Parent") {
      setIdentifier("STU-001");
      setPassword("password123");
    }
  };

  const handleStudentSelect = (code) => {
    setIdentifier(code);
    setPassword("password123");
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const user = await login(identifier, password, role.toLowerCase());
      if (onLoginSuccess) onLoginSuccess(user);
    } catch (err) {
      setError(err.message || "Login failed. Please check credentials.");
    }
  };

  const handleQuickDemo = async (roleName, studentCode = "STU-001") => {
    setError("");
    try {
      const demoParam =
        roleName === "student" || roleName === "parent"
          ? `${roleName}:${studentCode}`
          : roleName;
      const user = await demoLogin(demoParam);
      if (onLoginSuccess) onLoginSuccess(user);
    } catch (err) {
      setError(err.message || "Demo login failed");
    }
  };

  return (
    <div className="app">
      <div className="login-container">
        {/* Left Athletic Brand Hero Section */}
        <div className="brand-section">
          <div className="brand-hero-content">
            <div className="brand-icon">⚡</div>

            <div className="brand-khelo-badge">
              National Sports Talent Battery
            </div>

            <h1 className="brand-title-large">FitForge</h1>
            <span className="highlight">Sports Talent Guidance Portal</span>

            <p className="brand-lead-text">
              Automated physical capability assessment and personalized sports guidance for schools and youth athletic programs.
            </p>

            <div className="brand-portal-info">
              <div className="portal-info-item">
                <span className="portal-info-icon">🎓</span>
                <span>Students — login with your Roll No</span>
              </div>
              <div className="portal-info-item">
                <span className="portal-info-icon">👨‍👩‍👧</span>
                <span>Parents — use your child's Roll No</span>
              </div>
              <div className="portal-info-item">
                <span className="portal-info-icon">🏃</span>
                <span>Coaches &amp; Admins — use your email</span>
              </div>
            </div>
          </div>

          <div className="brand-footer-note">
            Thapar Institute of Engineering &amp; Technology · UCS503P
          </div>
        </div>

        {/* Right Authentication Form Section */}
        <div className="form-section">
          <div className="form-header">
            <h2>Portal Sign In</h2>
            <p>Select your portal role to sign in to your dashboard</p>
          </div>

          {error && (
            <div className="login-error-alert">
              {error}
            </div>
          )}

          {/* Role Selection Tabs */}
          <div className="role-tabs-bar">
            {["Coach", "Student", "Parent", "Admin"].map((item) => (
              <button
                key={item}
                type="button"
                className={`role-tab-btn ${role === item ? "active" : ""}`}
                onClick={() => handleRoleSelect(item)}
              >
                <span className="tab-icon">
                  {item === "Coach" && "🏃"}
                  {item === "Student" && "🎓"}
                  {item === "Parent" && "👨‍👩‍👧"}
                  {item === "Admin" && "⚙️"}
                </span>
                <span>{item}</span>
              </button>
            ))}
          </div>

          {/* Quick Roll No Selection for Students & Parents */}
          {(role === "Student" || role === "Parent") && (
            <div className="student-roll-selector">
              <span className="selector-title">
                {role === "Student" ? "Select Your Student Roll No:" : "Select Your Child's Roll No:"}
              </span>
              <div className="roll-chips-row">
                {[
                  { code: "STU-001", name: "Arjun (STU-001)" },
                  { code: "STU-002", name: "Aman (STU-002)" },
                  { code: "STU-003", name: "Simran (STU-003)" },
                  { code: "STU-004", name: "Rahul (STU-004)" },
                ].map((s) => (
                  <button
                    key={s.code}
                    type="button"
                    className={`roll-chip ${identifier === s.code ? "active" : ""}`}
                    onClick={() => handleStudentSelect(s.code)}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="login-input-form">
            <div className="input-field-group">
              <label>
                {role === "Student"
                  ? "Student Roll No / ID *"
                  : role === "Parent"
                  ? "Child's Student Roll No / ID *"
                  : role === "Coach"
                  ? "Coach Staff Email / ID *"
                  : "Admin Email / ID *"}
              </label>
              <input
                type={role === "Coach" || role === "Admin" ? "email" : "text"}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={
                  role === "Student"
                    ? "Enter Roll No (e.g. STU-001)"
                    : role === "Parent"
                    ? "Enter Child's Roll No (e.g. STU-001)"
                    : "Enter Email Address"
                }
                required
              />
            </div>

            <div className="input-field-group">
              <label>
                {role === "Parent" ? "Parent Access PIN / Password *" : "Password *"}
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
              />
            </div>

            <button className="primary-signin-btn" type="submit" disabled={loading}>
              {loading ? "Authenticating..." : `Sign In as ${role} →`}
            </button>
          </form>

          {/* Quick Instant Demo Access Buttons */}
          <div className="instant-demo-tray">
            <span className="demo-tray-label">⚡ 1-Click Instant Demo Login:</span>
            <div className="demo-grid-buttons">
              <button
                type="button"
                className="demo-pill coach"
                onClick={() => handleQuickDemo("coach")}
                disabled={loading}
              >
                🏃 Coach Rahul
              </button>
              <button
                type="button"
                className="demo-pill student"
                onClick={() => handleQuickDemo("student", "STU-001")}
                disabled={loading}
              >
                🎓 Student (Arjun)
              </button>
              <button
                type="button"
                className="demo-pill parent"
                onClick={() => handleQuickDemo("parent", "STU-001")}
                disabled={loading}
              >
                👨‍👩‍👧 Parent (Arjun)
              </button>
              <button
                type="button"
                className="demo-pill admin"
                onClick={() => handleQuickDemo("admin")}
                disabled={loading}
              >
                ⚙️ School Admin
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
