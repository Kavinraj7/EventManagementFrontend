import { BrowserRouter, Routes, Route, Navigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import Landingpage from "./Planner/Landingpage";
import LandingpageStaff from "./Staff/Landingpage";
import ClientLandingpage from "./Client/Landingpage";
import Login from "./Login/ClientLogin";
import Register from "./Login/Register";
import ProtectedRoute from "./ProtectedRoute";
import { getRole, getId, isLoggedIn } from "./auth/auth";

// Spinner
function LoadingSpinner() {
  return (
    <div className="spinner-overlay">
      <div className="spinner"></div>
    </div>
  );
}

// AccessDenied page
function AccessDenied() {
  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <h1>🚫 Access Denied</h1>
      <p>You don’t have permission to view this page.</p>
    </div>
  );
}

// Login page guard
function LoginRedirectGuard() {
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setChecking(false), 50);
    return () => clearTimeout(timer);
  }, []);

  if (checking) return <LoadingSpinner />;

  return isLoggedIn()
    ? <Navigate to={`/${getRole()}Landingpage/${getId()}`} replace />
    : <Login />;
}

// Protected page wrapper
function ProtectedPage({ allowedRole, Component }) {
  const { id } = useParams();

  if (!isLoggedIn()) return <LoadingSpinner />;

  const loggedInRole = getRole();
  const loggedInId = getId();

  if (loggedInRole !== allowedRole || loggedInId !== id) {
    return <AccessDenied />;
  }

  return <Component />;
}

export function Event_Router() {
  const [role, setRole] = useState(getRole());
  const [id, setId] = useState(getId());

  // Watch localStorage changes
  useEffect(() => {
    const interval = setInterval(() => {
      const r = getRole();
      const i = getId();
      if (r !== role) setRole(r);
      if (i !== id) setId(i);
    }, 500);
    return () => clearInterval(interval);
  }, [role, id]);

  // Lock back button after login
  useEffect(() => {
    if (!isLoggedIn()) return;

    const handlePopState = () => {
      window.history.pushState(null, "", window.location.href);
    };

    // Push dummy states
    window.history.pushState(null, "", window.location.href);
    window.history.pushState(null, "", window.location.href);

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<LoginRedirectGuard />} />
        <Route path="/register" element={<Register />} />

        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>
          <Route
            path="/PlannerLandingpage/:id"
            element={<ProtectedPage allowedRole="PLANNER" Component={Landingpage} />}
          />
          <Route
            path="/StaffLandingpage/:id"
            element={<ProtectedPage allowedRole="STAFF" Component={LandingpageStaff} />}
          />
          <Route
            path="/ClientLandingpage/:id"
            element={<ProtectedPage allowedRole="CLIENT" Component={ClientLandingpage} />}
          />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
