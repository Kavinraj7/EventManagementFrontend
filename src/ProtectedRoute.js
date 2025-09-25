import { Navigate, Outlet } from "react-router-dom";

const isTokenValid = (token) => {
  if (!token) return false;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const exp = payload.exp; // expiry time in seconds
    const now = Math.floor(Date.now() / 1000);
    return exp > now;
  } catch (e) {
    return false;
  }
};

const ProtectedRoute = () => {
  const token = localStorage.getItem("token");
  const valid = isTokenValid(token);

  return valid ? <Outlet /> : <Navigate to="/login" replace />;
};

export default ProtectedRoute;
