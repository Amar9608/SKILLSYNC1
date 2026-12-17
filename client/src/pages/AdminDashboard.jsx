import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { FiAlertCircle, FiFolder, FiRefreshCw, FiShield, FiUsers } from "react-icons/fi";
import { Link, useNavigate } from "react-router-dom";
import { API_BASE, useAuth } from "../auth/AuthContext";
import Header from "./Header";
import Sidebar from "./Sidebar";

const errorMessage = (error) =>
  error.response?.data?.message || error.message || "The admin action could not be completed.";

function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem("skillsync-theme") === "dark"
  );
  const { user: currentUser, setUser } = useAuth();
  const navigate = useNavigate();

  const loadAdminData = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const [usersResponse, projectsResponse] = await Promise.all([
        axios.get(`${API_BASE}/admin/users`),
        axios.get(`${API_BASE}/admin/projects`),
      ]);
      setUsers(usersResponse.data);
      setProjects(projectsResponse.data);
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);
  useEffect(() => {
    localStorage.setItem("skillsync-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users.filter(
      (user) =>
        !query ||
        [user.name, user.email, user.role, user.status].join(" ").toLowerCase().includes(query)
    );
  }, [users, search]);

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase();
    return projects.filter(
      (project) =>
        !query ||
        [project.title, project.owner?.name, project.status]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(query)
    );
  }, [projects, search]);

  const updateUser = async (target, updates) => {
    setError("");
    setNotice("");
    try {
      const { data } = await axios.patch(`${API_BASE}/admin/users/${target.id}`, updates);
      setUsers((current) => current.map((user) => (user.id === target.id ? data.user : user)));
      if (target.id === currentUser?.id) {
        if (data.user.status !== "active") {
          setUser(null);
          navigate("/", { replace: true });
        } else {
          setUser(data.user);
        }
      }
      setNotice(`${data.user.name}’s account was updated.`);
    } catch (requestError) {
      setError(errorMessage(requestError));
    }
  };

  const deleteProject = async (project) => {
    if (!window.confirm(`Permanently delete "${project.title}" and its shared files?`)) return;
    setError("");
    setNotice("");
    try {
      await axios.delete(`${API_BASE}/projects/${project._id}`);
      setProjects((current) => current.filter((item) => item._id !== project._id));
      setNotice(`"${project.title}" was removed.`);
    } catch (requestError) {
      setError(errorMessage(requestError));
    }
  };

  return (
    <div className={`app-shell ${darkMode ? "theme-dark" : "theme-light"}`}>
      <Header
        darkMode={darkMode}
        toggleDarkMode={() => setDarkMode((current) => !current)}
        toggleSidebar={() => setIsSidebarOpen((current) => !current)}
        searchText={search}
        setSearchText={setSearch}
        searchPlaceholder="Search accounts and projects..."
        searchLabel="Search users and projects"
        onCreateProject={() => navigate("/explore")}
        createLabel="Explore"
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
          activeView="admin"
          onChangeView={(view) => navigate("/dashboard", { state: { view } })}
        />
        <main className="dashboard-main">
          <div className="main-content admin-content">
            <section className="admin-welcome">
              <span className="admin-welcome-icon">
                <FiShield />
              </span>
              <div>
                <p className="eyebrow">PLATFORM CONTROL</p>
                <h1>Admin console</h1>
                <p>Manage SkillSync accounts and public project content.</p>
              </div>
            </section>

            {notice && (
              <div className="notice notice-success" role="status">
                {notice}
              </div>
            )}
            {error && (
              <div className="load-error" role="alert">
                <div>
                  <FiAlertCircle />
                  <span>{error}</span>
                </div>
                <button type="button" className="button button-secondary" onClick={loadAdminData}>
                  <FiRefreshCw /> Retry
                </button>
              </div>
            )}

            <section className="admin-stats">
              <article>
                <FiUsers />
                <span>Registered users</span>
                <strong>{users.length}</strong>
              </article>
              <article>
                <FiFolder />
                <span>Community projects</span>
                <strong>{projects.length}</strong>
              </article>
              <article>
                <FiShield />
                <span>Administrators</span>
                <strong>{users.filter((user) => user.role === "admin").length}</strong>
              </article>
            </section>

            {isLoading ? (
              <div className="public-loading">Loading platform data…</div>
            ) : (
              <>
                <section className="admin-section">
                  <div className="community-section-heading">
                    <div>
                      <p className="community-eyebrow">ACCESS & ACCOUNTS</p>
                      <h2>Users</h2>
                    </div>
                    <span>{filteredUsers.length} accounts</span>
                  </div>
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Account</th>
                          <th>Role</th>
                          <th>Status</th>
                          <th>Joined</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredUsers.map((user) => (
                          <tr key={user.id}>
                            <td>
                              <strong>{user.name}</strong>
                              <span>{user.email}</span>
                            </td>
                            <td>
                              <label className="visually-hidden" htmlFor={`role-${user.id}`}>
                                Role for {user.name}
                              </label>
                              <select
                                id={`role-${user.id}`}
                                value={user.role}
                                onChange={(event) => updateUser(user, { role: event.target.value })}
                              >
                                <option value="user">User</option>
                                <option value="admin">Admin</option>
                              </select>
                            </td>
                            <td>
                              <label className="visually-hidden" htmlFor={`status-${user.id}`}>
                                Status for {user.name}
                              </label>
                              <select
                                id={`status-${user.id}`}
                                value={user.status}
                                onChange={(event) =>
                                  updateUser(user, { status: event.target.value })
                                }
                              >
                                <option value="active">Active</option>
                                <option value="suspended">Suspended</option>
                              </select>
                            </td>
                            <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {filteredUsers.length === 0 && (
                      <p className="admin-empty">No accounts match your search.</p>
                    )}
                  </div>
                </section>

                <section className="admin-section">
                  <div className="community-section-heading">
                    <div>
                      <p className="community-eyebrow">PUBLIC CONTENT</p>
                      <h2>Projects</h2>
                    </div>
                    <span>{filteredProjects.length} projects</span>
                  </div>
                  <div className="admin-project-list">
                    {filteredProjects.map((project) => (
                      <article className="admin-project-row" key={project._id}>
                        <div className="community-project-icon">
                          <FiFolder />
                        </div>
                        <div>
                          <Link className="admin-project-title" to={`/projects/${project._id}`}>
                            {project.title}
                          </Link>
                          <span>
                            By {project.owner?.name || "Unknown member"} ·{" "}
                            {project.status || "Planned"}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="admin-danger-button"
                          onClick={() => deleteProject(project)}
                        >
                          Delete project
                        </button>
                      </article>
                    ))}
                    {filteredProjects.length === 0 && (
                      <p className="admin-empty">No projects match your search.</p>
                    )}
                  </div>
                </section>
              </>
            )}
          </div>
          <footer className="dashboard-footer">
            <span>© {new Date().getFullYear()} SkillSync</span>
            <span>Administrator workspace</span>
          </footer>
        </main>
      </div>
    </div>
  );
}

export default AdminDashboard;
