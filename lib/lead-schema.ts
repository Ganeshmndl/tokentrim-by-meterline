import { z } from "zod";

export const spendBands = [
  "Under $100/month",
  "$100-$1,000/month",
  "$1,000-$10,000/month",
  "Over $10,000/month",
  "Prefer not to say",
] as const;

export const leadRequestSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.")
    .max(254, "Email is too long."),
  companyName: z.string().trim().max(120, "Company name is too long.")
    .optional().default(""),
  role: z.string().trim().max(120, "Role is too long.")
    .optional().default(""),
  spendBand: z.enum(spendBands).optional().default("Prefer not to say"),
  website: z.string().optional().default(""),
});
