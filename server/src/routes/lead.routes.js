import { Router } from "express";
import rateLimit from "express-rate-limit";
import Lead from "../models/Lead.js";
import { validate } from "../middleware/validate.js";
import { createLeadSchema } from "../schemas/lead.schema.js";

const router = Router();

const submissionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { code: "RATE_LIMITED", message: "Too many submissions. Please try again later." } },
});
// Chain runs left to right: rate limit (cheapest check), then validate the body, then save.
router.post("/", submissionLimiter, validate(createLeadSchema), async (req, res, next) => {
  try {
    const lead = await Lead.create(req.body);
    res.status(201).json({ data: { id: lead._id } });
  } catch (err) {
    next(err);
  }
});

export default router;