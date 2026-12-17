import React from "react";
import {
  FiCompass,
  FiArrowUpRight,
  FiCheckSquare,
  FiGrid,
  FiLayers,
  FiShield,
  FiUsers,
} from "react-icons/fi";
import { NavLink } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const Sidebar = ({ isSidebarOpen, activeView, onChangeView, projectCount }) => (
  <aside className={`sidebar ${isSidebarOpen ? "sidebar-open" : ""}`}>
    <SidebarNavigation
      activeView={activeView}
      onChangeView={onChangeView}
      projectCount={projectCount}
    />
  </aside>
);

function SidebarNavigation({ activeView, onChangeView, projectCount }) {
  const { user } = useAuth();
  return (
    <>
      <div className="sidebar-scroll">
        <p className="sidebar-label">WORKSPACE</p>
        <nav className="sidebar-nav" aria-label="Workspace navigation">
          <button
            type="button"
            className={`sidebar-link ${activeView === "overview" ? "sidebar-link-active" : ""}`}
            onClick={() => onChangeView("overview")}
          >
            <FiGrid />
            <span>Overview</span>
          </button>
          <button
            type="button"
            className={`sidebar-link ${activeView === "projects" ? "sidebar-link-active" : ""}`}
            onClick={() => onChangeView("projects")}
          >
            <FiLayers />
            <span>Projects</span>
            {projectCount !== undefined && <span className="sidebar-count">{projectCount}</span>}
          </button>
          <NavLink
            to="/collaborators"
            className={({ isActive }) => `sidebar-link ${isActive ? "sidebar-link-active" : ""}`}
          >
            <FiUsers />
            <span>Collaborators</span>
            <FiArrowUpRight className="sidebar-external" />
          </NavLink>
        </nav>

        <div className="sidebar-divider" />
        <p className="sidebar-label">COMMUNITY</p>
        <nav className="sidebar-nav" aria-label="Community navigation">
          <NavLink
            to="/explore"
            className={({ isActive }) => `sidebar-link ${isActive ? "sidebar-link-active" : ""}`}
          >
            <FiCompass />
            <span>Explore projects</span>
            <FiArrowUpRight className="sidebar-external" />
          </NavLink>
          {user?.role === "admin" && (
            <NavLink
              to="/admin"
              className={({ isActive }) => `sidebar-link ${isActive ? "sidebar-link-active" : ""}`}
            >
              <FiShield />
              <span>Admin console</span>
            </NavLink>
          )}
        </nav>

        <div className="sidebar-divider" />
        <p className="sidebar-label">YOUR FOCUS</p>
        <div className="sidebar-focus">
          <span className="focus-icon">
            <FiCheckSquare />
          </span>
          <div>
            <strong>Make progress</strong>
            <p>Small steps add up.</p>
          </div>
        </div>
      </div>

      <div className="sidebar-footer">
        <span className="sidebar-footer-mark">S</span>
        <div>
          <strong>SkillSync</strong>
          <span>Build together</span>
        </div>
      </div>
    </>
  );
}

export default Sidebar;
