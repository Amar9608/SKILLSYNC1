const mongoose = require("mongoose");

const ProjectContributionSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: ["code", "file"],
      required: true,
    },
    title: { type: String, trim: true, required: true, maxlength: 100 },
    language: { type: String, trim: true, maxlength: 40, default: "" },
    code: { type: String, maxlength: 20000, default: "" },
    fileName: { type: String, maxlength: 255, default: "" },
    storedFileName: { type: String, maxlength: 100, default: "" },
    mimeType: { type: String, maxlength: 100, default: "" },
    fileSize: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ProjectContribution", ProjectContributionSchema);
