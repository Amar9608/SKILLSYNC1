import React from "react";


const Sidebar = ({ isSidebarOpen }) => {
  return (
    <aside
      className={`fixed md:relative top-0 left-0 z-40 h-full w-64 bg-white dark:bg-gray-800 p-6 shadow-lg transform transition-transform duration-300 ease-in-out ${
        isSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      }`}
    >
      <h2 className="text-xl font-semibold mb-6">Navigation</h2>
      <ul className="space-y-4 text-gray-700 dark:text-gray-200">
        <li>
          <a href="#" className="flex items-center hover:text-indigo-500">
            <i className="fas fa-home mr-3"></i> Dashboard
          </a>
        </li>
        <li>
          <a href="#" className="flex items-center hover:text-indigo-500">
            <i className="fas fa-lightbulb mr-3"></i> My Skills
          </a>
        </li>
        <li>
          <a href="#" className="flex items-center hover:text-indigo-500">
            <i className="fas fa-project-diagram mr-3"></i> Projects
          </a>
        </li>
        <li>
          <a href="#" className="flex items-center hover:text-indigo-500">
            <i className="fas fa-graduation-cap mr-3"></i> Learning
          </a>
        </li>
        
      </ul>
    </aside>
  );
};

export default Sidebar;
