const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const User = require("../models/user");

const SESSION_COOKIE = "skillsync_session";
const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000;
const isProduction = process.env.NODE_ENV === "production";
const jwtSecret =
  process.env.JWT_SECRET || (isProduction ? null : crypto.randomBytes(32).toString("hex"));

if (!jwtSecret) {
  throw new Error("JWT_SECRET must be configured in production.");
}

const cookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  path: "/",
  maxAge: SESSION_DURATION,
};

const publicUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  role: user.role || "user",
  status: user.status || "active",
  bio: user.bio || "",
  skills: user.skills || [],
  avatarUrl: user.avatarUrl || "",
});

const setSessionCookie = (res, user) => {
  const token = jwt.sign({ sub: user._id.toString() }, jwtSecret, {
    expiresIn: "7d",
  });
  res.cookie(SESSION_COOKIE, token, cookieOptions);
};

const clearSessionCookie = (res) => {
  res.clearCookie(SESSION_COOKIE, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/",
  });
};

const requireAuth = async (req, res, next) => {
  const token = req.cookies?.[SESSION_COOKIE];
  if (!token) {
    return res.status(401).json({ message: "Sign in to continue." });
  }

  let payload;
  try {
    payload = jwt.verify(token, jwtSecret);
  } catch {
    return res.status(401).json({ message: "Your session has expired. Sign in again." });
  }
  if (!payload || typeof payload !== "object" || typeof payload.sub !== "string") {
    return res.status(401).json({ message: "Your session is invalid. Sign in again." });
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    return res.status(401).json({ message: "This account is no longer available." });
  }
  if ((user.status || "active") !== "active") {
    return res.status(403).json({ message: "This account is suspended." });
  }

  req.user = user;
  return next();
};

const requireAdmin = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "Administrator access is required." });
  }
  return next();
};

module.exports = {
  clearSessionCookie,
  publicUser,
  requireAdmin,
  requireAuth,
  setSessionCookie,
};
