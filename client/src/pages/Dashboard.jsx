import React, { useState, useEffect } from "react";
import axios from "axios";
import Header from "./Header";
import Sidebar from "./Sidebar";
import ProjectForm from "./ProjectForm";
import ProjectList from "./ProjectList";
import { useNavigate } from "react-router-dom";

function Dashboard() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth >= 768);
  const [darkMode, setDarkMode] = useState(false);
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState({ title: "", skill: "", description: "" });
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [username, setUsername] = useState("");
  const [searchText, setSearchText] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const resize = () => setIsSidebarOpen(window.innerWidth >= 768);
    window.addEventListener("resize", resize);
    resize();
    return () => window.removeEventListener("resize", resize);
  }, []);

  useEffect(() => {
    const storedName = localStorage.getItem("user");
    if (storedName) setUsername(storedName);
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/projects");
      setProjects(res.data);
    } catch (err) {
      console.error("Failed to fetch projects:", err.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await axios.put(
          `http://localhost:5000/api/projects/${editingId}`,
          form
        );
      } else {
        await axios.post("http://localhost:5000/api/projects", form);
      }
      fetchProjects();
      setForm({ title: "", skill: "", description: "" });
      setShowForm(false);
      setEditingId(null);
    } catch (err) {
      console.error("Failed to submit project:", err.message);
    }
  };

  const handleEdit = (project) => {
    setForm({
      title: project.title,
      skill: project.skill,
      description: project.description,
    });
    setEditingId(project._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/projects/${id}`);
      fetchProjects();
    } catch (err) {
      console.error("Failed to delete project:", err.message);
    }
  };
  

  const filteredProjects = projects.filter((proj) =>
    [proj.title, proj.skill, proj.description].some((field) =>
      field?.toLowerCase().includes(searchText.toLowerCase())
    )
  );

  return (
    <div className={darkMode ? "dark" : ""}>
      <div className="min-h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-white transition-all">
        <Header
          username={username}
          darkMode={darkMode}
          toggleDarkMode={() => setDarkMode(!darkMode)}
          toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          searchText={searchText}
          setSearchText={setSearchText}
        />

        <div className="flex">
          <Sidebar isSidebarOpen={isSidebarOpen} />

          {isSidebarOpen && window.innerWidth < 768 && (
            <div
              className="fixed inset-0 bg-black bg-opacity-50 z-10"
              onClick={() => setIsSidebarOpen(false)}
            />
          )}

          <main className="flex-1 p-4 sm:p-6 md:p-8">
            <h1 className="text-2xl sm:text-3xl font-bold mb-6">
              Welcome, {username || "User"} 👋
            </h1>

            {/* Dashboard Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
              {[
                ["Active Courses", "3", "from-indigo-500 to-purple-600"],
                ["New Invitations", "2", "from-green-400 to-green-600"],
                ["Skills Updated", "5", "from-yellow-400 to-yellow-600"],
                ["Collaborations", "4", "from-pink-500 to-pink-700"],
              ].map(([title, value, gradient], idx) => (
                <div
                  key={idx}
                  className={`bg-gradient-to-r ${gradient} text-white p-5 rounded-xl shadow`}
                >
                  <p className="text-sm">{title}</p>
                  <p className="text-2xl font-bold mt-1">{value}</p>
                </div>
              ))}
            </div>

            {/* Dashboard Action Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  icon: "search-plus",
                  label: "Find Collaborator",
                  action: () => navigate("/collaborators"),
                },
                {
                  icon: "plus-square",
                  label: "Post a Project",
                  action: () => setShowForm(!showForm),
                },
                {
                  icon: "tasks",
                  label: "Update Skills",
                  action: () => alert("Coming soon..."),
                },
                {
                  icon: "play-circle",
                  label: "Continue Learning",
                  action: () => alert("Coming soon..."),
                },
               
              ].map(({ icon, label, action }, idx) => (
                <div
                  key={idx}
                  onClick={action}
                  className="cursor-pointer bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-xl p-5 text-center flex flex-col items-center justify-center hover:shadow transition"
                >
                  <div className="bg-indigo-100 text-indigo-600 dark:bg-indigo-600 dark:text-white p-4 rounded-full mb-3">
                    <i className={`fas fa-${icon} text-2xl`}></i>
                  </div>
                  <p className="font-medium text-sm">{label}</p>
                </div>
              ))}
            </div>

            {showForm && (
              <div className="mt-10">
                <ProjectForm
                  form={form}
                  setForm={setForm}
                  handleSubmit={handleSubmit}
                />
              </div>
            )}

            <ProjectList
              projects={filteredProjects}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />

            <div className="text-center text-xs text-gray-400 dark:text-gray-600 mt-12">
              &copy; {new Date().getFullYear()} SkillSync. All rights reserved.
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
