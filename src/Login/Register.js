import React, { useState } from "react";
import API from "../api/axiosInstance";
import './Register.css';
const Register = () => {
    const [email, setEmail] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleregister = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await API.post("./auth/register", {
                email,
                username,
                password
            })
        } catch (err) {
            setError("Invalid credentials");
        } finally {
            setLoading(false);
            setError("Registered Successfully");
        }
    };

    const gotosignin = () => {
        window.location.href = "/login";
    }

    return (
        <div className="register-container">
            <div className="register-box">
                <h2>Register</h2>
                <form onSubmit={handleregister}>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Email"
                    />
                    <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Username"
                    />
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Password"
                    />

                    <button type="submit">Register</button>
                    <button type="button" onClick={gotosignin}>Login</button>
                </form>
                {error && <p>{error}</p>}
            </div>

            {loading && (
                <div className="spinner-overlay">
                    <div className="spinner"></div>
                </div>
            )}
        </div>
    );
}

export default Register;