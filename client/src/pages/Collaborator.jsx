import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  FiAlertCircle,
  FiCheckCircle,
  FiEdit2,
  FiPlus,
  FiRefreshCw,
  FiTrash2,
  FiUsers,
  FiX,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import Header from "./Header";
import Sidebar from "./Sidebar";

const API_BASE = (process.env.REACT_APP_API_URL || "http://localhost:5000").replace(/\/$/, "");
const COLLABORATORS_URL = `${API_BASE}/api/collaborators`;
const EMPTY_COLLABORATOR = {
  name: "",
  email: "",
  skills: "",
  image: null,
  github: "",
  linkedin: "",
};

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  error.response?.data?.error ||
  error.message ||
  "Something went wrong. Please try again.";

const getSkills = (skills) =>
  Array.isArray(skills)
    ? skills
    : typeof skills === "string"
      ? skills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean)
      : [];

const getInitials = (name = "") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "S";

const Collaborator = () => {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("skillsync-theme") === "dark"
  );
  const [newUser, setNewUser] = useState(EMPTY_COLLABORATOR);
  const [editingUserId, setEditingUserId] = useState(null);
  const [editSkills, setEditSkills] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [notice, setNotice] = useState(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const fetchCollaborators = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");
    try {
      const { data } = await axios.get(COLLABORATORS_URL);
      if (!Array.isArray(data)) {
        throw new Error("The collaborators service returned an unexpected response.");
      }
      setUsers(data);
    } catch (error) {
      setLoadError(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCollaborators();
  }, [fetchCollaborators]);

  useEffect(() => {
    localStorage.setItem("skillsync-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(null), 3600);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const filteredUsers = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return users;
    return users.filter((user) =>
      [user.name, user.email, ...getSkills(user.skills)]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [searchTerm, users]);

  const handleAddCollaborator = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setNotice(null);

    const formData = new FormData();
    formData.append("name", newUser.name.trim());
    formData.append("email", newUser.email.trim());
    formData.append("skills", newUser.skills.trim());
    if (newUser.image) formData.append("image", newUser.image);
    if (newUser.github.trim()) formData.append("github", newUser.github.trim());
    if (newUser.linkedin.trim()) formData.append("linkedin", newUser.linkedin.trim());

    try {
      const { data } = await axios.post(COLLABORATORS_URL, formData);
      setUsers((currentUsers) => [data, ...currentUsers]);
      setNewUser(EMPTY_COLLABORATOR);
      setFileInputKey((current) => current + 1);
      setShowForm(false);
      setNotice({ type: "success", message: "Collaborator added to your workspace." });
    } catch (error) {
      setNotice({ type: "error", message: getErrorMessage(error) });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveSkills = async (userId) => {
    const skills = editSkills
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);
    setIsSaving(true);
    try {
      const { data } = await axios.patch(`${COLLABORATORS_URL}/${userId}`, { skills });
      setUsers((currentUsers) =>
        currentUsers.map((user) => (user._id === userId ? { ...user, ...data, skills } : user))
      );
      setEditingUserId(null);
      setEditSkills("");
      setNotice({ type: "success", message: "Collaborator skills updated." });
    } catch (error) {
      setNotice({ type: "error", message: getErrorMessage(error) });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteUser = async (user) => {
    if (!window.confirm(`Remove ${user.name} from your collaborators?`)) return;
    try {
      await axios.delete(`${COLLABORATORS_URL}/${user._id}`);
      setUsers((currentUsers) => currentUsers.filter((item) => item._id !== user._id));
      setNotice({ type: "success", message: "Collaborator removed." });
    } catch (error) {
      setNotice({ type: "error", message: getErrorMessage(error) });
    }
  };

  const profileLink = (url) => {
    if (!url) return "";
    return /^https?:\/\//i.test(url) ? url : `https://${url}`;
  };

  return (
    <div className={`app-shell ${darkMode ? "theme-dark" : "theme-light"}`}>
      <Header
        darkMode={darkMode}
        toggleDarkMode={() => setDarkMode((current) => !current)}
        toggleSidebar={() => setIsSidebarOpen((current) => !current)}
        searchText={searchTerm}
        setSearchText={setSearchTerm}
        searchPlaceholder="Search people or skills..."
        searchLabel="Search collaborators"
        onCreateProject={() => setShowForm((current) => !current)}
        createLabel={showForm ? "Close form" : "Add collaborator"}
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
          activeView="collaborators"
          projectCount={undefined}
          onChangeView={(view) => navigate("/dashboard", { state: { view } })}
        />

        <main className="dashboard-main">
          <div className="main-content collaborator-content">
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
                <button
                  type="button"
                  className="button button-secondary"
                  onClick={fetchCollaborators}
                >
                  <FiRefreshCw /> Try again
                </button>
              </div>
            )}

            <section className="welcome-row">
              <div>
                <p className="eyebrow">GROW YOUR TEAM</p>
                <h1>
                  Collaborators <span className="collaborator-total">{users.length}</span>
                </h1>
                <p className="welcome-copy">
                  Find the right people and skills to bring your projects to life.
                </p>
              </div>
              <button
                type="button"
                className="button button-primary"
                onClick={() => setShowForm((current) => !current)}
              >
                {showForm ? <FiX /> : <FiPlus />}
                {showForm ? "Close" : "Add person"}
              </button>
            </section>

            {showForm && (
              <section
                className="project-form-panel collaborator-form-panel"
                aria-labelledby="collaborator-form-title"
              >
                <div className="form-panel-heading">
                  <div>
                    <p className="eyebrow">MAKE ROOM FOR GREAT WORK</p>
                    <h2 id="collaborator-form-title">Add a collaborator</h2>
                  </div>
                  <button
                    type="button"
                    className="icon-button"
                    aria-label="Close form"
                    onClick={() => setShowForm(false)}
                  >
                    <FiX />
                  </button>
                </div>
                <form className="project-form" onSubmit={handleAddCollaborator}>
                  <div className="form-field">
                    <label htmlFor="collaborator-name">
                      Name <span>*</span>
                    </label>
                    <input
                      id="collaborator-name"
                      value={newUser.name}
                      onChange={(event) => setNewUser({ ...newUser, name: event.target.value })}
                      placeholder="Full name"
                      maxLength={80}
                      required
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="collaborator-email">
                      Email <span>*</span>
                    </label>
                    <input
                      id="collaborator-email"
                      type="email"
                      value={newUser.email}
                      onChange={(event) => setNewUser({ ...newUser, email: event.target.value })}
                      placeholder="name@example.com"
                      required
                    />
                  </div>
                  <div className="form-field form-field-wide">
                    <label htmlFor="collaborator-skills">
                      Skills <span>*</span>
                    </label>
                    <input
                      id="collaborator-skills"
                      value={newUser.skills}
                      onChange={(event) => setNewUser({ ...newUser, skills: event.target.value })}
                      placeholder="React, UI design, project management"
                      required
                    />
                    <span className="field-hint">Separate skills with commas</span>
                  </div>
                  <div className="form-field">
                    <label htmlFor="collaborator-github">GitHub profile</label>
                    <input
                      id="collaborator-github"
                      type="url"
                      value={newUser.github}
                      onChange={(event) => setNewUser({ ...newUser, github: event.target.value })}
                      placeholder="https://github.com/username"
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="collaborator-linkedin">LinkedIn profile</label>
                    <input
                      id="collaborator-linkedin"
                      type="url"
                      value={newUser.linkedin}
                      onChange={(event) => setNewUser({ ...newUser, linkedin: event.target.value })}
                      placeholder="https://linkedin.com/in/username"
                    />
                  </div>
                  <div className="form-field form-field-wide">
                    <label htmlFor="collaborator-image">
                      Profile photo <span className="optional-label">Optional</span>
                    </label>
                    <input
                      key={fileInputKey}
                      id="collaborator-image"
                      type="file"
                      accept="image/*"
                      onChange={(event) =>
                        setNewUser({ ...newUser, image: event.target.files?.[0] || null })
                      }
                    />
                  </div>
                  <div className="form-actions form-field-wide">
                    <button
                      type="button"
                      className="button button-secondary"
                      onClick={() => setShowForm(false)}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="button button-primary" disabled={isSaving}>
                      {isSaving ? "Adding..." : "Add collaborator"}
                    </button>
                  </div>
                </form>
              </section>
            )}

            <section className="workspace-section collaborator-workspace">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">THE PEOPLE BEHIND THE PROGRESS</p>
                  <h2>People & skills</h2>
                </div>
                <span className="people-count">
                  <FiUsers /> {filteredUsers.length} people
                </span>
              </div>

              {isLoading ? (
                <div className="collaborator-grid" aria-label="Loading collaborators">
                  {[1, 2, 3].map((item) => (
                    <div className="project-skeleton" key={item} />
                  ))}
                </div>
              ) : loadError ? null : filteredUsers.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">
                    <FiUsers />
                  </div>
                  <h3>{searchTerm ? "No people found" : "Build your circle"}</h3>
                  <p>
                    {searchTerm
                      ? "Try another name or skill, or clear your search."
                      : "Add collaborators to keep contact details and strengths in one place."}
                  </p>
                  {!searchTerm && (
                    <button
                      type="button"
                      className="button button-primary"
                      onClick={() => setShowForm(true)}
                    >
                      <FiPlus /> Add a collaborator
                    </button>
                  )}
                </div>
              ) : (
                <div className="collaborator-grid">
                  {filteredUsers.map((user) => {
                    const skills = getSkills(user.skills);
                    const imageUrl = user.imageUrl
                      ? /^https?:\/\//i.test(user.imageUrl)
                        ? user.imageUrl
                        : `${API_BASE}${user.imageUrl.startsWith("/") ? "" : "/"}${user.imageUrl}`
                      : "";

                    return (
                      <article className="collaborator-card" key={user._id}>
                        <div className="collaborator-card-topline">
                          <div className="collaborator-avatar">
                            {imageUrl ? (
                              <img src={imageUrl} alt={`${user.name}'s profile`} />
                            ) : (
                              <span>{getInitials(user.name)}</span>
                            )}
                          </div>
                          <div className="collaborator-card-actions">
                            <button
                              type="button"
                              className="card-icon-button"
                              onClick={() => {
                                setEditingUserId(user._id);
                                setEditSkills(skills.join(", "));
                              }}
                              aria-label={`Edit ${user.name}'s skills`}
                              title="Edit skills"
                            >
                              <FiEdit2 />
                            </button>
                            <button
                              type="button"
                              className="card-icon-button card-delete"
                              onClick={() => handleDeleteUser(user)}
                              aria-label={`Remove ${user.name}`}
                              title="Remove collaborator"
                            >
                              <FiTrash2 />
                            </button>
                          </div>
                        </div>
                        <h3>{user.name}</h3>
                        <a className="collaborator-email" href={`mailto:${user.email}`}>
                          {user.email}
                        </a>

                        {editingUserId === user._id ? (
                          <form
                            className="edit-skills-form"
                            onSubmit={(event) => {
                              event.preventDefault();
                              handleSaveSkills(user._id);
                            }}
                          >
                            <label htmlFor={`skills-${user._id}`}>Skills</label>
                            <input
                              id={`skills-${user._id}`}
                              value={editSkills}
                              onChange={(event) => setEditSkills(event.target.value)}
                              placeholder="Separate skills with commas"
                            />
                            <div>
                              <button
                                type="button"
                                className="button button-secondary"
                                onClick={() => setEditingUserId(null)}
                              >
                                Cancel
                              </button>
                              <button
                                type="submit"
                                className="button button-primary"
                                disabled={isSaving}
                              >
                                Save skills
                              </button>
                            </div>
                          </form>
                        ) : (
                          <>
                            <div className="collaborator-skills">
                              {skills.length > 0 ? (
                                skills.map((skill) => (
                                  <span className="skill-tag" key={skill}>
                                    {skill}
                                  </span>
                                ))
                              ) : (
                                <span className="empty-skills">No skills added</span>
                              )}
                            </div>
                            <div className="collaborator-card-footer">
                              <span>Connect</span>
                              <div>
                                {user.github && (
                                  <a
                                    href={profileLink(user.github)}
                                    target="_blank"
                                    rel="noreferrer"
                                    aria-label={`${user.name} on GitHub`}
                                    title="GitHub"
                                  >
                                    <i className="fab fa-github" />
                                  </a>
                                )}
                                {user.linkedin && (
                                  <a
                                    href={profileLink(user.linkedin)}
                                    target="_blank"
                                    rel="noreferrer"
                                    aria-label={`${user.name} on LinkedIn`}
                                    title="LinkedIn"
                                  >
                                    <i className="fab fa-linkedin-in" />
                                  </a>
                                )}
                                {!user.github && !user.linkedin && (
                                  <span className="no-links">No links yet</span>
                                )}
                              </div>
                            </div>
                          </>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
          <footer className="dashboard-footer">
            <span>© {new Date().getFullYear()} SkillSync</span>
            <span>Good teams make great things.</span>
          </footer>
        </main>
      </div>
    </div>
  );
};

export default Collaborator;
