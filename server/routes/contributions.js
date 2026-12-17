const express = require("express");
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { pipeline } = require("stream");
const multer = require("multer");
const Project = require("../models/Project");
const ProjectContribution = require("../models/ProjectContribution");
const { requireAuth } = require("../middleware/auth");
const {
  deleteFileFromR2,
  getFileFromR2,
  isMissingR2Object,
  isR2Enabled,
  localStoredFileName,
  privateContributionObjectKey,
  removeLocalFile,
  uploadFileToR2,
} = require("../services/fileStorage");

const router = express.Router();
const privateFilesDir = path.join(__dirname, "..", "private-files");
const allowedExtensions = new Set([
  ".c",
  ".cpp",
  ".cs",
  ".css",
  ".go",
  ".html",
  ".java",
  ".js",
  ".jsx",
  ".json",
  ".md",
  ".php",
  ".py",
  ".rs",
  ".sh",
  ".sql",
  ".ts",
  ".tsx",
  ".txt",
  ".xml",
  ".yaml",
  ".yml",
]);
fs.mkdirSync(privateFilesDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, privateFilesDir),
  filename: (_req, file, callback) => {
    callback(null, `${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    if (!allowedExtensions.has(extension)) {
      const error = new Error("Upload a supported source-code or text file.");
      error.status = 400;
      return callback(error);
    }
    return callback(null, true);
  },
});

router.use(requireAuth);

const findAccessibleProject = async (projectId, user) => {
  if (!mongoose.isValidObjectId(projectId)) return { error: "Invalid project ID.", status: 400 };
  const project = await Project.findById(projectId);
  if (!project) return { error: "Project not found.", status: 404 };
  const isOwner = project.owner.equals(user._id);
  const isMember = project.members.some(
    (member) => member.user.equals(user._id) && member.status === "approved"
  );
  if (user.role !== "admin" && !isOwner && !isMember) {
    return { error: "Only approved project members can access shared code.", status: 403 };
  }
  return { project };
};

const requireProjectContributionAccess = async (req, res, next) => {
  const access = await findAccessibleProject(req.params.projectId, req.user);
  if (access.error) return res.status(access.status).json({ message: access.error });
  req.project = access.project;
  return next();
};

const contributionResponse = (contribution) => ({
  id: contribution._id.toString(),
  type: contribution.type,
  title: contribution.title,
  language: contribution.language,
  code: contribution.code,
  fileName: contribution.fileName,
  fileSize: contribution.fileSize,
  author: contribution.author,
  createdAt: contribution.createdAt,
});

const safeOriginalName = (name) => path.basename(name.replace(/[\\/]/g, "/")).slice(0, 255);

router.get("/:projectId/contributions", async (req, res) => {
  const access = await findAccessibleProject(req.params.projectId, req.user);
  if (access.error) return res.status(access.status).json({ message: access.error });

  const contributions = await ProjectContribution.find({ project: access.project._id })
    .populate("author", "name avatarUrl")
    .sort({ createdAt: -1 });
  res.json(contributions.map(contributionResponse));
});

router.post(
  "/:projectId/contributions",
  requireProjectContributionAccess,
  upload.single("file"),
  async (req, res) => {
    const type = req.body.type || (req.file ? "file" : "code");
    const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
    if (!title || title.length > 100) {
      if (req.file) await removeLocalFile(req.file.path);
      return res.status(400).json({ message: "Title must be between 1 and 100 characters." });
    }
    if (!["code", "file"].includes(type)) {
      if (req.file) await removeLocalFile(req.file.path);
      return res.status(400).json({ message: "Choose code or file sharing." });
    }
    if (
      type === "code" &&
      (typeof req.body.code !== "string" ||
        !req.body.code.trim() ||
        req.body.code.length > 20000 ||
        req.file)
    ) {
      if (req.file) await removeLocalFile(req.file.path);
      return res.status(400).json({ message: "Add a code snippet up to 20,000 characters." });
    }
    if (type === "file" && (!req.file || req.body.code)) {
      if (req.file) await removeLocalFile(req.file.path);
      return res.status(400).json({ message: "Choose one supported file to share." });
    }

    let contribution;
    const storedFileName = req.file
      ? isR2Enabled
        ? privateContributionObjectKey(req.file.filename)
        : path.basename(req.file.filename)
      : "";
    try {
      if (req.file && isR2Enabled) {
        await uploadFileToR2(req.file.path, storedFileName, req.file.mimetype);
        await removeLocalFile(req.file.path);
      }

      contribution = await ProjectContribution.create({
        project: req.project._id,
        author: req.user._id,
        type,
        title,
        language:
          type === "code" && typeof req.body.language === "string"
            ? req.body.language.trim().slice(0, 40)
            : "",
        code: type === "code" ? req.body.code : "",
        fileName: req.file ? safeOriginalName(req.file.originalname) : "",
        storedFileName,
        mimeType: req.file ? req.file.mimetype.slice(0, 100) : "",
        fileSize: req.file ? req.file.size : 0,
      });
    } catch (error) {
      if (req.file && isR2Enabled) await deleteFileFromR2(storedFileName);
      if (req.file) await removeLocalFile(req.file.path);
      throw error;
    }
    await contribution.populate("author", "name avatarUrl");
    res.status(201).json({ contribution: contributionResponse(contribution) });
  }
);

router.get("/contributions/:id/file", async (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid contribution ID." });
  }
  const contribution = await ProjectContribution.findById(req.params.id);
  if (!contribution || contribution.type !== "file") {
    return res.status(404).json({ message: "Shared file not found." });
  }
  const access = await findAccessibleProject(contribution.project, req.user);
  if (access.error) return res.status(access.status).json({ message: access.error });

  if (isR2Enabled) {
    let remoteFile;
    try {
      remoteFile = await getFileFromR2(privateContributionObjectKey(contribution.storedFileName));
    } catch (error) {
      if (isMissingR2Object(error)) {
        return res.status(404).json({ message: "The shared file is no longer available." });
      }
      throw error;
    }
    if (!remoteFile.Body) {
      return res.status(404).json({ message: "The shared file is no longer available." });
    }
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.attachment(safeOriginalName(contribution.fileName));
    res.setHeader("Content-Type", "application/octet-stream");
    pipeline(remoteFile.Body, res, (error) => {
      if (error) next(error);
    });
    return;
  }

  const filePath = path.join(privateFilesDir, localStoredFileName(contribution.storedFileName));
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ message: "The shared file is no longer available." });
  }
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.download(filePath, contribution.fileName, {
    headers: { "Content-Type": "application/octet-stream" },
  });
});

router.delete("/contributions/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid contribution ID." });
  }
  const contribution = await ProjectContribution.findById(req.params.id);
  if (!contribution) return res.status(404).json({ message: "Shared contribution not found." });
  const access = await findAccessibleProject(contribution.project, req.user);
  if (access.error) return res.status(access.status).json({ message: access.error });

  const isAuthor = contribution.author.equals(req.user._id);
  const isOwner = access.project.owner.equals(req.user._id);
  if (req.user.role !== "admin" && !isAuthor && !isOwner) {
    return res
      .status(403)
      .json({ message: "Only the author or project owner can remove this contribution." });
  }

  if (contribution.storedFileName) {
    if (isR2Enabled) {
      await deleteFileFromR2(privateContributionObjectKey(contribution.storedFileName));
    } else {
      const filePath = path.join(privateFilesDir, localStoredFileName(contribution.storedFileName));
      if (fs.existsSync(filePath)) await removeLocalFile(filePath);
    }
  }
  await contribution.deleteOne();
  res.json({ message: "Shared contribution removed." });
});

module.exports = router;
