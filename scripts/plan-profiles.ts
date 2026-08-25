// Per-style generation profiles. Everything that makes a "modern farmhouse"
// look different from a "cabin" lives here: plausible size bands, which
// foundations and lots that style actually gets built on, the feature
// vocabulary, and the words its plan names are built from.
//
// The point is correlation. A 5,800 sqft Mediterranean should not come with a
// crawlspace and one garage bay; a 520 sqft ADU should never have four.

import type { Foundation, LotFit, Style } from "@/types/plan";

export interface StyleProfile {
  /** Inclusive sqft band this style is generated within. */
  sqft: [number, number];
  /** Story counts, weighted. */
  stories: ReadonlyArray<readonly [1 | 1.5 | 2 | 3, number]>;
  /** Probability the primary suite is on the main floor, before the
   *  single-story override (a 1-story plan is always main-floor primary). */
  mainFloorPrimaryP: number;
  garageOrientation: ReadonlyArray<readonly ["front" | "side" | "rear" | "none", number]>;
  foundations: ReadonlyArray<readonly [Foundation, number]>;
  lotFits: ReadonlyArray<readonly [LotFit, number]>;
  /** Style-characteristic feature tags, drawn from more often than the common pool. */
  features: readonly string[];
  /** Name components: "<first> <second> <label>", e.g. "Cedar Ridge Modern Farmhouse". */
  nameFirst: readonly string[];
  nameSecond: readonly string[];
  /** Human label used in plan names and card chrome. */
  label: string;
  /** Short phrases for the placeholder card art. */
  imageStyles: readonly string[];
  /** Dollars per sqft band for the plan-set price, before clamping. */
  pricePerSqft: [number, number];
}

/** Feature tags any style can pick up. */
export const COMMON_FEATURES: readonly string[] = [
  "open concept",
  "bonus room",
  "walk-in pantry",
  "mudroom",
  "home office",
  "split bedrooms",
  "covered porch",
  "vaulted ceilings",
  "kitchen island",
  "laundry on main",
  "flex room",
  "outdoor living",
  "storage loft",
  "drop zone",
  "guest suite",
  "large windows",
  "fireplace",
  "screened porch",
  "workshop space",
  "in-law suite",
];

