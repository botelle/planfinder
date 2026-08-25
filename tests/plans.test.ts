// The dataset is generated, so it needs a contract test the same way code
// does. Two things are checked here: every record satisfies the Plan schema,
// and the correlations that make the data plausible actually hold. A search
// demo that returns a 5,700 sqft plan with one bathroom loses the room.

import { describe, expect, it } from "vitest";

import plansJson from "@/data/plans.json";
import { STYLE_PROFILES } from "@/scripts/plan-profiles";
import { parsePlans } from "@/lib/schema";
import { STYLES } from "@/types/plan";

const plans = parsePlans(plansJson);

describe("data/plans.json", () => {
  it("parses as Plan[] and has the expected size", () => {
    expect(plans).toHaveLength(250);
  });

  it("has unique ids and unique names", () => {
    expect(new Set(plans.map((p) => p.id)).size).toBe(plans.length);
    expect(new Set(plans.map((p) => p.name)).size).toBe(plans.length);
  });

  it("covers every style", () => {
    const present = new Set(plans.map((p) => p.style));
    for (const style of STYLES) expect(present).toContain(style);
  });

  it("has enough of each oddball style to search against", () => {
    for (const style of ["adu", "barndominium", "duplex"] as const) {
      expect(plans.filter((p) => p.style === style).length).toBeGreaterThanOrEqual(5);
    }
  });
});

describe("plan invariants", () => {
  it("gives no garage bays to plans with no garage", () => {
    for (const p of plans) {
      if (p.garageOrientation === "none") expect(p.garageBays).toBe(0);
      else expect(p.garageBays).toBeGreaterThan(0);
    }
  });

  it("puts the primary suite on the main floor of every single-story plan", () => {
    for (const p of plans) {
      if (p.stories === 1) expect(p.primarySuiteFloor).toBe("main");
    }
  });

  it("only puts a walkout foundation on a sloped lot", () => {
    for (const p of plans) {
      if (p.foundation.includes("walkout")) expect(p.lotFit).toContain("sloped");
    }
  });

  it("never calls a lot both narrow and wide", () => {
    for (const p of plans) {
      expect(p.lotFit.includes("narrow") && p.lotFit.includes("wide")).toBe(false);
    }
  });

  it("keeps each plan inside its style's size band", () => {
    for (const p of plans) {
      const [lo, hi] = STYLE_PROFILES[p.style].sqft;
      expect(p.sqft).toBeGreaterThanOrEqual(lo);
      expect(p.sqft).toBeLessThanOrEqual(hi);
    }
  });

  it("scales beds and baths with floor area", () => {
    for (const p of plans) {
      // Nothing tiny should sleep a crowd, and nothing large should have one bath.
      if (p.sqft < 900) expect(p.beds).toBeLessThanOrEqual(2);
      if (p.sqft > 3500) expect(p.baths).toBeGreaterThanOrEqual(2.5);
      expect(p.baths).toBeGreaterThanOrEqual(1);
    }
  });

  it("keeps feature tags few enough to be readable on a card", () => {
    for (const p of plans) {
      expect(p.features.length).toBeGreaterThanOrEqual(1);
      expect(p.features.length).toBeLessThanOrEqual(6);
      expect(new Set(p.features).size).toBe(p.features.length);
    }
  });
});
