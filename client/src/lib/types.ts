export const PROJECT_TYPES = [
  "Business Website",
  "E-Commerce",
  "Portfolio",
  "Custom Web App",
] as const;

export const STATUSES = ["New", "In Review", "Quoted", "Closed"] as const;

export const CURRENCIES = ["LKR", "USD"] as const;

export type ProjectType = (typeof PROJECT_TYPES)[number];
export type Status = (typeof STATUSES)[number];
export type Currency = (typeof CURRENCIES)[number];

export interface Lead {
  _id: string;
  fullName: string;
  email: string;
  phone?: string;
  projectType: ProjectType;
  budget: { amount: number; currency: Currency };
  description: string;
  status: Status;
  internalNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface LeadsResponse {
  data: Lead[];
  meta: { total: number; page: number; pages: number };
}