export const STYLE_PROFILES: Record<Style, StyleProfile> = {
  "modern-farmhouse": {
    sqft: [1500, 3600],
    stories: [[1, 3], [1.5, 2], [2, 5]],
    mainFloorPrimaryP: 0.7,
    garageOrientation: [["front", 3], ["side", 5], ["rear", 1], ["none", 1]],
    foundations: [["slab", 3], ["crawl", 3], ["basement", 3], ["walkout", 1], ["pier", 0]],
    lotFits: [["standard", 5], ["wide", 3], ["narrow", 1], ["corner", 2], ["sloped", 1]],
    features: ["board and batten siding", "shiplap accents", "wraparound porch", "black window frames", "farmhouse sink", "metal roof accents", "double-height great room"],
    nameFirst: ["Cedar", "Willow", "Harvest", "Bright", "Maple", "Prairie", "Hollow", "Ashford", "Grayson", "Windmill"],
    nameSecond: ["Ridge", "Creek", "Hill", "Meadow", "Lane", "Farm", "Field", "Barn", "Grove", "Gate"],
    label: "Modern Farmhouse",
    imageStyles: ["white board-and-batten with a black metal roof", "gabled farmhouse with a deep front porch", "two-story farmhouse with dark trim"],
    pricePerSqft: [0.45, 0.85],
  },
  craftsman: {
    sqft: [1200, 3400],
    stories: [[1, 4], [1.5, 3], [2, 4]],
    mainFloorPrimaryP: 0.6,
    garageOrientation: [["front", 3], ["side", 3], ["rear", 2], ["none", 1]],
    foundations: [["crawl", 4], ["basement", 3], ["slab", 2], ["walkout", 1], ["pier", 0]],
    lotFits: [["standard", 5], ["narrow", 3], ["corner", 2], ["wide", 2], ["sloped", 1]],
    features: ["tapered porch columns", "built-in cabinetry", "exposed rafter tails", "coffered ceilings", "window seat", "stone accents", "craftsman trim package"],
    nameFirst: ["Alder", "Sterling", "Copper", "Auburn", "Chestnut", "Lantern", "Kingsley", "Birchwood", "Camden", "Hawthorne"],
    nameSecond: ["Cottage", "Bungalow", "Court", "Place", "Craft", "House", "Terrace", "Row", "Commons", "Square"],
    label: "Craftsman",
    imageStyles: ["low-pitched gable with tapered porch columns", "shingled craftsman bungalow", "stone-and-shingle craftsman"],
    pricePerSqft: [0.45, 0.9],
  },
  ranch: {
    sqft: [1000, 2800],
    stories: [[1, 9], [1.5, 1]],
    mainFloorPrimaryP: 0.98,
    garageOrientation: [["front", 4], ["side", 4], ["rear", 1], ["none", 1]],
    foundations: [["slab", 4], ["crawl", 3], ["basement", 3], ["walkout", 2], ["pier", 0]],
    lotFits: [["wide", 5], ["standard", 4], ["corner", 2], ["sloped", 1], ["narrow", 1]],
    features: ["single-level living", "no-step entry", "wide hallways", "rear patio", "side-entry laundry", "attached shop bay"],
    nameFirst: ["Sunset", "Juniper", "Longview", "Quail", "Sage", "Mesa", "Redbud", "Pinehurst", "Cottonwood", "Larkspur"],
    nameSecond: ["Ranch", "Flats", "Run", "Trail", "Prairie", "Rise", "Acres", "Basin", "Spur", "Bend"],
    label: "Ranch",
    imageStyles: ["long single-story ranch with a low roofline", "brick ranch with a side-load garage", "wide ranch with a covered rear patio"],
    pricePerSqft: [0.4, 0.8],
  },
  cottage: {
    sqft: [700, 1900],
    stories: [[1, 5], [1.5, 4], [2, 1]],
    mainFloorPrimaryP: 0.75,
    garageOrientation: [["none", 4], ["front", 2], ["rear", 3], ["side", 1]],
    foundations: [["crawl", 4], ["slab", 3], ["basement", 2], ["pier", 1], ["walkout", 1]],
    lotFits: [["narrow", 5], ["standard", 4], ["corner", 2], ["sloped", 1], ["wide", 1]],
    features: ["dormer windows", "front porch swing", "efficient footprint", "reading nook", "cottage kitchen", "board-formed entry"],
    nameFirst: ["Bluebird", "Rosemary", "Foxglove", "Wren", "Thistle", "Periwinkle", "Sparrow", "Clover", "Honeysuckle", "Marigold"],
    nameSecond: ["Cottage", "Nook", "Retreat", "Haven", "Landing", "Porch", "Bloom", "Lane", "Path", "Corner"],
    label: "Cottage",
    imageStyles: ["storybook cottage with dormers", "small gabled cottage with a picket fence", "shingled seaside cottage"],
    pricePerSqft: [0.5, 1.1],
  },
  colonial: {
    sqft: [1900, 4200],
    stories: [[2, 8], [3, 1], [1.5, 1]],
    mainFloorPrimaryP: 0.25,
    garageOrientation: [["side", 5], ["front", 3], ["rear", 1], ["none", 1]],
    foundations: [["basement", 5], ["crawl", 2], ["slab", 2], ["walkout", 1], ["pier", 0]],
    lotFits: [["standard", 5], ["wide", 3], ["corner", 2], ["narrow", 1], ["sloped", 1]],
    features: ["symmetrical facade", "center hall", "formal dining", "butler's pantry", "shuttered windows", "dentil molding", "twin fireplaces"],
    nameFirst: ["Wentworth", "Bradford", "Concord", "Hamilton", "Beacon", "Whitfield", "Salem", "Ellsworth", "Fairmont", "Devonshire"],
    nameSecond: ["Manor", "Hall", "Estate", "House", "Colony", "Green", "Row", "Court", "Commons", "Landing"],
    label: "Colonial",
    imageStyles: ["symmetrical red-brick colonial", "white clapboard colonial with black shutters", "center-hall colonial with paired chimneys"],
    pricePerSqft: [0.4, 0.8],
  },
  mediterranean: {
    sqft: [2200, 6500],
    stories: [[1, 3], [2, 6], [3, 1]],
    mainFloorPrimaryP: 0.55,
    garageOrientation: [["side", 4], ["front", 4], ["rear", 1], ["none", 1]],
    foundations: [["slab", 7], ["crawl", 1], ["basement", 1], ["walkout", 1], ["pier", 0]],
    lotFits: [["wide", 5], ["standard", 4], ["corner", 2], ["sloped", 2], ["narrow", 1]],
    features: ["clay tile roof", "stucco exterior", "arched openings", "courtyard entry", "casita", "summer kitchen", "pool bath", "wine room"],
    nameFirst: ["Villa", "Casa", "Palma", "Estrella", "Alvarado", "Serrano", "Bellavista", "Montecito", "Verano", "Solana"],
    nameSecond: ["Vista", "Court", "Terrace", "Bay", "Palms", "Sol", "Verde", "Mar", "Cortez", "Reserve"],
    label: "Mediterranean",
    imageStyles: ["stucco villa with a clay tile roof", "arched-entry Mediterranean with a courtyard", "two-story Mediterranean with balconies"],
    pricePerSqft: [0.35, 0.7],
  },
  contemporary: {
    sqft: [1400, 5200],
    stories: [[1, 3], [2, 6], [3, 1]],
    mainFloorPrimaryP: 0.5,
    garageOrientation: [["front", 3], ["side", 3], ["rear", 3], ["none", 1]],
    foundations: [["slab", 4], ["basement", 3], ["walkout", 3], ["crawl", 1], ["pier", 1]],
    lotFits: [["narrow", 3], ["standard", 4], ["sloped", 4], ["corner", 2], ["wide", 2]],
    features: ["floor-to-ceiling glass", "flat roof planes", "clerestory windows", "floating stair", "cantilevered deck", "monochrome exterior", "indoor-outdoor flow"],
    nameFirst: ["Axis", "Vector", "Lumen", "Meridian", "Nordic", "Slate", "Vantage", "Horizon", "Aperture", "Solstice"],
    nameSecond: ["House", "Modern", "Atelier", "Line", "Form", "Edge", "Plane", "Point", "Frame", "Loft"],
    label: "Contemporary",
    imageStyles: ["flat-roofed modern with large glazing", "dark-clad contemporary with a cantilever", "cedar-and-glass modern box"],
    pricePerSqft: [0.5, 1.0],
  },
  traditional: {
    sqft: [1400, 4000],
    stories: [[1, 3], [1.5, 2], [2, 6]],
    mainFloorPrimaryP: 0.45,
    garageOrientation: [["front", 4], ["side", 4], ["rear", 1], ["none", 1]],
    foundations: [["slab", 3], ["crawl", 3], ["basement", 3], ["walkout", 1], ["pier", 0]],
    lotFits: [["standard", 6], ["wide", 3], ["corner", 2], ["narrow", 2], ["sloped", 1]],
    features: ["formal entry", "brick and siding mix", "keeping room", "eat-in kitchen", "family room", "arched interior openings"],
    nameFirst: ["Ashgrove", "Rockford", "Highland", "Brookfield", "Stonegate", "Wexford", "Kensington", "Riverton", "Oakmont", "Fairchild"],
    nameSecond: ["Traditional", "Manor", "Place", "Park", "Hall", "Crossing", "Station", "Point", "Estates", "Way"],
    label: "Traditional",
    imageStyles: ["brick traditional with gabled dormers", "two-story traditional with a front-load garage", "siding-and-stone traditional"],
    pricePerSqft: [0.4, 0.8],
  },
  barndominium: {
    sqft: [1200, 4200],
    stories: [[1, 6], [1.5, 3], [2, 1]],
    mainFloorPrimaryP: 0.85,
    garageOrientation: [["front", 3], ["side", 3], ["none", 2], ["rear", 1]],
    foundations: [["slab", 8], ["pier", 1], ["crawl", 1], ["basement", 0], ["walkout", 0]],
    lotFits: [["wide", 5], ["standard", 3], ["sloped", 2], ["corner", 1], ["narrow", 1]],
    features: ["metal exterior", "shop bay", "RV bay", "post-frame construction", "wide-open interior", "loft over shop", "roll-up door"],
    nameFirst: ["Ironwood", "Homestead", "Rustic", "Timber", "Bootjack", "Anvil", "Ridgeline", "Prairie", "Bunkhouse", "Steelgate"],
    nameSecond: ["Barn", "Shop", "Works", "Yard", "Barndo", "Forge", "Stead", "Post", "Hangar", "Loft"],
    label: "Barndominium",
    imageStyles: ["metal-clad barndominium with a shop bay", "post-frame barndo with a long porch", "black metal barndominium with a roll-up door"],
    pricePerSqft: [0.35, 0.7],
  },
  cabin: {
    sqft: [600, 2400],
    stories: [[1, 4], [1.5, 4], [2, 2]],
    mainFloorPrimaryP: 0.6,
    garageOrientation: [["none", 5], ["front", 2], ["side", 2], ["rear", 1]],
    foundations: [["pier", 3], ["crawl", 3], ["walkout", 3], ["basement", 2], ["slab", 1]],
    lotFits: [["sloped", 6], ["narrow", 3], ["standard", 3], ["wide", 1], ["corner", 1]],
    features: ["wood stove", "sleeping loft", "wraparound deck", "exposed beams", "lake views", "tongue-and-groove interior", "hot tub deck"],
    nameFirst: ["Timberline", "Spruce", "Elkhorn", "Whisper", "Balsam", "Granite", "Loon", "Aspen", "Trailhead", "Northwind"],
    nameSecond: ["Cabin", "Lodge", "Camp", "Hollow", "Perch", "Point", "Falls", "Bluff", "Pass", "Retreat"],
    label: "Cabin",
    imageStyles: ["gable-front cabin with a deep deck", "log-and-stone cabin in the trees", "A-frame cabin with tall glass"],
    pricePerSqft: [0.55, 1.2],
  },
  duplex: {
    sqft: [1400, 3800],
    stories: [[1, 3], [2, 7]],
    mainFloorPrimaryP: 0.4,
    garageOrientation: [["front", 5], ["rear", 3], ["none", 2], ["side", 1]],
    foundations: [["slab", 4], ["crawl", 3], ["basement", 3], ["walkout", 1], ["pier", 0]],
    lotFits: [["narrow", 5], ["corner", 4], ["standard", 3], ["wide", 1], ["sloped", 1]],
    features: ["mirrored units", "separate entries", "rental income", "shared firewall", "per-unit laundry", "unit metering"],
    nameFirst: ["Twin", "Parkside", "Union", "Halstead", "Doubletree", "Corner", "Midtown", "Sherman", "Colby", "Eastgate"],
    nameSecond: ["Duplex", "Pair", "Twins", "Units", "Row", "Flats", "Yards", "Terrace", "Shares", "Commons"],
    label: "Duplex",
    imageStyles: ["mirrored two-unit duplex with paired entries", "narrow-lot duplex with front-load garages", "single-story duplex with separate porches"],
    pricePerSqft: [0.4, 0.8],
  },
  adu: {
    sqft: [400, 1000],
    stories: [[1, 7], [1.5, 2], [2, 1]],
    mainFloorPrimaryP: 0.95,
    garageOrientation: [["none", 7], ["front", 1], ["rear", 2], ["side", 0]],
    foundations: [["slab", 4], ["crawl", 3], ["pier", 3], ["basement", 0], ["walkout", 0]],
    lotFits: [["narrow", 6], ["corner", 2], ["standard", 3], ["sloped", 1], ["wide", 1]],
    features: ["compact footprint", "kitchenette", "murphy bed ready", "separate entrance", "aging in place", "open one-room layout", "backyard cottage"],
    nameFirst: ["Little", "Garden", "Backlot", "Pocket", "Tiny", "Laneway", "Casita", "Second", "Cornerstone", "Nestled"],
    nameSecond: ["ADU", "Casita", "Suite", "Loft", "Cottage", "Quarters", "Annex", "Unit", "House", "Nest"],
    label: "ADU",
    imageStyles: ["compact ADU with a shed roof", "backyard casita with a small porch", "single-room efficiency ADU with tall windows"],
    pricePerSqft: [0.9, 2.0],
  },
};

/** How often each style appears in the catalog. Real marketplaces are heavy on
 *  farmhouse/craftsman/ranch and thin on the oddballs — the oddballs are here
 *  because a search demo should be tested against them, not because a real
 *  catalog is 8% barndominium. */
export const STYLE_WEIGHTS: ReadonlyArray<readonly [Style, number]> = [
  ["modern-farmhouse", 18],
  ["craftsman", 14],
  ["ranch", 13],
  ["traditional", 12],
  ["contemporary", 10],
  ["cottage", 8],
  ["colonial", 7],
  ["mediterranean", 6],
  ["cabin", 5],
  ["barndominium", 4],
  ["duplex", 3],
  ["adu", 4],
];
