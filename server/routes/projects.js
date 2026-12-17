const express = require("express");
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");
const Project = require("../models/Project");
const ProjectContribution = require("../models/ProjectContribution");
const { requireAuth } = require("../middleware/auth");
const {
  deleteFileFromR2,
  isR2Enabled,
  localStoredFileName,
  privateContributionObjectKey,
  removeLocalFile,
} = require("../services/fileStorage");

const router = express.Router();
const statuses = new Set(["Planned", "In progress", "Completed"]);
const priorities = new Set(["Low", "Medium", "High"]);
const editableFields = ["title", "description", "skills", "status", "priority", "dueDate"];

const createProjectPayload = (body, isUpdate = false) => {
  const payload = {};

  for (const field of editableFields) {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      payload[field] = body[field];
    }
  }

  if (!Object.prototype.hasOwnProperty.call(payload, "skills") && body.skill !== undefined) {
    payload.skills = body.skill;
  }

  for (const field of ["title", "description", "skills"]) {
    if (payload[field] !== undefined && typeof payload[field] !== "string") {
      return { error: `${field} must be a string.` };
    }
    if (typeof payload[field] === "string") {
      payload[field] = payload[field].trim();
    }
  }

  if (!isUpdate && !payload.title) {
    return { error: "Project title is required." };
  }
  if (payload.title !== undefined && !payload.title) {
    return { error: "Project title cannot be empty." };
  }
  if (payload.status !== undefined && !statuses.has(payload.status)) {
    return { error: "Choose a valid project status." };
  }
  if (payload.priority !== undefined && !priorities.has(payload.priority)) {
    return { error: "Choose a valid project priority." };
  }
  if (payload.dueDate !== undefined && payload.dueDate !== null && payload.dueDate !== "") {
    const dueDate = new Date(payload.dueDate);
    if (Number.isNaN(dueDate.getTime())) {
      return { error: "Enter a valid target date." };
    }
    payload.dueDate = dueDate;
  } else if (payload.dueDate === "") {
    payload.dueDate = null;
  }

  return { payload };
};

const canManageProject = (project, user) => user.role === "admin" || project.owner.equals(user._id);

const publicProject = (project) => {
  const data = project.toObject();
  data.memberCount = project.members.filter((member) => member.status === "approved").length;
  delete data.members;
  return data;
};

router.get("/mine", requireAuth, async (req, res) => {
  const projects = await Project.find({ owner: req.user._id }).sort({ createdAt: -1 });
  res.json(projects);
});

router.get("/", async (_req, res) => {
  const projects = await Project.find({ isPublic: { $ne: false } })
    .populate("owner", "name avatarUrl")
    .sort({ createdAt: -1 });
  res.json(projects.map(publicProject));
});

router.post("/", requireAuth, async (req, res) => {
  const { payload, error } = createProjectPayload(req.body);
  if (error) return res.status(400).json({ message: error });

  const project = await Project.create({ ...payload, owner: req.user._id, isPublic: true });
  res.status(201).json({ message: "Project created", project });
});

router.post("/:id/join", requireAuth, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid project ID." });
  }

  const project = await Project.findById(req.params.id);
  if (!project || !project.isPublic) {
    return res.status(404).json({ message: "Project not found." });
  }
  if (project.owner.equals(req.user._id)) {
    return res.status(400).json({ message: "You already own this project." });
  }

  const membership = project.members.find((member) => member.user.equals(req.user._id));
  if (membership?.status === "pending") {
    return res.status(409).json({ message: "Your request is already awaiting review." });
  }
  if (membership?.status === "approved") {
    return res.status(409).json({ message: "You are already a project member." });
  }
  if (membership) {
    membership.status = "pending";
    membership.requestedAt = new Date();
    membership.reviewedAt = null;
  } else {
    project.members.push({ user: req.user._id, status: "pending" });
  }

  await project.save();
  res.status(201).json({ message: "Your request was sent to the project owner." });
});

router.get("/:id/membership", requireAuth, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid project ID." });
  }
  const project = await Project.findById(req.params.id);
  if (!project) return res.status(404).json({ message: "Project not found." });

  const membership = project.members.find((member) => member.user.equals(req.user._id));
  res.json({
    isOwner: project.owner.equals(req.user._id),
    status: membership?.status || null,
  });
});

router.get("/:id/members", requireAuth, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid project ID." });
  }

  const project = await Project.findById(req.params.id).populate("members.user", "name avatarUrl");
  if (!project) return res.status(404).json({ message: "Project not found." });
  if (!canManageProject(project, req.user)) {
    return res.status(403).json({ message: "Only the project owner can review requests." });
  }

  res.json(
    project.members.map((member) => ({
      user: member.user,
      status: member.status,
      requestedAt: member.requestedAt,
      reviewedAt: member.reviewedAt,
    }))
  );
});

router.patch("/:id/members/:userId", requireAuth, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id) || !mongoose.isValidObjectId(req.params.userId)) {
    return res.status(400).json({ message: "Invalid project or user ID." });
  }
  if (!["approved", "rejected"].includes(req.body.status)) {
    return res.status(400).json({ message: "Choose approved or rejected." });
  }

  const project = await Project.findById(req.params.id);
  if (!project) return res.status(404).json({ message: "Project not found." });
  if (!canManageProject(project, req.user)) {
    return res.status(403).json({ message: "Only the project owner can review requests." });
  }

  const membership = project.members.find((member) => member.user.equals(req.params.userId));
  if (!membership) return res.status(404).json({ message: "Join request not found." });
  membership.status = req.body.status;
  membership.reviewedAt = new Date();
  await project.save();

  res.json({ message: `Membership request ${req.body.status}.` });
});

router.get("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid project ID." });
  }

  const project = await Project.findById(req.params.id)
    .populate("owner", "name avatarUrl")
    .populate("members.user", "name avatarUrl");
  if (!project || project.isPublic === false) {
    return res.status(404).json({ message: "Project not found." });
  }

  res.json(publicProject(project));
});

router.put("/:id", requireAuth, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid project ID." });
  }

  const { payload, error } = createProjectPayload(req.body, true);
  if (error) return res.status(400).json({ message: error });
  if (Object.keys(payload).length === 0) {
    return res.status(400).json({ message: "Provide at least one project field to update." });
  }

  const project = await Project.findById(req.params.id);
  if (!project) return res.status(404).json({ message: "Project not found." });
  if (!canManageProject(project, req.user)) {
    return res.status(403).json({ message: "Only the project owner can edit this project." });
  }
  Object.assign(project, payload);
  await project.save();
  res.json({ message: "Project updated", project });
});

router.delete("/:id", requireAuth, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid project ID." });
  }

  const project = await Project.findById(req.params.id);
  if (!project) return res.status(404).json({ message: "Project not found." });
  if (!canManageProject(project, req.user)) {
    return res.status(403).json({ message: "Only the project owner can delete this project." });
  }

  const contributions = await ProjectContribution.find({ project: project._id }).select(
    "storedFileName"
  );
  const privateFilesDir = path.join(__dirname, "..", "private-files");
  for (const contribution of contributions) {
    if (contribution.storedFileName) {
      if (isR2Enabled) {
        await deleteFileFromR2(privateContributionObjectKey(contribution.storedFileName));
      } else {
        const filePath = path.join(
          privateFilesDir,
          localStoredFileName(contribution.storedFileName)
        );
        if (fs.existsSync(filePath)) await removeLocalFile(filePath);
      }
    }
  }
  await ProjectContribution.deleteMany({ project: project._id });
  await project.deleteOne();
  res.json({ message: "Project deleted" });
});

module.exports = router;
