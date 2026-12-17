import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import {
  FiArrowLeft,
  FiCheck,
  FiCode,
  FiDownload,
  FiEdit2,
  FiFile,
  FiSend,
  FiShield,
  FiTrash2,
  FiUsers,
} from "react-icons/fi";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { API_BASE, useAuth } from "../auth/AuthContext";
import PublicLayout from "./PublicLayout";

const EMPTY_SNIPPET = { title: "", language: "javascript", code: "" };

function ProjectDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [membership, setMembership] = useState(null);
  const [members, setMembers] = useState([]);
  const [contributions, setContributions] = useState([]);
  const [snippet, setSnippet] = useState(EMPTY_SNIPPET);
  const [sharedFile, setSharedFile] = useState(null);
  const [fileTitle, setFileTitle] = useState("");
  const [activeTab, setActiveTab] = useState("code");
  const [isEditingProject, setIsEditingProject] = useState(false);
  const [projectForm, setProjectForm] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    axios
      .get(`${API_BASE}/projects/${id}`)
      .then(({ data }) => {
        if (active) setProject(data);
      })
      .catch((requestError) => {
        if (active)
          setError(
            requestError.response?.data?.message ||
              requestError.message ||
              "Could not load this project."
          );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const ownerId = typeof project?.owner === "string" ? project.owner : project?.owner?._id;
  const isOwner = Boolean(user && ownerId === user.id);
  const canManage = Boolean(user && (isOwner || user.role === "admin"));
  const canShare = Boolean(user && (canManage || membership?.status === "approved"));

  useEffect(() => {
    let active = true;
    if (!user || !project) {
      setMembership(null);
      return () => {
        active = false;
      };
    }
    axios
      .get(`${API_BASE}/projects/${id}/membership`)
      .then(({ data }) => {
        if (active) setMembership(data);
      })
      .catch((requestError) => {
        if (active)
          setError(
            requestError.response?.data?.message ||
              requestError.message ||
              "Could not check your project membership."
          );
      });
    return () => {
      active = false;
    };
  }, [id, project, user]);

  const loadCollaboration = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API_BASE}/projects/${id}/contributions`);
      setContributions(data);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Could not load shared code."
      );
    }
  }, [id]);

  useEffect(() => {
    if (canShare) loadCollaboration();
  }, [canShare, id, loadCollaboration]);

  const loadMembers = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API_BASE}/projects/${id}/members`);
      setMembers(data);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Could not load membership requests."
      );
    }
  }, [id]);

  useEffect(() => {
    if (canManage) loadMembers();
  }, [canManage, id, loadMembers]);

  const startEditingProject = () => {
    setProjectForm({
      title: project.title || "",
      description: project.description || "",
      skills: project.skills || "",
      status: project.status || "Planned",
      priority: project.priority || "Medium",
    });
    setIsEditingProject(true);
  };

  const saveProject = async (event) => {
    event.preventDefault();
    setIsBusy(true);
    setError("");
    try {
      await axios.put(`${API_BASE}/projects/${id}`, projectForm);
      const { data } = await axios.get(`${API_BASE}/projects/${id}`);
      setProject(data);
      setIsEditingProject(false);
      setNotice("Project details updated.");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Could not update this project."
      );
    } finally {
      setIsBusy(false);
    }
  };

  const deleteProject = async () => {
    if (!window.confirm(`Permanently delete "${project.title}" and its shared files?`)) return;
    setIsBusy(true);
    setError("");
    try {
      await axios.delete(`${API_BASE}/projects/${id}`);
      navigate("/explore", { replace: true });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Could not delete this project."
      );
    } finally {
      setIsBusy(false);
    }
  };

  const requestMembership = async () => {
    if (!user) {
      navigate("/", { state: { from: location }, replace: false });
      return;
    }
    setIsBusy(true);
    setError("");
    try {
      const { data } = await axios.post(`${API_BASE}/projects/${id}/join`);
      setMembership((current) => ({ ...current, status: "pending" }));
      setNotice(data.message);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Could not send your request."
      );
    } finally {
      setIsBusy(false);
    }
  };

  const reviewRequest = async (member, status) => {
    setIsBusy(true);
    setError("");
    try {
      await axios.patch(`${API_BASE}/projects/${id}/members/${member.user._id}`, { status });
      await loadMembers();
      setNotice(`Request ${status}.`);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Could not update this request."
      );
    } finally {
      setIsBusy(false);
    }
  };

  const shareSnippet = async (event) => {
    event.preventDefault();
    setIsBusy(true);
    setError("");
    try {
      await axios.post(`${API_BASE}/projects/${id}/contributions`, {
        type: "code",
        ...snippet,
      });
      setSnippet(EMPTY_SNIPPET);
      await loadCollaboration();
      setNotice("Code snippet shared with project members.");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Could not share this snippet."
      );
    } finally {
      setIsBusy(false);
    }
  };

  const shareFile = async (event) => {
    event.preventDefault();
    if (!sharedFile) {
      setError("Choose a supported source-code or text file.");
      return;
    }
    const formData = new FormData();
    formData.append("type", "file");
    formData.append("title", fileTitle.trim() || sharedFile.name);
    formData.append("file", sharedFile);

    setIsBusy(true);
    setError("");
    try {
      await axios.post(`${API_BASE}/projects/${id}/contributions`, formData);
      setSharedFile(null);
      setFileTitle("");
      event.target.reset();
      await loadCollaboration();
      setNotice("File shared with project members.");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || requestError.message || "Could not share this file."
      );
    } finally {
      setIsBusy(false);
    }
  };

  const downloadFile = async (contribution) => {
    try {
      const { data } = await axios.get(
        `${API_BASE}/projects/contributions/${contribution.id}/file`,
        { responseType: "blob" }
      );
      const url = window.URL.createObjectURL(data);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = contribution.fileName;
      anchor.click();
      window.URL.revokeObjectURL(url);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Could not download this file."
      );
    }
  };

  const removeContribution = async (contribution) => {
    if (!window.confirm(`Remove "${contribution.title}" from this project?`)) return;
    try {
      await axios.delete(`${API_BASE}/projects/contributions/${contribution.id}`);
      setContributions((current) => current.filter((item) => item.id !== contribution.id));
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Could not remove this contribution."
      );
    }
  };

  if (isLoading) {
    return (
      <PublicLayout>
        <div className="public-loading">Loading project…</div>
      </PublicLayout>
    );
  }
  if (!project) {
    return (
      <PublicLayout>
        <div className="community-error" role="alert">
          {error || "Project not found."}
        </div>
      </PublicLayout>
    );
  }

  const membershipStatus = membership?.status;
  const requestLabel =
    membershipStatus === "pending"
      ? "Request pending"
      : membershipStatus === "rejected"
        ? "Request again"
        : "Request to collaborate";

  return (
    <PublicLayout>
      <Link to="/explore" className="project-back-link">
        <FiArrowLeft /> Back to explore
      </Link>
      <section className="project-detail-hero">
        <div className="project-detail-heading">
          <div className="community-card-top">
            <span className="community-project-icon">
              <FiCode />
            </span>
            <span
              className={`community-status community-status-${(project.status || "planned").toLowerCase().replace(/\s+/g, "-")}`}
            >
              {project.status || "Planned"}
            </span>
          </div>
          <p className="community-eyebrow">COMMUNITY PROJECT</p>
          <h1>{project.title}</h1>
          <p className="project-detail-description">
            {project.description ||
              "This project is getting started. Reach out to the owner to learn more."}
          </p>
          <div className="community-tags">
            {(project.skills || "")
              .split(",")
              .map((skill) => skill.trim())
              .filter(Boolean)
              .map((skill) => (
                <span key={skill}>{skill}</span>
              ))}
          </div>
          <div className="project-detail-owner">
            <span className="community-avatar">
              {project.owner?.name?.slice(0, 1).toUpperCase() || "S"}
            </span>
            <span>
              Created by <strong>{project.owner?.name || "SkillSync member"}</strong>
            </span>
          </div>
          {canManage && !isEditingProject && (
            <div className="project-admin-actions">
              <button type="button" className="project-edit-button" onClick={startEditingProject}>
                <FiEdit2 /> Edit project
              </button>
              <button
                type="button"
                className="project-delete-button"
                disabled={isBusy}
                onClick={deleteProject}
              >
                <FiTrash2 /> Delete
              </button>
            </div>
          )}
          {canManage && isEditingProject && projectForm && (
            <form className="project-edit-form" onSubmit={saveProject}>
              <label>
                Project title
                <input
                  value={projectForm.title}
                  onChange={(event) =>
                    setProjectForm({ ...projectForm, title: event.target.value })
                  }
                  maxLength={100}
                  required
                />
              </label>
              <label>
                Description
                <textarea
                  value={projectForm.description}
                  onChange={(event) =>
                    setProjectForm({ ...projectForm, description: event.target.value })
                  }
                  maxLength={1000}
                  rows={4}
                />
              </label>
              <label>
                Skills
                <input
                  value={projectForm.skills}
                  onChange={(event) =>
                    setProjectForm({ ...projectForm, skills: event.target.value })
                  }
                  maxLength={200}
                  placeholder="React, Node.js, MongoDB"
                />
              </label>
              <div className="project-edit-selects">
                <label>
                  Status
                  <select
                    value={projectForm.status}
                    onChange={(event) =>
                      setProjectForm({ ...projectForm, status: event.target.value })
                    }
                  >
                    <option>Planned</option>
                    <option>In progress</option>
                    <option>Completed</option>
                  </select>
                </label>
                <label>
                  Priority
                  <select
                    value={projectForm.priority}
                    onChange={(event) =>
                      setProjectForm({ ...projectForm, priority: event.target.value })
                    }
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </label>
              </div>
              <div className="project-admin-actions">
                <button type="submit" className="public-cta-button" disabled={isBusy}>
                  Save changes
                </button>
                <button
                  type="button"
                  className="project-edit-button"
                  onClick={() => setIsEditingProject(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
          {user && !canManage && (
            <button
              type="button"
              className="public-cta-button"
              disabled={isBusy || membershipStatus === "pending" || membershipStatus === "approved"}
              onClick={requestMembership}
            >
              {membershipStatus === "approved" ? <FiCheck /> : <FiUsers />}
              {membershipStatus === "approved" ? "You’re a member" : requestLabel}
            </button>
          )}
          {!user && (
            <button type="button" className="public-cta-button" onClick={requestMembership}>
              <FiUsers /> Sign in to request access
            </button>
          )}
          {membershipStatus === "pending" && (
            <p className="project-inline-note">The project owner will review your request.</p>
          )}
        </div>
        <aside className="project-detail-aside">
          <span className="project-detail-aside-icon">
            <FiUsers />
          </span>
          <strong>{project.memberCount || 0}</strong>
          <span>approved collaborators</span>
          <p>
            Join requests are reviewed by the project owner. Shared code is only visible to approved
            members.
          </p>
        </aside>
      </section>

      {notice && (
        <div className="community-success" role="status">
          {notice}
        </div>
      )}
      {error && (
        <div className="community-error" role="alert">
          {error}
        </div>
      )}

      {canManage && (
        <section className="project-members-section">
          <div className="community-section-heading">
            <div>
              <p className="community-eyebrow">
                <FiShield /> OWNER CONTROLS
              </p>
              <h2>Collaboration requests</h2>
            </div>
            <span>{members.filter((member) => member.status === "pending").length} waiting</span>
          </div>
          {members.filter((member) => member.status === "pending").length === 0 ? (
            <p className="project-empty-note">No requests to review right now.</p>
          ) : (
            <div className="project-request-list">
              {members
                .filter((member) => member.status === "pending")
                .map((member) => (
                  <article className="project-request" key={member.user._id}>
                    <span className="community-avatar">
                      {member.user.name?.slice(0, 1).toUpperCase() || "S"}
                    </span>
                    <div>
                      <strong>{member.user.name}</strong>
                      <span>Requested to join</span>
                    </div>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => reviewRequest(member, "approved")}
                    >
                      <FiCheck /> Approve
                    </button>
                    <button
                      type="button"
                      className="project-reject-button"
                      disabled={isBusy}
                      onClick={() => reviewRequest(member, "rejected")}
                    >
                      Decline
                    </button>
                  </article>
                ))}
            </div>
          )}
        </section>
      )}

      {canShare ? (
        <section className="project-code-section">
          <div className="community-section-heading">
            <div>
              <p className="community-eyebrow">MEMBER WORKSPACE</p>
              <h2>Shared code & files</h2>
            </div>
            <span>
              <FiShield /> Members only
            </span>
          </div>
          <div className="project-code-layout">
            <div className="project-share-panel">
              <div className="project-tabs" role="tablist" aria-label="Share content type">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "code"}
                  className={activeTab === "code" ? "active" : ""}
                  onClick={() => setActiveTab("code")}
                >
                  <FiCode /> Snippet
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "file"}
                  className={activeTab === "file" ? "active" : ""}
                  onClick={() => setActiveTab("file")}
                >
                  <FiFile /> File
                </button>
              </div>
              {activeTab === "code" ? (
                <form className="project-share-form" onSubmit={shareSnippet}>
                  <label>
                    Snippet title
                    <input
                      value={snippet.title}
                      onChange={(event) => setSnippet({ ...snippet, title: event.target.value })}
                      maxLength={100}
                      required
                    />
                  </label>
                  <label>
                    Language
                    <input
                      value={snippet.language}
                      onChange={(event) => setSnippet({ ...snippet, language: event.target.value })}
                      maxLength={40}
                    />
                  </label>
                  <label>
                    Code
                    <textarea
                      value={snippet.code}
                      onChange={(event) => setSnippet({ ...snippet, code: event.target.value })}
                      maxLength={20000}
                      rows={7}
                      required
                    />
                  </label>
                  <button type="submit" className="public-cta-button" disabled={isBusy}>
                    <FiSend /> Share snippet
                  </button>
                </form>
              ) : (
                <form className="project-share-form" onSubmit={shareFile}>
                  <label>
                    File title
                    <input
                      value={fileTitle}
                      onChange={(event) => setFileTitle(event.target.value)}
                      maxLength={100}
                      placeholder="Optional"
                    />
                  </label>
                  <label>
                    Source or text file
                    <input
                      type="file"
                      accept=".c,.cpp,.cs,.css,.go,.html,.java,.js,.jsx,.json,.md,.php,.py,.rs,.sh,.sql,.ts,.tsx,.txt,.xml,.yaml,.yml"
                      onChange={(event) => setSharedFile(event.target.files?.[0] || null)}
                      required
                    />
                  </label>
                  <p className="project-inline-note">
                    Up to 2 MB. Files are private to approved project members and are never
                    executed.
                  </p>
                  <button type="submit" className="public-cta-button" disabled={isBusy}>
                    <FiSend /> Share file
                  </button>
                </form>
              )}
            </div>
            <div className="project-contribution-list">
              {contributions.length === 0 ? (
                <div className="community-empty">
                  <h3>No shared code yet</h3>
                  <p>Share a snippet or a source file to start collaborating.</p>
                </div>
              ) : (
                contributions.map((contribution) => (
                  <article className="project-contribution" key={contribution.id}>
                    <div className="project-contribution-heading">
                      <span className="project-contribution-icon">
                        {contribution.type === "file" ? <FiFile /> : <FiCode />}
                      </span>
                      <div>
                        <h3>{contribution.title}</h3>
                        <p>
                          {contribution.language || contribution.fileName} ·{" "}
                          {contribution.author?.name || "Member"}
                        </p>
                      </div>
                      {contribution.type === "file" && (
                        <button
                          type="button"
                          className="project-download-button"
                          onClick={() => downloadFile(contribution)}
                          aria-label={`Download ${contribution.fileName}`}
                        >
                          <FiDownload />
                        </button>
                      )}
                      {(canManage ||
                        contribution.author?.id === user?.id ||
                        contribution.author?._id === user?.id) && (
                        <button
                          type="button"
                          className="project-remove-button"
                          onClick={() => removeContribution(contribution)}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    {contribution.type === "code" && (
                      <pre>
                        <code>{contribution.code}</code>
                      </pre>
                    )}
                  </article>
                ))
              )}
            </div>
          </div>
        </section>
      ) : (
        <section className="project-locked-panel">
          <span>
            <FiShield />
          </span>
          <div>
            <h2>Shared code is for project members</h2>
            <p>Request to collaborate and the owner can approve access to snippets and files.</p>
          </div>
        </section>
      )}
    </PublicLayout>
  );
}

export default ProjectDetail;
