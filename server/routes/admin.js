const express = require("express");
const mongoose = require("mongoose");
const Project = require("../models/Project");
const User = require("../models/user");
const { publicUser, requireAdmin, requireAuth } = require("../middleware/auth");

const router = express.Router();
router.use(requireAuth, requireAdmin);

router.get("/users", async (_req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.json(users.map((user) => ({ ...publicUser(user), createdAt: user.createdAt })));
});

router.patch("/users/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid user ID." });
  }
  const updates = {};
  if (req.body.role !== undefined) {
    if (!["user", "admin"].includes(req.body.role)) {
      return res.status(400).json({ message: "Choose a valid user role." });
    }
    updates.role = req.body.role;
  }
  if (req.body.status !== undefined) {
    if (!["active", "suspended"].includes(req.body.status)) {
      return res.status(400).json({ message: "Choose active or suspended." });
    }
    updates.status = req.body.status;
  }
  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ message: "Provide a role or status to update." });
  }

  const target = await User.findById(req.params.id);
  if (!target) return res.status(404).json({ message: "User not found." });

  const removesAdminAccess =
    target.role === "admin" && (updates.role === "user" || updates.status === "suspended");
  if (removesAdminAccess) {
    const activeAdminCount = await User.countDocuments({
      role: "admin",
      status: { $ne: "suspended" },
    });
    if (activeAdminCount <= 1) {
      return res
        .status(409)
        .json({ message: "The last active admin cannot be demoted or suspended." });
    }
  }

  Object.assign(target, updates);
  await target.save();
  res.json({ user: { ...publicUser(target), createdAt: target.createdAt } });
});

router.get("/projects", async (_req, res) => {
  const projects = await Project.find().populate("owner", "name avatarUrl").sort({ createdAt: -1 });
  res.json(projects);
});

module.exports = router;
