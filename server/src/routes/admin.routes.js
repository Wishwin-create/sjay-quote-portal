import { Router } from "express";
import mongoose from "mongoose";
import Lead from "../models/Lead.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { validate } from "../middleware/validate.js";
import { updateLeadSchema } from "../schemas/lead.schema.js";

const router = Router();
// Guards every route declared below, so a new admin route is protected by default.
router.use(requireAuth);

// Escape regex characters so search text is matched literally 
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const notFound = (res) =>
  res.status(404).json({ error: { code: "NOT_FOUND", message: "Lead not found" } });

// Filtering, sorting and paging all happen in MongoDB, not in the browser,
// so it stays fast even with thousands of leads.
router.get("/leads", async (req, res, next) => {
  try {
    const { search, status, projectType, page = 1, limit = 10 } = req.query;
    const filter = {};

    if (search) {
      const rx = new RegExp(escapeRegex(String(search)), "i");
      filter.$or = [{ fullName: rx }, { email: rx }];
    }
    // Makes sure a value like ?status[$ne]=x can't become a MongoDB operator object (NoSQL injection). Only allow string values.
    if (status) filter.status = String(status);
    if (projectType) filter.projectType = String(projectType);
    
    // Clean up the paging numbers. A missing or invalid page becomes 1, and
    // limit is clamped to 1-50 so a client can't ask for thousands of rows.
    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 10));

    const [items, total] = await Promise.all([
      Lead.find(filter).sort({ createdAt: -1 })// newest first
      .skip((pageNum - 1) * limitNum)  // skip the earlier pages
      .limit(limitNum),
      Lead.countDocuments(filter),
    ]);
   //Lets the dashboard show "Page X of Y" and the total count.
    res.json({ data: items, meta: { total, page: pageNum, pages: Math.ceil(total / limitNum) } });
  } catch (err) {
    //Unexpected errors (for example the database going down) go to the central errorHandler, which answers with a 500.
    next(err);
  }
});

// GET /api/admin/leads/:id : one lead by its id.
router.get("/leads/:id", async (req, res, next) => {
  try {
    // Bad id format (like "abc") would crash with a 500, so return 404 instead.
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    const lead = await Lead.findById(req.params.id);
    if (!lead) return notFound(res);
    res.json({ data: lead });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/admin/leads/:id : update status and/or internal notes.
// validate(updateLeadSchema) runs first and keeps only the allowed fields, so an admin request can't change other fields
router.patch("/leads/:id", validate(updateLeadSchema), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    // returnDocument "after": send back the updated lead, not the old one.
    // runValidators: apply schema rules (e.g. status enum) to updates too.
    const lead = await Lead.findByIdAndUpdate(req.params.id, req.body, { returnDocument: "after", runValidators: true });
    if (!lead) return notFound(res);
    res.json({ data: lead });
  } catch (err) {
    next(err);
  }
});

export default router;