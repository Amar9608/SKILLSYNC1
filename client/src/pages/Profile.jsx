import React, { useEffect, useState } from "react";
import axios from "axios";
import { FiArrowUpRight, FiCode, FiLayers } from "react-icons/fi";
import { Link, useParams } from "react-router-dom";
import { API_BASE, useAuth } from "../auth/AuthContext";
import PublicLayout from "./PublicLayout";

function Profile() {
  const { id } = useParams();
  const { user, setUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [projects, setProjects] = useState([]);
  const [profileForm, setProfileForm] = useState({
    name: "",
    bio: "",
    skills: "",
    avatarUrl: "",
  });
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [notice, setNotice] = useState("");
  const isOwnProfile = user?.id === id;

  useEffect(() => {
    let active = true;
    Promise.all([
      axios.get(`${API_BASE}/users/${id}`),
      axios.get(`${API_BASE}/users/${id}/projects`),
    ])
      .then(([profileResponse, projectResponse]) => {
        if (!active) return;
        setProfile(profileResponse.data.user);
        setProfileForm({
          name: profileResponse.data.user.name,
          bio: profileResponse.data.user.bio || "",
          skills: (profileResponse.data.user.skills || []).join(", "),
          avatarUrl: profileResponse.data.user.avatarUrl || "",
        });
        setProjects(projectResponse.data);
      })
      .catch((requestError) => {
        if (active) {
          setLoadError(
            requestError.response?.data?.message ||
              requestError.message ||
              "Could not load this profile."
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const saveProfile = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setSaveError("");
    setNotice("");
    try {
      const { data } = await axios.put(`${API_BASE}/users/me`, {
        ...profileForm,
        skills: profileForm.skills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
      });
      setProfile({
        id: data.user.id,
        name: data.user.name,
        bio: data.user.bio,
        skills: data.user.skills,
        avatarUrl: data.user.avatarUrl,
      });
      setUser(data.user);
      setIsEditing(false);
      setNotice("Your public profile is updated.");
    } catch (requestError) {
      setSaveError(
        requestError.response?.data?.message ||
          requestError.message ||
          "Could not update your profile."
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <PublicLayout>
      {isLoading ? (
        <div className="public-loading">Loading profile…</div>
      ) : loadError ? (
        <div className="community-error" role="alert">
          {loadError}
        </div>
      ) : (
        <>
          <section className="profile-hero">
            <div className="profile-avatar">
              {profile.avatarUrl ? (
                <img src={profile.avatarUrl} alt="" />
              ) : (
                profile.name.slice(0, 1).toUpperCase()
              )}
            </div>
            <p className="community-eyebrow">SKILLSYNC MEMBER</p>
            <h1>{profile.name}</h1>
            <p className="profile-bio">
              {profile.bio || "A maker sharing skills and building good things with the community."}
            </p>
            {profile.skills?.length > 0 && (
              <div className="community-tags profile-skills">
                {profile.skills.map((skill) => (
                  <span key={skill}>{skill}</span>
                ))}
              </div>
            )}
            {isOwnProfile && !isEditing && (
              <button
                type="button"
                className="project-edit-button"
                onClick={() => setIsEditing(true)}
              >
                Edit public profile
              </button>
            )}
            {isOwnProfile && isEditing && (
              <form className="profile-edit-form" onSubmit={saveProfile}>
                <label>
                  Name
                  <input
                    value={profileForm.name}
                    onChange={(event) =>
                      setProfileForm({ ...profileForm, name: event.target.value })
                    }
                    maxLength={80}
                    required
                  />
                </label>
                <label>
                  About you
                  <textarea
                    value={profileForm.bio}
                    onChange={(event) =>
                      setProfileForm({ ...profileForm, bio: event.target.value })
                    }
                    maxLength={280}
                    rows={3}
                  />
                </label>
                <label>
                  Skills, separated by commas
                  <input
                    value={profileForm.skills}
                    onChange={(event) =>
                      setProfileForm({ ...profileForm, skills: event.target.value })
                    }
                    placeholder="React, UI design, Node.js"
                  />
                </label>
                <label>
                  Avatar image URL
                  <input
                    type="url"
                    value={profileForm.avatarUrl}
                    onChange={(event) =>
                      setProfileForm({ ...profileForm, avatarUrl: event.target.value })
                    }
                    maxLength={500}
                    placeholder="https://example.com/avatar.png"
                  />
                </label>
                <div className="project-admin-actions">
                  <button type="submit" className="public-cta-button" disabled={isSaving}>
                    Save profile
                  </button>
                  <button
                    type="button"
                    className="project-edit-button"
                    onClick={() => setIsEditing(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
            {saveError && (
              <p className="community-error" role="alert">
                {saveError}
              </p>
            )}
            {notice && (
              <p className="community-success" role="status">
                {notice}
              </p>
            )}
          </section>

          <section className="community-section profile-projects">
            <div className="community-section-heading">
              <div>
                <p className="community-eyebrow">MADE IN THE COMMUNITY</p>
                <h2>Public projects</h2>
              </div>
              <span>{projects.length} projects</span>
            </div>
            {projects.length ? (
              <div className="community-project-grid">
                {projects.map((project) => (
                  <Link
                    className="community-project-card"
                    to={`/projects/${project._id}`}
                    key={project._id}
                  >
                    <div className="community-card-top">
                      <span className="community-project-icon">
                        <FiLayers />
                      </span>
                      <span
                        className={`community-status community-status-${(project.status || "planned").toLowerCase().replace(/\s+/g, "-")}`}
                      >
                        {project.status || "Planned"}
                      </span>
                    </div>
                    <h3>{project.title}</h3>
                    <p>{project.description || "A project built by the SkillSync community."}</p>
                    <div className="community-card-footer">
                      <span className="community-owner">
                        <FiCode /> {project.memberCount || 0} members
                      </span>
                      <FiArrowUpRight className="community-card-arrow" />
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="community-empty">
                <h3>No public projects yet</h3>
                <p>Check back later to see what they build next.</p>
              </div>
            )}
          </section>
        </>
      )}
    </PublicLayout>
  );
}

export default Profile;
