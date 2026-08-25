// types/search.ts — the API contract for POST /api/search.
//
// Request:  { query: string }
// Response: SearchResponse
//
// The response is deliberately transparent: it carries the ParsedQuery back to
// the client (rendered in the parse-transparency drawer), per-plan constraint
// checks (the ✓ badges), and honest signals about any fallback that occurred.

import type { Plan } from "./plan";
import type { ParsedQuery } from "./query";

export interface SearchRequest {
  query: string;
}

/** A single hard-constraint badge shown on a result card. Post-filter, `met`
 *  is always true — the badge exists to make the intelligence legible. */
export interface PlanCheck {
  label: string; // e.g. "3+ beds", "under 2,200 sqft", "side-load garage"
  met: boolean;
}

/** A plan plus its ranking provenance — why it's here and why it ranks. */
export interface RankedPlan {
  plan: Plan;
  score: number; // final blended score, 0–1
  cosineSim: number; // embedding similarity component, 0–1
  softHitRate: number; // fraction of soft phrases matched, 0–1
  checks: PlanCheck[]; // hard-constraint ✓ badges
  softMatches: string[]; // top soft-match chips, e.g. ["open concept"]
}

/** What kind of parse produced this response. */
export type ParseMode = "llm" | "keyword-fallback";

/** Result-set fallback signals, surfaced honestly in the UI.
 *  - null: normal — plans matched the hard constraints.
 *  - "no-exact-matches": nothing passed the hard filter; results are the
 *    closest plans ranked by embedding similarity only.
 *  - "keyword-search": the LLM parse failed twice; results come from a
 *    keyword search over the raw query. */
export type ResultFallback = null | "no-exact-matches" | "keyword-search";

export interface SearchResponse {
  query: string; // the raw query, echoed back
  parsed: ParsedQuery; // the structured interpretation (drawer source)
  results: RankedPlan[]; // top 24, ranked
  matched: number; // plans passing the hard filter (before top-24 cut)
  parseMode: ParseMode;
  fallback: ResultFallback;
  unmapped: string[]; // convenience mirror of parsed.unmapped
  tookMs: number; // server-side wall time, for the perceived-speed budget
}
