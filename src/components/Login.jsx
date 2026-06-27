import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";
import ThreeBackground from "./ThreeBackground";

function Login() {
  const [userId, setUserId] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");

  const [captcha] = useState(() => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let text = "";
    for (let i = 0; i < 5; i++) {
      text += chars[Math.floor(Math.random() * chars.length)];
    }
    return text;
  });

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!userId || !username || !password || !captchaInput) {
      alert("Please fill all fields");
      return;
    }

    if (captchaInput !== captcha) {
      alert("Captcha incorrect");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, username, password })  // ✅ userId added
      });

      if (!res.ok) {
        const errData = await res.json();
        alert("Login failed: " + (errData.message || "Server error"));
        return;
      }

      const data = await res.json();

      if (data.success) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("userId", userId);       // ✅ store userId
        localStorage.setItem("username", username);
        navigate("/dashboard");
      } else {
        alert("Login failed: " + data.message);
      }
    } catch (err) {
      console.error("Login error:", err);
      alert("Something went wrong! Backend unreachable.");
    }
  };

  return (
    <div className="login-container">

      {/* ✅ 3D Background */}
      <ThreeBackground />

      <div className="overlay">
        <form className="login-card" onSubmit={handleSubmit}>
          <h1>Remote</h1>
          <p>Management System</p>

          {/* ✅ New User ID field */}
          <input
            type="text"
            placeholder="Enter User ID"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
          />

          <input
            type="text"
            placeholder="Enter Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <input
            type="password"
            placeholder="Enter Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <div style={{ margin: "10px 0" }}>
            <div style={{
              background: "#111",
              color: "#00ffcc",
              padding: "10px",
              letterSpacing: "5px",
              fontSize: "18px",
              textAlign: "center",
              borderRadius: "6px",
              fontWeight: "bold",
            }}>
              {captcha}
            </div>

            <input
              type="text"
              placeholder="Enter Captcha"
              value={captchaInput}
              onChange={(e) => setCaptchaInput(e.target.value.toUpperCase())}
            />
          </div>

          <button type="submit">Login</button>
        </form>
      </div>
    </div>
  );
}

export default Login;