import React from "react";
import ProjectCard from "./ProjectCard";

const ProjectList = ({ projects, onEdit, onDelete, onStatusChange }) => (
  <div className="project-grid">
    {projects.map((project) => (
      <ProjectCard
        key={project._id}
        project={project}
        onEdit={onEdit}
        onDelete={onDelete}
        onStatusChange={onStatusChange}
      />
    ))}
  </div>
);

export default ProjectList;
