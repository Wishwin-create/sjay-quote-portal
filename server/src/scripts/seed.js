import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/User.js";
import { connectDB } from "../config/db.js";

const email = process.env.SEED_ADMIN_EMAIL || "admin@sjay.test";
const password = process.env.SEED_ADMIN_PASSWORD || "Admin@12345";

await connectDB();
// Running the seed twice never creates a duplicate admin.
if (await User.findOne({ email })) {
  console.log("Admin already exists, skipping");
} else {
  // Only the bcrypt hash is stored, never the plain password.
  const passwordHash = await bcrypt.hash(password, 12);
  await User.create({ email, passwordHash, role: "admin" });
  console.log(`Seeded admin: ${email}`);
}

// Close the connection so the script can exit.
await mongoose.disconnect();