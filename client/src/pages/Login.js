import React, { useState } from "react";
import axios from "axios";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FiArrowRight, FiEye, FiEyeOff, FiLock, FiMail } from "react-icons/fi";
import { useAuth } from "../auth/AuthContext";
import AuthLayout from "./AuthLayout";

const API_URL = `${(process.env.REACT_APP_API_URL || "http://localhost:5000").replace(/\/$/, "")}/api/auth/login`;

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { setUser } = useAuth();

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const { data } = await axios.post(API_URL, { email: email.trim(), password });
      setUser(data.user);
      const returnTo = location.state?.from?.pathname;
      navigate(returnTo && returnTo !== "/" ? returnTo : "/dashboard", { replace: true });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.response?.data?.error ||
          "We couldn’t sign you in. Check your details and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <h1 id="auth-page-title">Sign in to your account</h1>
      <p className="auth-subtitle">Pick up where you left off.</p>

      {error && (
        <div className="auth-error" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleLogin} className="auth-form" aria-labelledby="auth-page-title">
        <div className="auth-field">
          <label htmlFor="login-email">Email address</label>
          <div className="auth-input-control">
            <FiMail aria-hidden="true" />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>
        </div>
        <div className="auth-field">
          <label htmlFor="login-password">Password</label>
          <div className="auth-input-control">
            <FiLock aria-hidden="true" />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            <button
              type="button"
              className="auth-password-toggle"
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((isVisible) => !isVisible)}
            >
              {showPassword ? <FiEyeOff aria-hidden="true" /> : <FiEye aria-hidden="true" />}
            </button>
          </div>
        </div>
        <button type="submit" className="auth-submit" disabled={isSubmitting}>
          {isSubmitting ? "Signing in..." : "Sign in"}
          {!isSubmitting && <FiArrowRight aria-hidden="true" />}
        </button>
      </form>

      <p className="auth-switch">
        New to SkillSync? <Link to="/register">Create an account</Link>
      </p>
      <p className="auth-legal">A focused space for your next idea and the people behind it.</p>
    </AuthLayout>
  );
};

export default Login;
