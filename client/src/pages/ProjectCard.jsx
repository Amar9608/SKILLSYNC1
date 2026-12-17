import React from "react";
import {
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiEdit2,
  FiTrash2,
} from "react-icons/fi";

const getSkills = (project) =>
  (project.skills || project.skill || "")
    .split(",")
    .map((skill) => skill.trim())
    .filter(Boolean);

const formatDate = (date) => {
  if (!date) return "";
  const parsedDate = new Date(date);
  return Number.isNaN(parsedDate.getTime())
    ? ""
    : parsedDate.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
};

const ProjectCard = ({ project, onEdit, onDelete, onStatusChange }) => {
  const status = project.status || "In progress";
  const skills = getSkills(project);
  const createdDate = formatDate(project.createdAt);
  const dueDate = formatDate(project.dueDate);

  return (
    <article className="project-card">
      <div className="project-card-topline">
        <span className={`status-badge status-${status.toLowerCase().replace(/\s+/g, "-")}`}>
          {status === "Completed" ? <FiCheckCircle /> : <FiClock />}
          {status}
        </span>
        <div className="project-card-actions">
          <button
            type="button"
            className="card-icon-button"
            onClick={() => onEdit(project)}
            aria-label={`Edit ${project.title}`}
            title="Edit project"
          >
            <FiEdit2 />
          </button>
          <button
            type="button"
            className="card-icon-button card-delete"
            onClick={() => onDelete(project._id)}
            aria-label={`Delete ${project.title}`}
            title="Delete project"
          >
            <FiTrash2 />
          </button>
        </div>
      </div>

      <h3>{project.title}</h3>
      <p className="project-description">
        {project.description || "No description yet. Edit this project to add more detail."}
      </p>

      {skills.length > 0 && (
        <div className="skill-tags" aria-label="Project skills">
          {skills.slice(0, 4).map((skill) => (
            <span className="skill-tag" key={skill}>{skill}</span>
          ))}
          {skills.length > 4 && <span className="skill-tag skill-tag-more">+{skills.length - 4}</span>}
        </div>
      )}

      <div className="project-card-meta">
        <span className={`priority-label priority-${(project.priority || "Medium").toLowerCase()}`}>
          <span /> {project.priority || "Medium"} priority
        </span>
        {(dueDate || createdDate) && (
          <span className={dueDate ? "project-date project-due-date" : "project-date"}>
            <FiCalendar />
            {dueDate ? `Due ${dueDate}` : `Added ${createdDate}`}
          </span>
        )}
      </div>

      <div className="project-card-footer">
        <span className="project-created">
          {dueDate && createdDate ? `Added ${createdDate}` : "Project status"}
        </span>
        <label className="status-control">
          <span className="visually-hidden">Change status for {project.title}</span>
          <select
            value={status}
            onChange={(event) => onStatusChange(project, event.target.value)}
          >
            <option>Planned</option>
            <option>In progress</option>
            <option>Completed</option>
          </select>
        </label>
      </div>
    </article>
  );
};

export default ProjectCard;
