// helper utilities for JWT handling 
import Loginpage from "../Login/ClientLogin"
import Landingpage from "../Planner/Landingpage"; 

export function parseJwt(token) {
  if (!token) return null;
  try {
    const payload = token.split('.')[1];
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
}

export function getToken() {
  return localStorage.getItem("token");
}

export function getRole() {
  const role = localStorage.getItem("role");
  if (role) return role;
  const t = getToken();
  return parseJwt(t)?.roles?.[0] || null;
}

export function getId() {
  return localStorage.getItem("id") || parseJwt(getToken())?.id || null;
}

export function isLoggedIn() {
  const t = getToken();
  if (!t) return false;
  const payload = parseJwt(t);
  if (!payload || !payload.exp) return false;
  // exp in JWT is seconds since epoch
  return payload.exp * 1000 > Date.now();
}

export function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("role");
  localStorage.removeItem("id");
}
