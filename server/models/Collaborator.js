const mongoose = require("mongoose");

const CollaboratorSchema = new mongoose.Schema({
  name: String,
  email: String,
  skills: [String],
  imageUrl: String,
  linkedin: String,
  github: String,
});

module.exports = mongoose.model("Collaborator", CollaboratorSchema);
