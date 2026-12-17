import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useLocation } from "react-router-dom";
import {
  FiAlertCircle,
  FiArrowUp,
  FiArrowUpRight,
  FiCheckCircle,
  FiClock,
  FiFolder,
  FiPlus,
  FiRefreshCw,
  FiTrendingUp,
} from "react-icons/fi";
import { API_BASE, useAuth } from "../auth/AuthContext";
import Header from "./Header";
import Sidebar from "./Sidebar";
import ProjectForm from "./ProjectForm";
import ProjectList from "./ProjectList";

const API_URL = `${API_BASE}/projects`;
const MY_PROJECTS_URL = `${API_URL}/mine`;
const EMPTY_FORM = {
  title: "",
  skills: "",
  description: "",
  status: "In progress",
  priority: "Medium",
  dueDate: "",
};
const STATUSES = ["Planned", "In progress", "Completed"];

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  error.response?.data?.error ||
  error.message ||
  "Something went wrong. Please try again.";

const getProjectSkills = (project) => project.skills || project.skill || "";

const toDateInput = (date) => {
  if (!date) return "";
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return "";
  const timezoneOffset = parsedDate.getTimezoneOffset() * 60000;
  return new Date(parsedDate.getTime() - timezoneOffset).toISOString().slice(0, 10);
};

