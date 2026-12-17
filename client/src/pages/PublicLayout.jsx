import React from "react";
import { FiArrowUpRight, FiCompass, FiLayers } from "react-icons/fi";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

function PublicLayout({ children }) {
  const { user } = useAuth();

  return (
    <div className="public-shell">
      <header className="public-header">
        <Link className="public-brand" to="/explore" aria-label="SkillSync home">
          <span className="public-brand-mark">
            <FiLayers />
          </span>
          <span>
            skill<span>sync</span>
          </span>
        </Link>
        <nav className="public-nav" aria-label="Main navigation">
          <Link className="public-nav-link" to="/explore">
            <FiCompass /> Explore
          </Link>
          {user ? (
            <Link className="public-nav-account" to="/dashboard">
              Workspace <FiArrowUpRight />
            </Link>
          ) : (
            <>
              <Link className="public-nav-login" to="/">
                Sign in
              </Link>
              <Link className="public-nav-account" to="/register">
                Join SkillSync <FiArrowUpRight />
              </Link>
            </>
          )}
        </nav>
      </header>
      <main className="public-main">{children}</main>
      <footer className="public-footer">
        <span>© {new Date().getFullYear()} SkillSync</span>
        <span>Build together. Grow together.</span>
      </footer>
    </div>
  );
}

export default PublicLayout;
