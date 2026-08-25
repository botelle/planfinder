// types/query.ts — the parsed shape of a natural-language search.
//
// Produced by lib/parse.ts (one LLM call, strict JSON, zod-validated). The
// `hard` block drives lib/filter.ts (a plan is excluded if it violates any
// constraint); `soft` drives lib/rank.ts (preferences to rank on); `unmapped`
// is surfaced honestly in the UI as "couldn't filter on: …".

import type { Style } from "./plan";

export interface ParsedQuery {
  hard: {
    // filter — plan excluded if violated
    bedsMin?: number;
    bedsMax?: number;
    bathsMin?: number;
    sqftMin?: number;
    sqftMax?: number;
    stories?: number[];
    styles?: Style[];
    garageOrientation?: ("front" | "side" | "rear")[];
    garageBaysMin?: number;
    primarySuiteFloor?: "main" | "upper";
    lotFit?: string[]; // e.g. ["sloped"]
    foundation?: string[];
    priceMaxUSD?: number;
  };
  soft: string[]; // preferences to rank on, verbatim phrases
  // e.g. ["open concept kitchen", "lots of light"]
  unmapped: string[]; // things the parser couldn't map — surface in UI
}
