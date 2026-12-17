import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { FiArrowUpRight, FiCode, FiSearch, FiUsers } from "react-icons/fi";
import { Link } from "react-router-dom";
import { API_BASE } from "../auth/AuthContext";
import PublicLayout from "./PublicLayout";

const getErrorMessage = (error) =>
  error.response?.data?.message || error.message || "Could not load the SkillSync community.";

function Explore() {
  const [projects, setProjects] = useState([]);
  const [people, setPeople] = useState([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([axios.get(`${API_BASE}/projects`), axios.get(`${API_BASE}/users`)])
      .then(([projectResponse, peopleResponse]) => {
        if (!active) return;
        setProjects(projectResponse.data);
        setPeople(peopleResponse.data);
      })
      .catch((requestError) => {
        if (active) setError(getErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return projects;
    return projects.filter((project) =>
      [project.title, project.description, project.skills, project.owner?.name]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [projects, search]);

  const filteredPeople = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return people.slice(0, 4);
    return people
      .filter((person) =>
        [person.name, person.bio, ...(person.skills || [])]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(query)
      )
      .slice(0, 4);
  }, [people, search]);

  return (
    <PublicLayout>
      <section className="community-hero">
        <div className="community-hero-copy">
          <p className="community-eyebrow">
            <span /> THE SKILLSYNC COMMUNITY
          </p>
          <h1>
            Good ideas get better <span>when shared.</span>
          </h1>
          <p>
            Discover what people are building, find complementary skills, and make your next project
            a team effort.
          </p>
          <label className="community-search">
            <FiSearch aria-hidden="true" />
            <input
              type="search"
              placeholder="Search projects, skills, or people"
              aria-label="Search projects, skills, or people"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <a href="#community-projects">Explore</a>
          </label>
        </div>
        <div className="community-hero-art" aria-hidden="true">
          <div className="community-art-ring community-art-ring-one" />
          <div className="community-art-ring community-art-ring-two" />
          <div className="community-art-center">
            <FiCode />
          </div>
          <div className="community-art-pill art-pill-one">Ideas</div>
          <div className="community-art-pill art-pill-two">Skills</div>
          <div className="community-art-pill art-pill-three">Together</div>
        </div>
      </section>

      {error && (
        <div className="community-error" role="alert">
          {error}
        </div>
      )}

      <section className="community-section" id="community-projects">
        <div className="community-section-heading">
          <div>
            <p className="community-eyebrow">OPEN TO THE COMMUNITY</p>
            <h2>Projects in motion</h2>
          </div>
          <span>{filteredProjects.length} projects</span>
        </div>
        {isLoading ? (
          <div className="community-project-grid" aria-label="Loading projects">
            {[1, 2, 3].map((item) => (
              <div className="community-skeleton" key={item} />
            ))}
          </div>
        ) : filteredProjects.length ? (
          <div className="community-project-grid">
            {filteredProjects.map((project) => (
              <Link
                className="community-project-card"
                to={`/projects/${project._id}`}
                key={project._id}
              >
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
                <h3>{project.title}</h3>
                <p>
                  {project.description ||
                    "A new idea is taking shape. Open the project to learn more."}
                </p>
                <div className="community-tags">
                  {(project.skills || "")
                    .split(",")
                    .map((skill) => skill.trim())
                    .filter(Boolean)
                    .slice(0, 3)
                    .map((skill) => (
                      <span key={skill}>{skill}</span>
                    ))}
                </div>
                <div className="community-card-footer">
                  <span className="community-owner">
                    {project.owner?.name || "SkillSync member"}
                  </span>
                  <span className="community-member-count">
                    <FiUsers /> {project.memberCount || 0}
                  </span>
                  <FiArrowUpRight className="community-card-arrow" />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          !error && (
            <div className="community-empty">
              <h3>No matching projects yet</h3>
              <p>Try another search, or sign in and share your own idea.</p>
            </div>
          )
        )}
      </section>

      <section className="community-people-section">
        <div className="community-section-heading">
          <div>
            <p className="community-eyebrow">PEOPLE MAKE THE PROJECT</p>
            <h2>Meet the makers</h2>
          </div>
          <span>{filteredPeople.length} people</span>
        </div>
        {filteredPeople.length ? (
          <div className="community-people-grid">
            {filteredPeople.map((person) => (
              <Link className="community-person-card" to={`/profiles/${person.id}`} key={person.id}>
                <span className="community-avatar">
                  {person.avatarUrl ? (
                    <img src={person.avatarUrl} alt="" />
                  ) : (
                    person.name.slice(0, 1).toUpperCase()
                  )}
                </span>
                <strong>{person.name}</strong>
                <p>{person.bio || "Building, learning, and looking for the next good idea."}</p>
                <div className="community-tags">
                  {(person.skills || []).slice(0, 3).map((skill) => (
                    <span key={skill}>{skill}</span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          !isLoading && (
            <div className="community-empty">
              <h3>No makers found</h3>
              <p>Try searching for a different skill or name.</p>
            </div>
          )
        )}
      </section>
    </PublicLayout>
  );
}

export default Explore;