function Dashboard() {
  const { user } = useAuth();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("skillsync-theme") === "dark"
  );
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [activeView, setActiveView] = useState(() =>
    location.state?.view === "projects" ? "projects" : "overview"
  );
  const [statusFilter, setStatusFilter] = useState("All projects");
  const [sortBy, setSortBy] = useState("newest");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [notice, setNotice] = useState(null);

  const fetchProjects = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");
    try {
      const { data } = await axios.get(MY_PROJECTS_URL);
      if (!Array.isArray(data)) {
        throw new Error("The projects service returned an unexpected response.");
      }
      setProjects(data);
    } catch (error) {
      setLoadError(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  useEffect(() => {
    localStorage.setItem("skillsync-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(null), 3600);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const projectCounts = useMemo(
    () => ({
      total: projects.length,
      planned: projects.filter((project) => (project.status || "In progress") === "Planned").length,
      inProgress: projects.filter((project) => (project.status || "In progress") === "In progress")
        .length,
      completed: projects.filter((project) => project.status === "Completed").length,
    }),
    [projects]
  );

  const filteredProjects = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    const filtered = projects.filter((project) => {
      const matchesStatus =
        statusFilter === "All projects" || (project.status || "In progress") === statusFilter;
      const searchableText = [
        project.title,
        project.description,
        getProjectSkills(project),
        project.priority,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return matchesStatus && (!query || searchableText.includes(query));
    });

    return filtered.sort((first, second) => {
      if (sortBy === "oldest") {
        return new Date(first.createdAt || 0) - new Date(second.createdAt || 0);
      }
      if (sortBy === "title") {
        return (first.title || "").localeCompare(second.title || "");
      }
      if (sortBy === "dueDate") {
        const firstDate = first.dueDate ? new Date(first.dueDate).getTime() : Infinity;
        const secondDate = second.dueDate ? new Date(second.dueDate).getTime() : Infinity;
        return firstDate - secondDate;
      }
      return new Date(second.createdAt || 0) - new Date(first.createdAt || 0);
    });
  }, [projects, searchText, sortBy, statusFilter]);

  const handleCreateProject = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const handleEdit = (project) => {
    setForm({
      title: project.title || "",
      skills: getProjectSkills(project),
      description: project.description || "",
      status: project.status || "In progress",
      priority: project.priority || "Medium",
      dueDate: toDateInput(project.dueDate),
    });
    setEditingId(project._id);
    setShowForm(true);
    setActiveView("projects");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setNotice(null);
    const payload = {
      ...form,
      title: form.title.trim(),
      skills: form.skills.trim(),
      description: form.description.trim(),
      dueDate: form.dueDate || null,
    };

    try {
      if (editingId) {
        await axios.put(`${API_URL}/${editingId}`, payload);
      } else {
        await axios.post(API_URL, payload);
      }
      await fetchProjects();
      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      setNotice({
        type: "success",
        message: editingId ? "Project changes saved." : "Your project has been added.",
      });
    } catch (error) {
      setNotice({ type: "error", message: getErrorMessage(error) });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const project = projects.find((item) => item._id === id);
    if (!window.confirm(`Delete "${project?.title || "this project"}"? This cannot be undone.`)) {
      return;
    }

    try {
      await axios.delete(`${API_URL}/${id}`);
      setProjects((currentProjects) => currentProjects.filter((item) => item._id !== id));
      setNotice({ type: "success", message: "Project deleted." });
    } catch (error) {
      setNotice({ type: "error", message: getErrorMessage(error) });
    }
  };

  const handleStatusChange = async (project, status) => {
    const previousStatus = project.status || "In progress";
    setProjects((currentProjects) =>
      currentProjects.map((item) => (item._id === project._id ? { ...item, status } : item))
    );
    try {
      await axios.put(`${API_URL}/${project._id}`, { ...project, status });
      setNotice({ type: "success", message: `Project moved to ${status.toLowerCase()}.` });
    } catch (error) {
      setProjects((currentProjects) =>
        currentProjects.map((item) =>
          item._id === project._id ? { ...item, status: previousStatus } : item
        )
      );
      setNotice({ type: "error", message: getErrorMessage(error) });
    }
  };

  const openProjects = () => {
    setActiveView("projects");
    setIsSidebarOpen(false);
  };

  const viewProjects = activeView === "projects" ? filteredProjects : filteredProjects.slice(0, 3);

  return (
    <div className={`app-shell ${darkMode ? "theme-dark" : "theme-light"}`}>
      <Header
        username={user?.name || ""}
        darkMode={darkMode}
        toggleDarkMode={() => setDarkMode((current) => !current)}
        toggleSidebar={() => setIsSidebarOpen((current) => !current)}
        searchText={searchText}
        setSearchText={setSearchText}
        onCreateProject={handleCreateProject}
      />

      <div className="dashboard-layout">
        {isSidebarOpen && (
          <button
            type="button"
            className="sidebar-backdrop"
            aria-label="Close navigation"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}
        <Sidebar
          isSidebarOpen={isSidebarOpen}
          activeView={activeView}
          onChangeView={(view) => {
            setActiveView(view);
            setIsSidebarOpen(false);
          }}
          projectCount={projects.length}
        />

        <main className="dashboard-main">
          <div className="main-content">
            {notice && (
              <div className={`notice notice-${notice.type}`} role="status" aria-live="polite">
                {notice.type === "success" ? <FiCheckCircle /> : <FiAlertCircle />}
                <span>{notice.message}</span>
                <button type="button" onClick={() => setNotice(null)} aria-label="Dismiss message">
                  ×
                </button>
              </div>
            )}

            {loadError && (
              <div className="load-error" role="alert">
                <div>
                  <FiAlertCircle />
                  <span>{loadError}</span>
                </div>
                <button type="button" className="button button-secondary" onClick={fetchProjects}>
                  <FiRefreshCw /> Try again
                </button>
              </div>
            )}

            {showForm && (
              <ProjectForm
                form={form}
                setForm={setForm}
                handleSubmit={handleSubmit}
                onCancel={() => {
                  setShowForm(false);
                  setEditingId(null);
                  setForm(EMPTY_FORM);
                }}
                isSaving={isSaving}
                isEditing={Boolean(editingId)}
              />
            )}

            {activeView === "overview" ? (
              <>
                <section className="welcome-row">
                  <div>
                    <p className="eyebrow">YOUR WORKSPACE</p>
                    <h1>
                      Good to see you, {user?.name || "there"} <span aria-hidden="true">✦</span>
                    </h1>
                    <p className="welcome-copy">
                      Keep your projects moving and your next idea in sync.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="button button-primary"
                    onClick={handleCreateProject}
                  >
                    <FiPlus /> New project
                  </button>
                </section>

                <section className="stats-grid" aria-label="Project overview">
                  <StatCard
                    label="Total projects"
                    value={projectCounts.total}
                    icon={<FiFolder />}
                    tone="violet"
                    detail="Across your workspace"
                  />
                  <StatCard
                    label="In progress"
                    value={projectCounts.inProgress}
                    icon={<FiTrendingUp />}
                    tone="blue"
                    detail="Work underway"
                  />
                  <StatCard
                    label="Planned"
                    value={projectCounts.planned}
                    icon={<FiClock />}
                    tone="amber"
                    detail="Ready to get started"
                  />
                  <StatCard
                    label="Completed"
                    value={projectCounts.completed}
                    icon={<FiCheckCircle />}
                    tone="green"
                    detail="Ideas brought to life"
                  />
                </section>

                <section className="workspace-section">
                  <div className="section-heading">
                    <div>
                      <p className="eyebrow">PICK UP WHERE YOU LEFT OFF</p>
                      <h2>Recent projects</h2>
                    </div>
                    <button type="button" className="text-button" onClick={openProjects}>
                      View all <FiArrowUpRight />
                    </button>
                  </div>
                  <ProjectContent
                    isLoading={isLoading}
                    hasError={Boolean(loadError)}
                    projects={viewProjects}
                    searchText={searchText}
                    hasFilters={statusFilter !== "All projects"}
                    onCreateProject={handleCreateProject}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onStatusChange={handleStatusChange}
                  />
                </section>
              </>
            ) : (
              <>
                <section className="welcome-row projects-welcome">
                  <div>
                    <p className="eyebrow">YOUR WORKSPACE</p>
                    <h1>All projects</h1>
                    <p className="welcome-copy">
                      Plan, track, and organize the work you’re building.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="button button-primary"
                    onClick={handleCreateProject}
                  >
                    <FiPlus /> New project
                  </button>
                </section>

                <section className="workspace-section project-workspace">
                  <div className="project-toolbar">
                    <div
                      className="filter-tabs"
                      role="group"
                      aria-label="Filter projects by status"
                    >
                      {["All projects", ...STATUSES].map((status) => (
                        <button
                          key={status}
                          type="button"
                          className={statusFilter === status ? "filter-tab active" : "filter-tab"}
                          onClick={() => setStatusFilter(status)}
                        >
                          {status}
                          {status === "All projects" && (
                            <span className="filter-count">{projects.length}</span>
                          )}
                        </button>
                      ))}
                    </div>
                    <label className="sort-control">
                      <span>Sort by</span>
                      <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                        <option value="newest">Recently added</option>
                        <option value="oldest">Oldest first</option>
                        <option value="title">Project name</option>
                        <option value="dueDate">Due date</option>
                      </select>
                    </label>
                  </div>
                  <ProjectContent
                    isLoading={isLoading}
                    hasError={Boolean(loadError)}
                    projects={viewProjects}
                    searchText={searchText}
                    hasFilters={statusFilter !== "All projects"}
                    onCreateProject={handleCreateProject}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onStatusChange={handleStatusChange}
                  />
                </section>
              </>
            )}
          </div>
          <footer className="dashboard-footer">
            <span>© {new Date().getFullYear()} SkillSync</span>
            <span>Build together. Grow together.</span>
          </footer>
        </main>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, tone, detail }) {
  return (
    <article className="stat-card">
      <div className={`stat-icon stat-${tone}`}>{icon}</div>
      <div className="stat-card-copy">
        <p>{label}</p>
        <strong>{value}</strong>
        <span>{detail}</span>
      </div>
      <span className="stat-decoration" aria-hidden="true">
        <FiArrowUp />
      </span>
    </article>
  );
}

function ProjectContent({
  isLoading,
  hasError,
  projects,
  searchText,
  hasFilters,
  onCreateProject,
  onEdit,
  onDelete,
  onStatusChange,
}) {
  if (isLoading) {
    return (
      <div className="project-grid" aria-label="Loading projects">
        {[1, 2, 3].map((item) => (
          <div className="project-skeleton" key={item} />
        ))}
      </div>
    );
  }

  if (hasError) return null;

  if (projects.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">
          <FiFolder />
        </div>
        <h3>
          {searchText || hasFilters ? "No matching projects" : "Start with your first project"}
        </h3>
        <p>
          {searchText || hasFilters
            ? "Try another search or clear the search field."
            : "Create a project to keep your ideas, skills, and progress organized."}
        </p>
        {!searchText && !hasFilters && (
          <button type="button" className="button button-primary" onClick={onCreateProject}>
            <FiPlus /> Create a project
          </button>
        )}
      </div>
    );
  }

  return (
    <ProjectList
      projects={projects}
      onEdit={onEdit}
      onDelete={onDelete}
      onStatusChange={onStatusChange}
    />
  );
}

export default Dashboard;
