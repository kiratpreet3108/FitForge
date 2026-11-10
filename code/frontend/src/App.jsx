import { useState } from "react";
import "./App.css";

import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import LoginPage from "./pages/LoginPage";
import CoachDashboard from "./pages/CoachDashboard";
import AssessmentPage from "./pages/AssessmentPage";
import RecommendationPage from "./pages/RecommendationPage";
import StudentDashboard from "./pages/StudentDashboard";
import ParentDashboard from "./pages/ParentDashboard";
import AdminDashboard from "./pages/AdminDashboard";

function AppContent() {
  const { user, role, logout, isAuthenticated } = useAuth();
  const [view, setView] = useState("dashboard"); // "dashboard" | "assessment" | "recommendation"
  const [currentAssessment, setCurrentAssessment] = useState(null);

  if (!isAuthenticated) {
    return <LoginPage onLoginSuccess={() => setView("dashboard")} />;
  }

  let content = null;

  // Coach Navigation Flow
  if (role === "coach") {
    if (view === "assessment") {
      content = (
        <AssessmentPage
          onBack={() => setView("dashboard")}
          onAnalyze={(savedAssessment) => {
            setCurrentAssessment(savedAssessment);
            setView("recommendation");
          }}
        />
      );
    } else if (view === "recommendation" && currentAssessment) {
      content = (
        <RecommendationPage
          assessment={currentAssessment}
          onBack={() => setView("dashboard")}
          onReviewSaved={(updated) => setCurrentAssessment(updated)}
        />
      );
    } else {
      content = (
        <CoachDashboard
          user={user}
          onLogout={logout}
          onNewAssessment={() => setView("assessment")}
          onViewAssessment={(assessment) => {
            setCurrentAssessment(assessment);
            setView("recommendation");
          }}
        />
      );
    }
  } else if (role === "student") {
    content = <StudentDashboard user={user} assessment={currentAssessment} onLogout={logout} />;
  } else if (role === "parent") {
    content = <ParentDashboard user={user} assessment={currentAssessment} onLogout={logout} />;
  } else if (role === "admin") {
    content = <AdminDashboard onLogout={logout} />;
  } else {
    content = <LoginPage onLoginSuccess={() => setView("dashboard")} />;
  }

  return (
    <div className="fitforge-app-shell">
      <Navbar
        activeView={view}
        onViewChange={(newView) => setView(newView)}
        onNewAssessment={() => setView("assessment")}
      />
      <div className="fitforge-main-viewport">
        {content}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
