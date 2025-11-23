import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Collaborator from "./pages/Collaborator";


// Inside your <Routes>








function App() {
  const [username, setUsername] = useState('');

  useEffect(() => {
    const storedName = localStorage.getItem('user');
    if (storedName) {
      setUsername(storedName);
    }
  }, []);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/collaborators" element={<Collaborator />} />
       
        


      </Routes>
    </Router>
  );
}

export default App;
