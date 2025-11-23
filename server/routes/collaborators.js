const express = require('express');
const router = express.Router();
const Collaborator = require('../models/Collaborator');
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// Configure multer for image upload
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    const uniqueName = Date.now() + "-" + file.originalname;
    cb(null, uniqueName);
  },
});
const upload = multer({ storage });

/**
 * GET all collaborators
 */
router.get("/", async (req, res) => {
  try {
    const collaborators = await Collaborator.find();
    res.status(200).json(collaborators);
  } catch (error) {
    console.error('Error fetching collaborators:', error.message);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

/**
 * POST create new collaborator (with optional image + profiles)
 */
router.post("/", upload.single("image"), async (req, res) => {
  try {
    const { name, email, skills, linkedin, github } = req.body;
    const skillsArray = skills.split(",").map((s) => s.trim());
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : "";

    const newCollaborator = new Collaborator({
      name,
      email,
      skills: skillsArray,
      imageUrl,
      linkedin,
      github,
    });

    const saved = await newCollaborator.save();
    res.status(201).json(saved);
  } catch (error) {
    console.error("Error creating collaborator:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

/**
 * PATCH update collaborator skills
 */
router.patch("/:id", async (req, res) => {
  try {
    const { skills } = req.body;
    const updated = await Collaborator.findByIdAndUpdate(
      req.params.id,
      { skills },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    console.error("Error updating skills:", err.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

/**
 * DELETE collaborator
 */
router.delete("/:id", async (req, res) => {
  try {
    await Collaborator.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted" });
  } catch (error) {
    console.error("Error deleting collaborator:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

module.exports = router;
