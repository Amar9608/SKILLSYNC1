import React from "react";


const Header = ({
  username,
  darkMode,
  toggleDarkMode,
  toggleSidebar,
  searchText,
  setSearchText,
}) => {
  return (
    <header className="bg-white dark:bg-gray-800 shadow-md py-4 px-6 flex items-center justify-between sticky top-0 z-30 w-full">
      {/* Left - Logo + burger */}
      <div className="flex items-center">
        <button
          onClick={toggleSidebar}
          className="md:hidden text-gray-700 dark:text-gray-300 mr-4"
        >
          <i className="fas fa-bars text-xl"></i>
        </button>
        <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
          SkillSync
        </span>
      </div>

      {/* Middle - Search (now visible on all screens) */}
      <div className="flex relative w-full max-w-lg mx-4">
        <input
          type="text"
          placeholder="Search..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          className="w-full px-4 py-2 pl-10 rounded-lg border dark:border-gray-700 bg-gray-50 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
      </div>

      {/* Right - Dark mode & user */}
      <div className="flex items-center gap-4">
        <button onClick={toggleDarkMode} title="Toggle Dark Mode">
          <i
            className={`fas ${
              darkMode ? "fa-sun" : "fa-moon"
            } text-lg text-gray-700 dark:text-gray-300`}
          ></i>
        </button>
        <div className="relative group">
          <button className="flex items-center space-x-2">
            <img
              src="https://placehold.co/40x40"
              className="w-10 h-10 rounded-full border-2 border-indigo-500"
              alt="avatar"
            />
            <span className="hidden md:block font-medium">
              {username || "Users"}
            </span>
            <i className="fas fa-chevron-down hidden md:block text-sm"></i>
          </button>
          <div className="absolute right-0 mt-2 bg-white dark:bg-gray-700 shadow-lg rounded-md py-2 w-48 hidden group-hover:block z-50">
            <a
              href="#"
              className="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-600"
            >
              Profile
            </a>
            <a
              href="#"
              className="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-600"
            >
              Settings
            </a>
            <a
              href="#"
              onClick={() => {
                localStorage.clear();
                window.location.href = "/";
              }}
              className="block px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-600"
            >
              Logout
            </a>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
