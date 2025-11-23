import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
// import AOS from "aos";
// import "aos/dist/aos.css";



const Collaborator = () => {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    skills: "",
    image: null,
    github: "",
    linkedin: "",
  });
  const [editingUserId, setEditingUserId] = useState(null);
  const [editSkills, setEditSkills] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const fetchCollaborators = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/collaborators");
      setUsers(res.data);
    } catch (err) {
      console.error("Error fetching collaborators:", err);
    }
  };

  useEffect(() => {
    fetchCollaborators();
  }, []);

  const handleAddUser = async () => {
    const { name, email, skills, image, github, linkedin } = newUser;
    if (!name || !email || !skills || !image) {
      alert("All fields are required, including image!");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      alert("Please enter a valid email address.");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("email", email);
      formData.append("skills", skills);
      formData.append("image", image);
      formData.append("github", github);
      formData.append("linkedin", linkedin);

      const response = await axios.post(
        "http://localhost:5000/api/collaborators",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      setUsers([...users, response.data]);
      setNewUser({
        name: "",
        email: "",
        skills: "",
        image: null,
        github: "",
        linkedin: "",
      });
      setMessage("✅ Collaborator added!");
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      console.error("Error adding user:", err);
      alert("Something went wrong while adding.");
    }
  };

  const handleEditSkills = async (userId) => {
    try {
      await axios.patch(`http://localhost:5000/api/collaborators/${userId}`, {
        skills: editSkills.split(",").map((s) => s.trim()),
      });
      setEditingUserId(null);
      setEditSkills("");
      fetchCollaborators();
      setMessage("✅ Skills updated!");
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      console.error("Error updating skills:", err);
    }
  };

  const handleDeleteUser = async (userId) => {
    try {
      await axios.delete(`http://localhost:5000/api/collaborators/${userId}`);
      setUsers(users.filter((user) => user._id !== userId));
      setMessage("❌ Collaborator deleted.");
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      console.error("Error deleting user:", err);
    }
  };

  const filteredUsers = users.filter((user) =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className={`${darkMode ? "dark" : ""}`}>
      <div className="p-6 bg-gray-100 min-h-screen dark:bg-gray-900 dark:text-white">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold">🛠️ Manage Collaborators</h1>
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/dashboard")}
              className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded"
            >
              🔙 Back to Dashboard
            </button>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={darkMode}
                onChange={() => setDarkMode(!darkMode)}
              />
              <span className="text-sm">🌙 Dark Mode</span>
            </label>
          </div>
        </div>

        {message && (
          <div className="mb-4 bg-green-100 dark:bg-green-800 text-green-800 dark:text-white p-3 rounded">
            {message}
          </div>
        )}

        {/* Add Form */}
        <div className="mb-6 bg-white dark:bg-gray-800 p-4 rounded shadow">
          <h2 className="text-lg font-semibold mb-2">Add New Collaborator</h2>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              placeholder="Name"
              className="border p-2 rounded w-full sm:w-1/3"
              value={newUser.name}
              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
            />
            <input
              type="email"
              placeholder="Email"
              className="border p-2 rounded w-full sm:w-1/3"
              value={newUser.email}
              onChange={(e) =>
                setNewUser({ ...newUser, email: e.target.value })
              }
            />
            <input
              type="text"
              placeholder="Skills (comma-separated)"
              className="border p-2 rounded w-full sm:w-1/3"
              value={newUser.skills}
              onChange={(e) =>
                setNewUser({ ...newUser, skills: e.target.value })
              }
            />
            <input
              type="url"
              placeholder="GitHub URL"
              className="border p-2 rounded w-full sm:w-1/3"
              value={newUser.github}
              onChange={(e) =>
                setNewUser({ ...newUser, github: e.target.value })
              }
            />
            <input
              type="url"
              placeholder="LinkedIn URL"
              className="border p-2 rounded w-full sm:w-1/3"
              value={newUser.linkedin}
              onChange={(e) =>
                setNewUser({ ...newUser, linkedin: e.target.value })
              }
            />
            <input
              type="file"
              accept="image/*"
              className="border p-2 rounded w-full sm:w-1/3"
              onChange={(e) =>
                setNewUser({ ...newUser, image: e.target.files[0] })
              }
            />
          </div>
          <button
            onClick={handleAddUser}
            className="mt-4 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded"
          >
            ➕ Add Collaborator
          </button>
        </div>

        {/* Search Bar */}
        <input
          type="text"
          placeholder="🔍 Search by name"
          className="mb-6 p-2 border rounded w-full sm:w-1/2 text-black dark:text-white dark:bg-gray-700"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        {/* Collaborator List */}
        <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {filteredUsers.map((user) => (
            <li
              key={user._id}
              className="border dark:border-gray-700 p-4 rounded bg-white dark:bg-gray-800 shadow"
            >
              {user.imageUrl && (
                <img
                  src={`http://localhost:5000${user.imageUrl}`} // 👈 Ensure full URL
                  alt={user.name}
                  className="w-24 h-24 rounded-full object-cover mx-auto mb-2"
                />
              )}
              <p className="font-semibold text-lg text-center">{user.name}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
                {user.email}
              </p>

              {/* GitHub & LinkedIn */}
              <div className="flex justify-center gap-4 mt-2 text-xl">
                {user.github && (
                  <a
                    href={user.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-black dark:text-white hover:text-gray-600"
                  >
                    <i className="fab fa-github"></i>
                  </a>
                )}
                {user.linkedin && (
                  <a
                    href={user.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-700 dark:text-blue-300 hover:text-blue-500"
                  >
                    <i className="fab fa-linkedin"></i>
                  </a>
                )}
              </div>

              {editingUserId === user._id ? (
                <div className="mt-2">
                  <input
                    type="text"
                    value={editSkills}
                    onChange={(e) => setEditSkills(e.target.value)}
                    placeholder="Edit skills (comma separated)"
                    className="border p-2 rounded w-full sm:w-2/3"
                  />
                  <button
                    onClick={() => handleEditSkills(user._id)}
                    className="ml-2 bg-blue-600 text-white px-3 py-1 rounded"
                  >
                    💾 Save
                  </button>
                </div>
              ) : (
                <>
                  <div className="mt-2 flex flex-wrap gap-2 justify-center">
                    {user.skills.map((skill, i) => (
                      <span
                        key={i}
                        className="bg-indigo-100 text-indigo-700 px-2 py-1 rounded text-xs"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                  <div className="mt-2 flex justify-center gap-4">
                    <button
                      onClick={() => {
                        setEditingUserId(user._id);
                        setEditSkills(user.skills.join(", "));
                      }}
                      className="text-blue-600 text-sm"
                    >
                      ✏️ Edit
                    </button>
                    <button
                      onClick={() => handleDeleteUser(user._id)}
                      className="text-red-600 text-sm"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

  

export default Collaborator;
