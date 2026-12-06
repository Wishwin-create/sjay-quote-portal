import mongoose from "mongoose";

export const PROJECT_TYPES = ["Business Website", "E-Commerce", "Portfolio", "Custom Web App"];
export const STATUSES = ["New", "In Review", "Quoted", "Closed"];

const leadSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    projectType: { type: String, enum: PROJECT_TYPES, required: true },
    budget: {
      amount: { type: Number, required: true, min: 0 },
      currency: { type: String, enum: ["LKR", "USD"], required: true },
    },
    description: { type: String, required: true },
    status: { type: String, enum: STATUSES, default: "New" },
    internalNotes: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("Lead", leadSchema);