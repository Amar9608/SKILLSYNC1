import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { FiArrowRight, FiEye, FiEyeOff, FiLock, FiMail, FiUser } from "react-icons/fi";
import { useAuth } from "../auth/AuthContext";
import AuthLayout from "./AuthLayout";

const API_URL = `${(process.env.REACT_APP_API_URL || "http://localhost:5000").replace(/\/$/, "")}/api/auth/register`;

function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { setUser } = useAuth();

  const handleRegister = async (event) => {
    event.preventDefault();
    setError("");

    if (form.password.length < 8 || form.password.length > 128) {
      setError("Choose a password between 8 and 128 characters.");
      return;
    }
    if (form.password !== confirmPassword) {
      setError("Your passwords don’t match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const { data } = await axios.post(API_URL, {
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
      });
      setUser(data.user);
      navigate("/dashboard", { replace: true });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.response?.data?.error ||
          "We couldn’t create your account. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <h1 id="auth-page-title">Create your account</h1>
      <p className="auth-subtitle">Start building something meaningful, together.</p>

      {error && (
        <div className="auth-error" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleRegister} className="auth-form" aria-labelledby="auth-page-title">
        <div className="auth-field">
          <label htmlFor="register-name">Your name</label>
          <div className="auth-input-control">
            <FiUser aria-hidden="true" />
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              placeholder="Alex Morgan"
              value={form.name}
              onChange={(event) =>
                setForm((currentForm) => ({ ...currentForm, name: event.target.value }))
              }
              maxLength={80}
              required
            />
          </div>
        </div>
        <div className="auth-field">
          <label htmlFor="register-email">Email address</label>
          <div className="auth-input-control">
            <FiMail aria-hidden="true" />
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(event) =>
                setForm((currentForm) => ({ ...currentForm, email: event.target.value }))
              }
              required
            />
          </div>
        </div>
        <div className="auth-field">
          <label htmlFor="register-password">Password</label>
          <div className="auth-input-control">
            <FiLock aria-hidden="true" />
            <input
              id="register-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              value={form.password}
              onChange={(event) =>
                setForm((currentForm) => ({ ...currentForm, password: event.target.value }))
              }
              minLength={8}
              maxLength={128}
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
        <div className="auth-field">
          <label htmlFor="register-confirm-password">Confirm password</label>
          <div className="auth-input-control">
            <FiLock aria-hidden="true" />
            <input
              id="register-confirm-password"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Enter your password again"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              minLength={8}
              maxLength={128}
              required
            />
            <button
              type="button"
              className="auth-password-toggle"
              aria-label={
                showConfirmPassword ? "Hide confirmation password" : "Show confirmation password"
              }
              aria-pressed={showConfirmPassword}
              onClick={() => setShowConfirmPassword((isVisible) => !isVisible)}
            >
              {showConfirmPassword ? <FiEyeOff aria-hidden="true" /> : <FiEye aria-hidden="true" />}
            </button>
          </div>
        </div>
        <button type="submit" className="auth-submit" disabled={isSubmitting}>
          {isSubmitting ? "Creating account..." : "Create account"}
          {!isSubmitting && <FiArrowRight aria-hidden="true" />}
        </button>
      </form>

      <p className="auth-switch">
        Already have an account? <Link to="/">Sign in</Link>
      </p>
      <p className="auth-legal">Your account is ready for projects, skills, and collaboration.</p>
    </AuthLayout>
  );
}

export default Register;
