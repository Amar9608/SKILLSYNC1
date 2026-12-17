import React from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./auth/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Collaborator from "./pages/Collaborator";
import Explore from "./pages/Explore";
import Profile from "./pages/Profile";
import ProjectDetail from "./pages/ProjectDetail";
import AdminDashboard from "./pages/AdminDashboard";

function SessionLoading() {
  return (
    <main className="session-state" aria-live="polite">
      <span className="session-spinner" aria-hidden="true" />
      <p>Checking your SkillSync session…</p>
    </main>
  );
}

function SessionError({ onRetry }) {
  return (
    <main className="session-state" role="alert">
      <h1>We couldn’t verify your session</h1>
      <p>Check that the SkillSync API is available, then try again.</p>
      <button type="button" className="button button-primary" onClick={onRetry}>
        Try again
      </button>
    </main>
  );
}

function GuestRoute({ children }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return <SessionLoading />;
  return user ? <Navigate to="/dashboard" replace /> : children;
}

function ProtectedRoute({ children, adminOnly = false }) {
  const { user, isLoading, error, reload } = useAuth();
  const location = useLocation();

  if (isLoading) return <SessionLoading />;
  if (error) return <SessionError onRetry={reload} />;
  if (!user) return <Navigate to="/" state={{ from: location }} replace />;
  if (adminOnly && user.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <GuestRoute>
            <Login />
          </GuestRoute>
        }
      />
      <Route
        path="/register"
        element={
          <GuestRoute>
            <Register />
          </GuestRoute>
        }
      />
      <Route path="/explore" element={<Explore />} />
      <Route path="/profiles/:id" element={<Profile />} />
      <Route path="/projects/:id" element={<ProjectDetail />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/collaborators"
        element={
          <ProtectedRoute>
            <Collaborator />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute adminOnly>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/explore" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
