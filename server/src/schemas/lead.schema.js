import {z} from "zod";

export const createLeadSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required"),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s-]{7,15}$/, "Enter a valid phone number")
    .optional()
    .or(z.literal("")),
  projectType: z.enum(["Business Website", "E-Commerce", "Portfolio", "Custom Web App"]),
  budget: z.object({
    amount: z.coerce.number().positive("Budget must be greater than 0"),
    currency: z.enum(["LKR", "USD"]),
  }),
  description: z.string().trim().min(20, "Please describe your project (at least 20 characters)"),
});

export const updateLeadSchema = z
  .object({
    status: z.enum(["New", "In Review", "Quoted", "Closed"]).optional(),
    internalNotes: z.string().max(2000).optional(),
  })
  .refine((v) => v.status !== undefined || v.internalNotes !== undefined, {
    message: "Provide status or internalNotes",
  });

  