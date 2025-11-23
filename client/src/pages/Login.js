import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { FaGoogle, FaLinkedin, FaInstagram, FaPinterest } from "react-icons/fa";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:5000/api/auth/login", {
        email,
        password,
      });
      alert("Login successful");
      console.log(res.data);
      navigate("/dashboard");
    } catch (err) {
      alert(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-800 via-purple-900 to-indigo-900 text-white px-4">
      <div className="flex w-full max-w-5xl shadow-2xl rounded-xl overflow-hidden backdrop-blur-md bg-white/10">
        {/* Left Section */}
        <div className="w-1/2 hidden md:flex flex-col justify-center p-10 bg-purple-800">
          <h1 className="text-4xl font-extrabold mb-4">Welcome!</h1>
          <p className="text-sm mb-6">
            Collaborate and manage developers with skills from React to Node.js. Sign in to manage.
          </p>
          <button className="bg-gradient-to-r from-pink-500 to-red-500 px-4 py-2 text-sm font-semibold rounded shadow hover:scale-105 transition">
            Learn More
          </button>
        </div>

        {/* Right Section */}
        <form
          onSubmit={handleLogin}
          className="w-full md:w-1/2 bg-white bg-opacity-10 p-8 backdrop-blur rounded-r-xl"
        >
          <h2 className="text-2xl font-bold mb-6 text-center">Sign in</h2>
          <input
            type="email"
            placeholder="Email"
            value={email}
            required
            onChange={(e) => setEmail(e.target.value)}
            className="w-full mb-4 p-3 rounded bg-white bg-opacity-20 placeholder-white text-white focus:outline-none"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            required
            onChange={(e) => setPassword(e.target.value)}
            className="w-full mb-4 p-3 rounded bg-white bg-opacity-20 placeholder-white text-white focus:outline-none"
          />

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-pink-500 to-orange-500 text-white font-semibold py-2 rounded shadow hover:scale-105 transition"
          >
            Submit
          </button>

          <div className="text-center mt-4 text-sm">
            Don’t have an account?{" "}
            <Link to="/register" className="text-blue-300 underline">
              Register
            </Link>
          </div>

          <div className="flex justify-center mt-6 space-x-6">
            <button type="button" title="Login with Google">
              <FaGoogle className="text-xl hover:text-red-400" />
            </button>
            <button type="button" title="Login with LinkedIn">
              <FaLinkedin className="text-xl hover:text-blue-400" />
            </button>
            <button type="button" title="Instagram">
              <FaInstagram className="text-xl hover:text-pink-400" />
            </button>
            <button type="button" title="Pinterest">
              <FaPinterest className="text-xl hover:text-red-400" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
