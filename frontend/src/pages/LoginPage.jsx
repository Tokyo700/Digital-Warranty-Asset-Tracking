import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { validateEmail, validateLoginPassword } from "../utils/validation";
import "./LoginPage.css";

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const first = validateEmail(form.email) || validateLoginPassword(form.password);
    if (first) {
      setError(first);
      return;
    }
    try {
      await login({ email: form.email.trim(), password: form.password });
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="login-shell">
      <div className="login-overlay" />
      <form onSubmit={onSubmit} className="login-card">
        <div className="login-brand">Digital Warranty</div>
        <h1>Welcome back</h1>
        <p className="login-subtitle">Sign in to manage products, warranties, and requests.</p>
        {error && <p className="login-error">{error}</p>}
        <label htmlFor="email">Email</label>
        <input
          id="email"
          className="login-input"
          placeholder="you@example.com"
          type="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          autoComplete="email"
        />
        <label htmlFor="password">Password</label>
        <input
          id="password"
          className="login-input"
          placeholder="Your password"
          type="password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          autoComplete="current-password"
        />
        <button className="login-button" type="submit">Login</button>
        <p className="login-footnote">
          No account? <Link to="/register">Register</Link>
        </p>
      </form>
    </div>
  );
};

export default LoginPage;
