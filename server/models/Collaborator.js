const mongoose = require("mongoose");

const CollaboratorSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, trim: true, required: true, maxlength: 80 },
    email: { type: String, trim: true, lowercase: true, maxlength: 254 },
    skills: { type: [String], default: [] },
    imageUrl: { type: String, default: "" },
    linkedin: { type: String, trim: true, maxlength: 500 },
    github: { type: String, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Collaborator", CollaboratorSchema);
