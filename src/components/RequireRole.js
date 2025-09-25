import { Navigate } from "react-router-dom";
import { isLoggedIn, getRole } from "../auth/auth";

export default function RequireRole({ children, allowedRoles = [] }) {
  if (!isLoggedIn()) return <Navigate to="/login" />;
  const role = getRole();
  if (!role) return <Navigate to="/unauthorized" />;
  const normalized = role.replace(/^ROLE_/, "").toUpperCase();
  const allowed = allowedRoles.map(r => r.replace(/^ROLE_/, "").toUpperCase());
  if (allowed.includes(normalized)) return children;
  return <Navigate to="/unauthorized" />;
}
