// scripts/generate-plans.ts — writes data/plans.json.
//
// Synthetic, not scraped. Values are modeled on what public house-plan
// marketplaces expose, and the fields are correlated on purpose: square
// footage drives bed/bath/garage counts, style constrains size and story
// count, and the oddballs (ADU, barndominium, duplex) get their own profiles
// so search has something awkward to be right about.
//
// Deterministic — a fixed seed means regenerating produces byte-identical
// output, so the dataset is reviewable in a diff.
//
//   pnpm generate:plans
//
// Descriptions are left empty here and written by scripts/write-descriptions.ts,
// which is a separate pass because it costs money and this one does not.

import { writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import type { Foundation, LotFit, Plan, Stories, Style } from "@/types/plan";
import { COMMON_FEATURES, STYLE_PROFILES, STYLE_WEIGHTS } from "./plan-profiles";
import { chance, int, makeRng, pick, sample, weighted, type Rng } from "./rng";

const SEED = 20260825;
const COUNT = 250;
const ID_START = 1000;

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(here, "..", "data", "plans.json");

/** Bedrooms follow floor area, with a floor of 1 and a ceiling of 6. */
function bedsFor(rng: Rng, sqft: number, style: Style): number {
  if (style === "adu") return sqft < 600 ? 1 : int(rng, 1, 2);
  if (style === "duplex") return sqft < 2000 ? int(rng, 2, 3) : int(rng, 3, 6);
  const base =
    sqft < 900 ? 1 : sqft < 1400 ? 2 : sqft < 2100 ? 3 : sqft < 3000 ? 4 : sqft < 4200 ? 4 : 5;
  const jitter = chance(rng, 0.25) ? (chance(rng, 0.5) ? -1 : 1) : 0;
  return Math.min(6, Math.max(1, base + jitter));
}

/** Baths follow beds and area, in half-bath steps. Tuned so a 4-bed 3,000 sqft
 *  plan lands near 3.5 baths rather than 5 — the naive ratio reads as a bug to
 *  anyone who has shopped for a house. */
function bathsFor(rng: Rng, sqft: number, beds: number): number {
  const halves = Math.round((beds * 0.6 + sqft / 2600) * 2);
  const jitter = chance(rng, 0.3) ? (chance(rng, 0.5) ? -1 : 1) : 0;
  return Math.min(5.5, Math.max(1, (halves + jitter) / 2));
}

/** Garage bays follow area, and are zero when the orientation says "none". */
function baysFor(rng: Rng, sqft: number, orientation: Plan["garageOrientation"]): number {
  if (orientation === "none") return 0;
  const base = sqft < 1200 ? 1 : sqft < 2000 ? 2 : sqft < 3200 ? 2 : 3;
  const jitter = chance(rng, 0.3) ? 1 : 0;
  return Math.min(4, Math.max(1, base + jitter));
}

/** A walkout foundation implies a lot that falls away; keep the pair honest.
 *  Also resolves the contradictions the weighted draw can produce on its own:
 *  a lot is not both narrow and wide, and a 2,600 sqft single-story does not
 *  fit a narrow lot no matter what the dice said. */
function lotFitsFor(
  rng: Rng,
  style: Style,
  foundation: Foundation[],
  sqft: number,
  stories: Stories,
): LotFit[] {
  const profile = STYLE_PROFILES[style];
  const fits = new Set<LotFit>();
  const n = int(rng, 1, 3);
  for (let i = 0; i < n; i++) fits.add(weighted(rng, profile.lotFits));
  if (foundation.includes("walkout")) fits.add("sloped");
  if (fits.has("narrow") && fits.has("wide")) fits.delete(chance(rng, 0.5) ? "narrow" : "wide");
  if (stories === 1 && sqft > 2600) fits.delete("narrow");
  if (fits.size === 0) fits.add("standard");
  return [...fits];
}

function foundationsFor(rng: Rng, style: Style, stories: Stories): Foundation[] {
  const profile = STYLE_PROFILES[style];
  const available = profile.foundations.filter(([, w]) => w > 0);
  const found = new Set<Foundation>();
  const n = int(rng, 1, Math.min(3, available.length));
  for (let i = 0; i < n; i++) found.add(weighted(rng, available));
  // A 3-story plan on piers is not a plan anyone sells.
  if (stories === 3) found.delete("pier");
  if (found.size === 0) found.add(available[0]![0]);
  return [...found];
}

function featuresFor(rng: Rng, style: Style, sqft: number, stories: Stories): string[] {
  const profile = STYLE_PROFILES[style];
  const signature = sample(rng, profile.features, int(rng, 2, 4));
  const common = sample(rng, COMMON_FEATURES, int(rng, 2, 4));
  const extra: string[] = [];
  if (stories !== 1 && chance(rng, 0.5)) extra.push("bonus room over garage");
  if (sqft > 3200 && chance(rng, 0.5)) extra.push("three-car garage");
  if (sqft < 1200 && chance(rng, 0.6)) extra.push("efficient layout");
  // Six tags is already more than a card can show; past that they stop
  // meaning anything.
  return [...new Set([...signature, ...common, ...extra])].slice(0, 6);
}

function priceFor(rng: Rng, style: Style, sqft: number): number {
  const [lo, hi] = STYLE_PROFILES[style].pricePerSqft;
  const raw = sqft * (lo + rng() * (hi - lo));
  return Math.min(3500, Math.max(800, Math.round(raw / 25) * 25));
}

/** Allocate exact per-style counts from STYLE_WEIGHTS (largest remainder),
 *  then shuffle. Drawing each plan's style independently leaves the actual mix
 *  several points off the intended one at n=250 — which matters here, because
 *  the oddball styles exist so search has something awkward to be right about
 *  and four of them is not enough to demo. */
function styleOrder(rng: Rng, count: number): Style[] {
  const total = STYLE_WEIGHTS.reduce((sum, [, w]) => sum + w, 0);
  const exact = STYLE_WEIGHTS.map(([style, w]) => ({ style, want: (w / total) * count }));
  const out: Style[] = [];
  for (const { style, want } of exact) {
    for (let i = 0; i < Math.floor(want); i++) out.push(style);
  }
  const remainders = [...exact].sort(
    (a, b) => b.want - Math.floor(b.want) - (a.want - Math.floor(a.want)),
  );
  for (let i = 0; out.length < count; i++) out.push(remainders[i % remainders.length]!.style);

  // Fisher-Yates, so the ids are not sorted by style.
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

function generate(): Plan[] {
  const rng = makeRng(SEED);
  const plans: Plan[] = [];
  const usedNames = new Set<string>();
  const styles = styleOrder(rng, COUNT);

  for (let i = 0; i < COUNT; i++) {
    const style = styles[i]!;
    const profile = STYLE_PROFILES[style];

    const [sqftLo, sqftHi] = profile.sqft;
    const sqft = Math.round(int(rng, sqftLo, sqftHi) / 10) * 10;
    const stories = weighted(rng, profile.stories);

    const beds = bedsFor(rng, sqft, style);
    const baths = bathsFor(rng, sqft, beds);
    const garageOrientation = weighted(rng, profile.garageOrientation);
    const garageBays = baysFor(rng, sqft, garageOrientation);
    const foundation = foundationsFor(rng, style, stories);
    const lotFit = lotFitsFor(rng, style, foundation, sqft, stories);

    // A single-story plan cannot have an upstairs primary suite.
    const primarySuiteFloor: Plan["primarySuiteFloor"] =
      stories === 1 ? "main" : chance(rng, profile.mainFloorPrimaryP) ? "main" : "upper";

    // Names must be unique — the grid is full of them and a repeat reads as a bug.
    let name = "";
    for (let attempt = 0; attempt < 200; attempt++) {
      const first = pick(rng, profile.nameFirst);
      const second = pick(rng, profile.nameSecond);
      // "Bellavista Vista Mediterranean" — reject the stutter.
      const lf = first.toLowerCase();
      const ls = second.toLowerCase();
      if (lf.includes(ls) || ls.includes(lf)) continue;
      const candidate = `${first} ${second} ${profile.label}`;
      if (!usedNames.has(candidate)) {
        name = candidate;
        break;
      }
    }
    if (!name) throw new Error(`could not find a unique name for style ${style}`);
    usedNames.add(name);

    plans.push({
      id: `AD-${ID_START + i}`,
      name,
      style,
      beds,
      baths,
      sqft,
      stories,
      garageBays,
      garageOrientation,
      primarySuiteFloor,
      foundation,
      lotFit,
      features: featuresFor(rng, style, sqft, stories),
      description: "",
      priceUSD: priceFor(rng, style, sqft),
      imageStyle: pick(rng, profile.imageStyles),
    });
  }

  return plans;
}

const plans = generate();
mkdirSync(path.dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(plans, null, 2) + "\n", "utf8");

const byStyle = plans.reduce<Record<string, number>>((acc, p) => {
  acc[p.style] = (acc[p.style] ?? 0) + 1;
  return acc;
}, {});
console.log(`wrote ${plans.length} plans -> ${path.relative(process.cwd(), OUT)}`);
console.log(
  Object.entries(byStyle)
    .sort((a, b) => b[1] - a[1])
    .map(([s, n]) => `  ${s.padEnd(18)} ${n}`)
    .join("\n"),
);
