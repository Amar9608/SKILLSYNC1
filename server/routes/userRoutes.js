const express = require("express");
const mongoose = require("mongoose");
const User = require("../models/user");
const Project = require("../models/Project");
const { publicUser, requireAuth } = require("../middleware/auth");

const router = express.Router();

const publicProfile = (user) => ({
  id: user._id.toString(),
  name: user.name,
  bio: user.bio || "",
  skills: user.skills || [],
  avatarUrl: user.avatarUrl || "",
});

router.get("/", async (_req, res) => {
  const users = await User.find({ status: { $ne: "suspended" } })
    .select("name bio skills avatarUrl")
    .sort({ name: 1 });
  res.json(users.map(publicProfile));
});

router.put("/me", requireAuth, async (req, res) => {
  const updates = {};
  const { name, bio, skills, avatarUrl } = req.body;

  if (name !== undefined) {
    if (typeof name !== "string" || !name.trim() || name.trim().length > 80) {
      return res.status(400).json({ message: "Name must be between 1 and 80 characters." });
    }
    updates.name = name.trim();
  }
  if (bio !== undefined) {
    if (typeof bio !== "string" || bio.length > 280) {
      return res.status(400).json({ message: "Bio must be 280 characters or fewer." });
    }
    updates.bio = bio.trim();
  }
  if (skills !== undefined) {
    if (
      !Array.isArray(skills) ||
      skills.length > 15 ||
      skills.some((skill) => typeof skill !== "string" || skill.trim().length > 40)
    ) {
      return res.status(400).json({ message: "Add up to 15 valid skills." });
    }
    updates.skills = [...new Set(skills.map((skill) => skill.trim()).filter(Boolean))];
  }
  if (avatarUrl !== undefined) {
    if (typeof avatarUrl !== "string" || avatarUrl.length > 500) {
      return res.status(400).json({ message: "Avatar URL must be 500 characters or fewer." });
    }
    const normalizedAvatarUrl = avatarUrl.trim();
    if (normalizedAvatarUrl) {
      let parsedUrl;
      try {
        parsedUrl = new URL(normalizedAvatarUrl);
      } catch {
        return res.status(400).json({ message: "Enter a valid avatar URL." });
      }
      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        return res.status(400).json({ message: "Avatar URL must use HTTP or HTTPS." });
      }
    }
    updates.avatarUrl = normalizedAvatarUrl;
  }
  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ message: "Provide at least one profile field to update." });
  }

  Object.assign(req.user, updates);
  await req.user.save();
  res.json({ user: publicUser(req.user) });
});

router.get("/:id/projects", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid user ID." });
  }
  const projects = await Project.find({
    owner: req.params.id,
    isPublic: { $ne: false },
  })
    .populate("owner", "name avatarUrl")
    .sort({ createdAt: -1 });
  res.json(
    projects.map((project) => {
      const data = project.toObject();
      data.memberCount = project.members.filter((member) => member.status === "approved").length;
      delete data.members;
      return data;
    })
  );
});

router.get("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid user ID." });
  }
  const user = await User.findOne({
    _id: req.params.id,
    status: { $ne: "suspended" },
  }).select("name bio skills avatarUrl");
  if (!user) return res.status(404).json({ message: "Profile not found." });
  res.json({ user: publicProfile(user) });
});

module.exports = router;
