import { Router } from "express";
import mongoose from "mongoose";
import Lead from "../models/Lead.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { validate } from "../middleware/validate.js";
import { updateLeadSchema } from "../schemas/lead.schema.js";

const router = Router();
router.use(requireAuth);

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const notFound = (res) =>
  res.status(404).json({ error: { code: "NOT_FOUND", message: "Lead not found" } });

router.get("/leads", async (req, res, next) => {
  try {
    const { search, status, projectType, page = 1, limit = 10 } = req.query;
    const filter = {};

    if (search) {
      const rx = new RegExp(escapeRegex(String(search)), "i");
      filter.$or = [{ fullName: rx }, { email: rx }];
    }
    if (status) filter.status = String(status);
    if (projectType) filter.projectType = String(projectType);

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(50, Math.max(1, Number(limit) || 10));

    const [items, total] = await Promise.all([
      Lead.find(filter).sort({ createdAt: -1 }).skip((pageNum - 1) * limitNum).limit(limitNum),
      Lead.countDocuments(filter),
    ]);

    res.json({ data: items, meta: { total, page: pageNum, pages: Math.ceil(total / limitNum) } });
  } catch (err) {
    next(err);
  }
});

router.get("/leads/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    const lead = await Lead.findById(req.params.id);
    if (!lead) return notFound(res);
    res.json({ data: lead });
  } catch (err) {
    next(err);
  }
});

router.patch("/leads/:id", validate(updateLeadSchema), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    const lead = await Lead.findByIdAndUpdate(req.params.id, req.body, { returnDocument: "after", runValidators: true });
    if (!lead) return notFound(res);
    res.json({ data: lead });
  } catch (err) {
    next(err);
  }
});

export default router;