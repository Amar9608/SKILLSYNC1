import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import {
  FiChevronDown,
  FiLogOut,
  FiMenu,
  FiMoon,
  FiPlus,
  FiSearch,
  FiSun,
  FiX,
} from "react-icons/fi";
import { Link, useNavigate } from "react-router-dom";
import { API_BASE, useAuth } from "../auth/AuthContext";

const getInitials = (name) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "S";

const Header = ({
  username,
  darkMode,
  toggleDarkMode,
  toggleSidebar,
  searchText,
  setSearchText,
  onCreateProject,
  createLabel = "New project",
  searchPlaceholder = "Search projects, skills...",
  searchLabel = "Search projects",
}) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const searchInputRef = useRef(null);
  const displayName = user?.name || username || "SkillSync member";

  useEffect(() => {
    const handleSearchShortcut = (event) => {
      if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
      if (event.key === "Escape" && document.activeElement === searchInputRef.current) {
        setSearchText("");
        searchInputRef.current.blur();
      }
    };

    window.addEventListener("keydown", handleSearchShortcut);
    return () => window.removeEventListener("keydown", handleSearchShortcut);
  }, [setSearchText]);

  const handleLogout = async () => {
    setLogoutError("");
    try {
      await axios.post(`${API_BASE}/auth/logout`);
      localStorage.removeItem("user");
      setUser(null);
      navigate("/", { replace: true });
    } catch (error) {
      setLogoutError(error.response?.data?.message || "Could not sign out. Please try again.");
    }
  };

  return (
    <header className="topbar">
      <div className="topbar-brand">
        <button
          type="button"
          className="icon-button mobile-menu-button"
          onClick={toggleSidebar}
          aria-label="Toggle navigation"
        >
          <FiMenu />
        </button>
        <Link className="brand-lockup" to="/dashboard" aria-label="SkillSync dashboard">
          <span className="brand-mark">S</span>
          <span>
            skill<span>sync</span>
          </span>
        </Link>
        <span className="brand-divider" aria-hidden="true" />
        <span className="workspace-label">Workspace</span>
      </div>

      <label className="topbar-search">
        <FiSearch aria-hidden="true" />
        <input
          ref={searchInputRef}
          type="search"
          aria-label={searchLabel}
          placeholder={searchPlaceholder}
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
        />
        {searchText && (
          <button
            type="button"
            className="search-clear"
            aria-label="Clear search"
            onClick={() => setSearchText("")}
          >
            <FiX />
          </button>
        )}
        {!searchText && <kbd>/</kbd>}
      </label>

      <div className="topbar-actions">
        <button
          type="button"
          className="button button-primary topbar-create"
          onClick={onCreateProject}
        >
          <FiPlus /> <span>{createLabel}</span>
        </button>
        <button
          type="button"
          className="icon-button theme-toggle"
          onClick={toggleDarkMode}
          aria-label={`Switch to ${darkMode ? "warm charcoal" : "deep charcoal"} theme`}
          title={`Switch to ${darkMode ? "warm charcoal" : "deep charcoal"} theme`}
        >
          {darkMode ? <FiSun /> : <FiMoon />}
        </button>
        <div className="profile-menu">
          <button
            type="button"
            className="profile-trigger"
            onClick={() => setIsProfileOpen((current) => !current)}
            aria-expanded={isProfileOpen}
            aria-haspopup="menu"
          >
            <span className="avatar">{getInitials(displayName)}</span>
            <span className="profile-name">{displayName}</span>
            <FiChevronDown className={isProfileOpen ? "chevron-open" : ""} />
          </button>
          {isProfileOpen && (
            <div className="profile-dropdown" role="menu">
              <div className="profile-dropdown-name">
                <strong>{displayName}</strong>
                <span>{user?.role === "admin" ? "Administrator" : "Personal workspace"}</span>
              </div>
              {user?.id && (
                <Link
                  to={`/profiles/${user.id}`}
                  role="menuitem"
                  onClick={() => setIsProfileOpen(false)}
                >
                  View public profile
                </Link>
              )}
              {user?.role === "admin" && (
                <Link to="/admin" role="menuitem" onClick={() => setIsProfileOpen(false)}>
                  Admin console
                </Link>
              )}
              {logoutError && (
                <p className="profile-menu-error" role="alert">
                  {logoutError}
                </p>
              )}
              <button type="button" role="menuitem" onClick={handleLogout}>
                <FiLogOut /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
