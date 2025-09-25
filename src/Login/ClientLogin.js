// src/client/ClientLogin.js
import React, { useState } from "react";
import API from "../api/axiosInstance";
import './Login.css';

const ClientLogin = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await API.post("/auth/login", { username, password });
      const { token, role, id } = res.data;

      if (!token || !role || !id) {
        setError("Login failed: no token or roles received.");
        setLoading(false);
        return;
      }

      // Save login info
      localStorage.setItem("token", token);
      localStorage.setItem("role", role);
      localStorage.setItem("id", id);
      localStorage.setItem("username", res.data.username);

      // Redirect using replace to fully remove /login from history
      switch (role) {
        case "PLANNER":
          window.location.replace(`/PlannerLandingpage/${id}`);
          break;
        case "STAFF":
          window.location.replace(`/StaffLandingpage/${id}`);
          break;
        case "CLIENT":
          window.location.replace(`/ClientLandingpage/${id}`);
          break;
      }

    } catch (err) {
      console.error(err);
      setError("Invalid credentials or server error");
    } finally {
      setLoading(false);
    }
  };

  const gotoRegister = () => {
    window.location.href = "/Register";
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>Login</h2>
        <form onSubmit={handleLogin}>
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          /><br />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          /><br />
          <button type="submit">Login</button><br />
          <button type="button" onClick={gotoRegister}>Register Now</button>
        </form>
        {error && <p className="error-text">{error}</p>}
      </div>

      {loading && (
        <div className="spinner-overlay">
          <div className="spinner"></div>
        </div>
      )}
    </div>
  );
};

export default ClientLogin;
