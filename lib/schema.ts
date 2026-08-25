// Runtime schemas for the contracts in types/. TypeScript checks the code that
// builds a Plan; zod checks the JSON that arrives from disk or from the model.
//
// These are deliberately derived from the same enum arrays the generator draws
// from, so a style the parser is allowed to emit is always a style a plan can
// actually have. Drift between the two is the bug this file exists to prevent.

import { z } from "zod";

import { FOUNDATIONS, LOT_FITS, STYLES } from "@/types/plan";
import type { Plan } from "@/types/plan";

export const styleSchema = z.enum(STYLES as unknown as [string, ...string[]]);
export const foundationSchema = z.enum(FOUNDATIONS as unknown as [string, ...string[]]);
export const lotFitSchema = z.enum(LOT_FITS as unknown as [string, ...string[]]);

export const planSchema = z.object({
  id: z.string().regex(/^AD-\d{4}$/),
  name: z.string().min(3),
  style: styleSchema,
  beds: z.number().int().min(1).max(6),
  // Halves allowed, nothing finer.
  baths: z
    .number()
    .min(1)
    .max(5.5)
    .refine((n) => Number.isInteger(n * 2), "baths must be a whole or half number"),
  sqft: z.number().int().min(400).max(6500),
  stories: z.union([z.literal(1), z.literal(1.5), z.literal(2), z.literal(3)]),
  garageBays: z.number().int().min(0).max(4),
  garageOrientation: z.enum(["front", "side", "rear", "none"]),
  primarySuiteFloor: z.enum(["main", "upper"]),
  foundation: z.array(foundationSchema).min(1),
  lotFit: z.array(lotFitSchema).min(1),
  features: z.array(z.string().min(2)).min(1),
  description: z.string(),
  priceUSD: z.number().int().min(800).max(3500),
  imageStyle: z.string().min(3),
});

export const plansSchema = z.array(planSchema);

/** Parse an unknown value as Plan[], throwing with a readable path on failure.
 *  The cast is safe because planSchema mirrors the Plan interface field for
 *  field; the test suite is what keeps that true. */
export function parsePlans(input: unknown): Plan[] {
  return plansSchema.parse(input) as Plan[];
}
