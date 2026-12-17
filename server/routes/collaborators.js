const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const Collaborator = require("../models/Collaborator");
const { requireAuth } = require("../middleware/auth");
const {
  deleteFileFromR2,
  isR2Enabled,
  publicAvatarObjectKey,
  removeLocalFile,
  uploadFileToR2,
} = require("../services/fileStorage");

const router = express.Router();
const uploadsDir = path.join(__dirname, "..", "uploads");
fs.mkdirSync(uploadsDir, { recursive: true });

const allowedImageTypes = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"]);
const storage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, uploadsDir),
  filename: (_req, file, callback) => {
    callback(null, `${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    if (!allowedImageTypes.has(extension) || !file.mimetype.startsWith("image/")) {
      const error = new Error("Upload a JPG, PNG, WEBP, or GIF image.");
      error.status = 400;
      return callback(error);
    }
    return callback(null, true);
  },
});

router.use(requireAuth);

router.get("/", async (req, res) => {
  const filter = req.user.role === "admin" ? {} : { owner: req.user._id };
  const collaborators = await Collaborator.find(filter).sort({ createdAt: -1 });
  res.json(collaborators);
});

router.post("/", upload.single("image"), async (req, res) => {
  const { name, email, skills, linkedin, github } = req.body;
  if (typeof name !== "string" || !name.trim()) {
    if (req.file) await removeLocalFile(req.file.path);
    return res.status(400).json({ message: "Collaborator name is required." });
  }
  const skillsArray = Array.isArray(skills)
    ? skills
    : typeof skills === "string"
      ? skills.split(",")
      : [];
  const imageObjectKey = req.file ? publicAvatarObjectKey(req.file.filename) : "";
  let saved;

  try {
    if (req.file && isR2Enabled) {
      await uploadFileToR2(req.file.path, imageObjectKey, req.file.mimetype);
      await removeLocalFile(req.file.path);
    }

    saved = await Collaborator.create({
      owner: req.user._id,
      name: name.trim(),
      email: typeof email === "string" ? email.trim().toLowerCase() : "",
      skills: skillsArray.map((skill) => String(skill).trim()).filter(Boolean),
      imageUrl: req.file ? `/uploads/${req.file.filename}` : "",
      linkedin: typeof linkedin === "string" ? linkedin.trim() : "",
      github: typeof github === "string" ? github.trim() : "",
    });
  } catch (error) {
    if (req.file && isR2Enabled) await deleteFileFromR2(imageObjectKey);
    if (req.file) await removeLocalFile(req.file.path);
    throw error;
  }
  res.status(201).json(saved);
});

router.patch("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid collaborator ID." });
  }
  const collaborator = await Collaborator.findById(req.params.id);
  if (!collaborator) return res.status(404).json({ message: "Collaborator not found." });
  if (req.user.role !== "admin" && !collaborator.owner.equals(req.user._id)) {
    return res.status(403).json({ message: "You cannot edit this collaborator." });
  }
  if (!Array.isArray(req.body.skills)) {
    return res.status(400).json({ message: "Skills must be a list." });
  }
  collaborator.skills = req.body.skills.map((skill) => String(skill).trim()).filter(Boolean);
  await collaborator.save();
  res.json(collaborator);
});

router.delete("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid collaborator ID." });
  }
  const collaborator = await Collaborator.findById(req.params.id);
  if (!collaborator) return res.status(404).json({ message: "Collaborator not found." });
  if (req.user.role !== "admin" && !collaborator.owner.equals(req.user._id)) {
    return res.status(403).json({ message: "You cannot delete this collaborator." });
  }
  const imagePrefix = "/uploads/";
  const imageUrl = typeof collaborator.imageUrl === "string" ? collaborator.imageUrl : "";
  if (imageUrl.startsWith(imagePrefix)) {
    const fileName = imageUrl.slice(imagePrefix.length);
    const objectKey = publicAvatarObjectKey(fileName);
    if (isR2Enabled) {
      await deleteFileFromR2(objectKey);
    } else {
      await removeLocalFile(path.join(uploadsDir, fileName));
    }
  }
  await collaborator.deleteOne();
  res.json({ message: "Collaborator deleted." });
});

module.exports = router;
