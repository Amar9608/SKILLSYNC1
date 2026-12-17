const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const { pipeline } = require("stream");
const {
  assertR2ConfiguredForProduction,
  getFileFromR2,
  isMissingR2Object,
  isR2Enabled,
  publicAvatarObjectKey,
} = require("./services/fileStorage");

const authRoutes = require("./routes/auth");
const projectRoutes = require("./routes/projects");
const contributionRoutes = require("./routes/contributions");
const userRoutes = require("./routes/userRoutes");
const collaboratorRoutes = require("./routes/collaborators");
const adminRoutes = require("./routes/admin");

const app = express();
const allowedOrigins = (
  process.env.CLIENT_ORIGINS ||
  process.env.CLIENT_ORIGIN ||
  "http://localhost:3000"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    allowedHeaders: ["Content-Type", "X-SkillSync-Request"],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  })
);
app.use((req, res, next) => {
  const origin = req.get("origin");
  if (origin && !allowedOrigins.includes(origin)) {
    return res.status(403).json({ message: "Requests from this origin are not allowed." });
  }
  if (!["GET", "HEAD", "OPTIONS"].includes(req.method) && req.get("X-SkillSync-Request") !== "1") {
    return res.status(403).json({ message: "Request verification failed." });
  }
  return next();
});
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.get("/", (_req, res) => res.json({ message: "SkillSync API is running." }));
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/projects", contributionRoutes);
app.use("/api/users", userRoutes);
app.use("/api/collaborators", collaboratorRoutes);
app.use("/api/admin", adminRoutes);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
if (isR2Enabled) {
  app.get("/uploads/:fileName", async (req, res, next) => {
    let avatarKey;
    try {
      avatarKey = publicAvatarObjectKey(req.params.fileName);
    } catch {
      return res.status(404).json({ message: "Image not found." });
    }

    let avatar;
    try {
      avatar = await getFileFromR2(avatarKey);
    } catch (error) {
      if (isMissingR2Object(error)) {
        return res.status(404).json({ message: "Image not found." });
      }
      return next(error);
    }
    if (!avatar.Body) return res.status(404).json({ message: "Image not found." });

    res.setHeader("Content-Type", avatar.ContentType || "application/octet-stream");
    res.setHeader("Cache-Control", "public, max-age=86400");
    res.setHeader("X-Content-Type-Options", "nosniff");
    pipeline(avatar.Body, res, (error) => {
      if (error) next(error);
    });
  });
}

app.use((_req, res) => {
  res.status(404).json({ message: "Route not found." });
});

app.use((error, _req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ message: "The submitted data is invalid." });
  }
  if (error.code === "LIMIT_FILE_SIZE") {
    const limit = error.field === "image" ? "3 MB" : "2 MB";
    return res.status(413).json({ message: `The uploaded file must be ${limit} or smaller.` });
  }
  if (error.name === "MulterError") {
    return res.status(400).json({ message: "The uploaded file could not be accepted." });
  }
  if (error.status === 400 || error.status === 413) {
    return res.status(error.status).json({ message: error.message });
  }
  console.error("API request failed:", error.message);
  return res.status(500).json({ message: "An unexpected server error occurred." });
});

const startServer = async () => {
  if (process.env.NODE_ENV === "production") assertR2ConfiguredForProduction();
  const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/skillsync";
  await mongoose.connect(mongoUri);
  console.log("MongoDB connected successfully.");

  const port = process.env.PORT || 5000;
  return app.listen(port, () => {
    console.log(`SkillSync API listening on port ${port}.`);
  });
};

if (require.main === module) {
  startServer().catch((error) => {
    console.error("Could not start SkillSync API:", error.message);
    process.exitCode = 1;
  });
}

module.exports = { app, startServer };
