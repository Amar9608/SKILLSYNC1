import React from 'react';

const ProjectCard = ({ project, onEdit, onDelete }) => {
  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border dark:border-gray-700 shadow">
      <h3 className="text-xl font-semibold">{project.title}</h3>
      <p className="text-sm mt-1 text-gray-500">{project.skill}</p>
      <p className="mt-2 text-gray-700 dark:text-gray-300">{project.description}</p>
      <p className="text-xs text-gray-400 mt-2">
        {new Date(project.createdAt).toLocaleDateString()}
      </p>

      {/* Action Buttons */}
      <div className="mt-4 flex justify-end gap-3">
        <button
          onClick={() => onEdit(project)}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-yellow-500 rounded-md hover:bg-yellow-600 transition"
        >
          <i className="fas fa-edit"></i>
          Edit
        </button>
        <button
          onClick={() => onDelete(project._id)}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-500 rounded-md hover:bg-red-600 transition"
        >
          <i className="fas fa-trash-alt"></i>
          Delete
        </button>
      </div>
    </div>
  );
};

export default ProjectCard;
