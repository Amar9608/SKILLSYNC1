import React from 'react';

const ProjectForm = ({ form, setForm, handleSubmit }) => {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Add New Project</h2>
      <form onSubmit={handleSubmit} className="grid gap-4 max-w-xl">
        <input
          type="text"
          placeholder="Project Title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
          className="px-4 py-2 rounded-lg border dark:border-gray-600 bg-white dark:bg-gray-800"
        />
        <input
          type="text"
          placeholder="Skills Used"
          value={form.skill}
          onChange={(e) => setForm({ ...form, skill: e.target.value })}
          required
          className="px-4 py-2 rounded-lg border dark:border-gray-600 bg-white dark:bg-gray-800"
        />
        <textarea
          placeholder="Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          required
          className="px-4 py-2 rounded-lg border dark:border-gray-600 bg-white dark:bg-gray-800"
        ></textarea>
        <button type="submit" className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700">
          Submit Project
        </button>
      </form>
    </div>
  );
};

export default ProjectForm;
