const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

// Import route files
const authRoutes = require("./routes/auth");
const projectRoutes = require("./routes/projects");
const userRoutes = require("./routes/userRoutes");
const collaboratorRoutes = require("./routes/collaborators");
const path = require("path");





const app = express(); // Initialize Express app

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use("/api/auth", authRoutes);      // e.g., /api/auth/register
app.use("/api/projects", projectRoutes); 
app.use("/api/users", userRoutes);
app.use("/api/collaborators", collaboratorRoutes);
// app.use("/uploads", express.static("uploads"));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
// e.g., /api/projects (POST)

// Connect to MongoDB
mongoose.connect("mongodb://localhost:27017/skillsync", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("✅ MongoDB connected successfully"))
.catch((err) => console.error("❌ MongoDB connection error:", err));



// Start the server
// const PORT = 5000;
// app.listen(PORT, () => {
//   console.log(`🚀 Server running at: http://localhost:${PORT}`);
// });



// <--- our desired route

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));