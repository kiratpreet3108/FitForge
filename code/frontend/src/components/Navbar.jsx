import React from "react";
import { useAuth } from "../context/AuthContext";

export default function Navbar({ activeView, onViewChange, onNewAssessment, onOpenBatchModal }) {
  const { user, role, logout, demoLogin, loading } = useAuth();

  const roleLabels = {
    coach: { label: "PE Coach", badgeColor: "#2563eb", icon: "🏃" },
    student: { label: "Student Athlete", badgeColor: "#059669", icon: "🎓" },
    parent: { label: "Parent Portal", badgeColor: "#d97706", icon: "👨‍👩‍👧" },
    admin: { label: "School Admin", badgeColor: "#7c3aed", icon: "⚙️" },
  };

  const currentRoleInfo = roleLabels[role] || { label: "User", badgeColor: "#475569", icon: "👤" };

  return (
    <header className="fitforge-navbar">
      <div className="navbar-left">
        <div className="navbar-brand" onClick={() => onViewChange && onViewChange("dashboard")}>
          <div className="brand-logo-glow">
            <span className="brand-emoji">⚡</span>
          </div>
          <div className="brand-text">
            <div className="brand-title">
              FIT<span className="brand-highlight">FORGE</span>
            </div>
            <span className="brand-tagline">AI Athletic Intelligence</span>
          </div>
        </div>

        {/* Navigation Links for Coach */}
        {role === "coach" && (
          <nav className="navbar-nav">
            <button
              className={`nav-link ${activeView === "dashboard" ? "active" : ""}`}
              onClick={() => onViewChange && onViewChange("dashboard")}
            >
              📊 Cohort Dashboard
            </button>
            <button
              className={`nav-link ${activeView === "assessment" ? "active" : ""}`}
              onClick={onNewAssessment}
            >
              ➕ New Assessment
            </button>
            {onOpenBatchModal && (
              <button
                className="nav-link"
                onClick={onOpenBatchModal}
              >
                📂 Batch CSV Upload
              </button>
            )}
          </nav>
        )}
      </div>

      <div className="navbar-right">
        {/* Quick Demo Role Switcher Bar */}
        <div className="role-switcher" title="Quickly switch portal perspective for testing/demonstration">
          <span className="switcher-label">Portal:</span>
          <div className="switcher-pills">
            <button
              className={`role-pill ${role === "coach" ? "active" : ""}`}
              onClick={() => demoLogin("coach")}
              disabled={loading || role === "coach"}
            >
              🏃 Coach
            </button>
            <button
              className={`role-pill ${role === "student" ? "active" : ""}`}
              onClick={() => demoLogin("student")}
              disabled={loading || role === "student"}
            >
              🎓 Student
            </button>
            <button
              className={`role-pill ${role === "parent" ? "active" : ""}`}
              onClick={() => demoLogin("parent")}
              disabled={loading || role === "parent"}
            >
              👨‍👩‍👧 Parent
            </button>
            <button
              className={`role-pill ${role === "admin" ? "active" : ""}`}
              onClick={() => demoLogin("admin")}
              disabled={loading || role === "admin"}
            >
              ⚙️ Admin
            </button>
          </div>
        </div>

        {/* User Profile Pill */}
        <div className="user-profile-badge">
          <div className="user-avatar" style={{ background: currentRoleInfo.badgeColor }}>
            {user?.name ? user.name.slice(0, 2).toUpperCase() : currentRoleInfo.icon}
          </div>
          <div className="user-info">
            <span className="user-name">{user?.name || "Authenticated User"}</span>
            <span className="user-role-chip" style={{ color: currentRoleInfo.badgeColor }}>
              ● {currentRoleInfo.label}
            </span>
          </div>
        </div>

        {/* Logout Button */}
        <button className="navbar-logout-btn" onClick={logout} title="Sign out of FitForge">
          <span>Exit</span> 🚪
        </button>
      </div>
    </header>
  );
}
