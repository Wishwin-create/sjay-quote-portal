import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/User.js";
import { connectDB } from "../config/db.js";

const email = process.env.SEED_ADMIN_EMAIL || "admin@sjay.test";
const password = process.env.SEED_ADMIN_PASSWORD || "Admin@12345";

await connectDB();

if (await User.findOne({ email })) {
  console.log("Admin already exists, skipping");
} else {
  const passwordHash = await bcrypt.hash(password, 12);
  await User.create({ email, passwordHash, role: "admin" });
  console.log(`Seeded admin: ${email}`);
}

await mongoose.disconnect();