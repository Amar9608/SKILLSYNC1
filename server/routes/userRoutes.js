const express = require("express");
const router = express.Router();
const User = require("../models/User"); // Your Mongoose model

// GET all users
router.get("/", async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: "Server Error" });
  }
});

router.get("/", async (req, res) => {
  try {
    const collaborators = await collaborators.find({}, "name email skills"); // only send selected fields
    res.json(collaborators);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});
module.exports = router;
