const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const mongoose = require("mongoose");
const User = require("../models/user");

const promoteAdmin = async () => {
  const email = process.env.SKILLSYNC_ADMIN_EMAIL?.trim().toLowerCase();
  if (!email) {
    throw new Error("Set SKILLSYNC_ADMIN_EMAIL to the registered account's email.");
  }

  const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/skillsync";
  await mongoose.connect(mongoUri);
  const user = await User.findOneAndUpdate(
    { email, status: { $ne: "suspended" } },
    { $set: { role: "admin" } },
    { returnDocument: "after", runValidators: true }
  ).select("_id");

  if (!user) {
    throw new Error("No active account found. Register the account before promoting it.");
  }
  console.log("Admin role granted to the registered account.");
};

promoteAdmin()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });
