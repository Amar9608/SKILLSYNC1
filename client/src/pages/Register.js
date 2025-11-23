import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post("http://localhost:5000/api/auth/register", form);
      localStorage.setItem("user", form.name);
      alert("Registered successfully!");
      navigate("/dashboard");
    } catch (err) {
      alert(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-purple-600 to-indigo-600 p-4">
      <div className="bg-white shadow-xl rounded-2xl overflow-hidden flex flex-col md:flex-row w-full max-w-4xl">
        
        {/* Left Side - Welcome Section */}
        <div className="md:w-1/2 w-full bg-cover bg-center flex flex-col justify-center text-white p-8"
             style={{ backgroundImage: "url('https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80')" }}>
          <div className="bg-black/40 p-6 rounded-lg">
            <h2 className="text-3xl font-semibold mb-3">Welcome</h2>
            <p className="text-sm mb-3">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Suspendisse aliquam varius rutrum purus.
            </p>
            <a href="#" className="text-indigo-300 underline hover:text-indigo-100 text-sm">
              Learn more
            </a>
          </div>
        </div>

        {/* Right Side - Register Form */}
        <div className="md:w-1/2 w-full p-8">
          <h2 className="text-2xl font-semibold mb-2 text-gray-800">Register</h2>
          <p className="text-gray-500 mb-6 text-sm">Create your account. It’s free and only takes a minute.</p>

          <form onSubmit={handleRegister}>
            <input
              type="text"
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full p-3 mb-3 border rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none"
              required
            />
            <input
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full p-3 mb-3 border rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none"
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full p-3 mb-3 border rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none"
              required
            />

            <div className="flex items-center mb-4">
              <input type="checkbox" className="mr-2" required />
              <span className="text-sm text-gray-600">
                I accept the{" "}
                <a href="#" className="text-indigo-500 hover:underline">
                  Terms of Use
                </a>{" "}
                &{" "}
                <a href="#" className="text-indigo-500 hover:underline">
                  Privacy Policy
                </a>
              </span>
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-500 text-white font-semibold py-3 rounded-lg hover:bg-indigo-600 transition-all duration-300"
            >
              Register Now
            </button>
          </form>

          <p className="text-sm mt-4 text-center text-gray-600">
            Already have an account?{" "}
            <Link to="/" className="text-indigo-500 hover:underline">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
