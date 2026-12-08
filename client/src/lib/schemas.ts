import { z } from "zod";
import { PROJECT_TYPES, CURRENCIES } from "./types";

// Validation rules for the public quote form

export const quoteSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters"),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s-]{7,15}$/, "Enter a valid phone number")
    .optional()
    .or(z.literal("")),
  projectType: z.enum(PROJECT_TYPES, { message: "Select a project type" }),
  // Inputs give strings, so budget is validated as text and converted to a number before sending.
  budgetAmount: z
    .string()
    .trim()
    .min(1, "Enter your estimated budget")
    .refine((v) => Number(v) > 0, "Budget must be greater than 0"),
  currency: z.enum(CURRENCIES),
  description: z.string().trim().min(20, "Please describe your project (at least 20 characters)"),
});

export type QuoteFormValues = z.infer<typeof quoteSchema>;

// Login form rules
export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export type LoginValues = z.infer<typeof loginSchema>;

