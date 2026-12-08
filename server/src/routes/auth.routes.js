import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import User from "../models/User.js";
import { validate } from "../middleware/validate.js";
import { requireAuth } from "../middleware/requireAuth.js";

// A mini app for the auth endpoints. app.js mounts it at /api/auth.
const router = Router();

// Login input rules. Reuses the same validate() middleware as the lead routes.
const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

// Settings for the session cookie.
const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  maxAge: 24 * 60 * 60 * 1000,
};

router.post("/login", validate(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.body;
    // Emails are stored lowercase (see the User model), so search lowercase
    const user = await User.findOne({ email: email.toLowerCase() });

    const ok = user && (await bcrypt.compare(password, user.passwordHash));
    if (!ok) {
      return res.status(401).json({ error: { code: "INVALID_CREDENTIALS", message: "Invalid email or password" } });
    }
    // The token's payload holds the user's id and role. It is signed with the server's secret and expires in 1 day. The client stores it in a cookie.
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "1d" });
    
    res.cookie("token", token, cookieOptions);
    res.json({ data: { email: user.email, role: user.role } });
  } catch (err) {
    // Unexpected errors (for example the database going down) go to the central errorHandler, which answers with a 500.
    next(err);
  }
});

router.post("/logout", (req, res) => {
  // Clear the cookie by setting it to an empty value and maxAge to undefined. 
  res.clearCookie("token", { ...cookieOptions, maxAge: undefined });
  res.json({ data: { message: "Logged out" } });
});

//Lets the frontend check the session: the cookie is httpOnly, so React can't
//read it and asks the server instead. requireAuth returns 401 if invalid.
router.get("/me", requireAuth, (req, res) => {
  res.json({ data: { id: req.user.id, role: req.user.role } });
});

export default router;