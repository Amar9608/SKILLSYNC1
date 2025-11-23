const express = require("express");
const Project = require("../models/Project");

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { title, description, skills } = req.body;
    const newProject = new Project({ title, description, skills });
    await newProject.save();
    res.status(201).json({ message: "Project created" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// Get all projects
router.get("/", async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 }); // newest first
    res.status(200).json(projects);
  } catch (err) {
    res.status(500).json({ message: "Error fetching projects", error: err.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const updated = await Project.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "Project not found" });
    res.json({ message: "Project updated", project: updated });
  } catch (err) {
    res.status(500).json({ message: "Update error", error: err.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const removed = await Project.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ message: "Project not found" });
    res.json({ message: "Project deleted" });
  } catch (err) {
    res.status(500).json({ message: "Delete error", error: err.message });
  }
});

module.exports = router;