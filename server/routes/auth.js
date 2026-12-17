const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/user");
const {
  clearSessionCookie,
  publicUser,
  requireAuth,
  setSessionCookie,
} = require("../middleware/auth");

const router = express.Router();

router.post("/register", async (req, res) => {
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
  const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body.password === "string" ? req.body.password : "";

  if (!name || name.length > 80) {
    return res.status(400).json({ message: "Enter a name between 1 and 80 characters." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return res.status(400).json({ message: "Enter a valid email address." });
  }
  if (password.length < 8 || password.length > 128) {
    return res.status(400).json({ message: "Password must be 8 to 128 characters long." });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  try {
    const user = await User.create({
      name,
      email,
      password: passwordHash,
      role: "user",
    });
    setSessionCookie(res, user);
    return res.status(201).json({ user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "An account with that email already exists." });
    }
    throw error;
  }
});

router.post("/login", async (req, res) => {
  const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body.password === "string" ? req.body.password : "";

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: "Email or password is incorrect." });
  }
  if ((user.status || "active") !== "active") {
    return res.status(403).json({ message: "This account is suspended." });
  }

  setSessionCookie(res, user);
  return res.json({ user: publicUser(user) });
});

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

router.post("/logout", (req, res) => {
  clearSessionCookie(res);
  res.json({ message: "Signed out." });
});

module.exports = router;
