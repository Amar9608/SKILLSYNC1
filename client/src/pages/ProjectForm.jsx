import React from "react";
import { FiCalendar, FiX } from "react-icons/fi";

const ProjectForm = ({
  form,
  setForm,
  handleSubmit,
  onCancel,
  isSaving,
  isEditing,
}) => {
  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  return (
    <section className="project-form-panel" aria-labelledby="project-form-title">
      <div className="form-panel-heading">
        <div>
          <p className="eyebrow">{isEditing ? "KEEP IT UP TO DATE" : "TURN AN IDEA INTO ACTION"}</p>
          <h2 id="project-form-title">{isEditing ? "Edit project" : "Create a project"}</h2>
        </div>
        <button type="button" className="icon-button" onClick={onCancel} aria-label="Close form">
          <FiX />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="project-form">
        <div className="form-field form-field-wide">
          <label htmlFor="project-title">Project name <span>*</span></label>
          <input
            id="project-title"
            type="text"
            value={form.title}
            onChange={updateField("title")}
            placeholder="e.g. Build a team portfolio"
            maxLength={100}
            required
            autoFocus
          />
        </div>

        <div className="form-field form-field-wide">
          <label htmlFor="project-description">What are you building? <span>*</span></label>
          <textarea
            id="project-description"
            value={form.description}
            onChange={updateField("description")}
            placeholder="Add a short summary, goal, or next milestone..."
            rows={3}
            maxLength={1000}
            required
          />
          <span className="field-hint">{form.description.length}/1000 characters</span>
        </div>

        <div className="form-field">
          <label htmlFor="project-skills">Skills or tools</label>
          <input
            id="project-skills"
            type="text"
            value={form.skills}
            onChange={updateField("skills")}
            placeholder="React, Node.js, MongoDB"
            maxLength={200}
          />
          <span className="field-hint">Separate skills with commas</span>
        </div>

        <div className="form-field">
          <label htmlFor="project-status">Status</label>
          <select id="project-status" value={form.status} onChange={updateField("status")}>
            <option>Planned</option>
            <option>In progress</option>
            <option>Completed</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="project-priority">Priority</label>
          <select id="project-priority" value={form.priority} onChange={updateField("priority")}>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="project-due-date">Target date</label>
          <div className="date-input-wrap">
            <input
              id="project-due-date"
              type="date"
              value={form.dueDate}
              onChange={updateField("dueDate")}
            />
            <FiCalendar aria-hidden="true" />
          </div>
        </div>

        <div className="form-actions form-field-wide">
          <button type="button" className="button button-secondary" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="button button-primary" disabled={isSaving}>
            {isSaving ? "Saving..." : isEditing ? "Save changes" : "Create project"}
          </button>
        </div>
      </form>
    </section>
  );
};

export default ProjectForm;
